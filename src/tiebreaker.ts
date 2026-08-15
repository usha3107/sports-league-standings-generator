import { Match, ClassicTeamStats, RugbyTeamStats } from './types';

type AnyTeamStats = ClassicTeamStats | RugbyTeamStats;

function getPoints(team: AnyTeamStats): number {
  return team.points;
}

function getDifference(team: AnyTeamStats): number {
  return 'goalDifference' in team ? team.goalDifference : team.pointDifference;
}

function getFor(team: AnyTeamStats): number {
  return 'goalsFor' in team ? team.goalsFor : team.pointsFor;
}

export function calculateMatchPointsForTeam(match: Match, teamName: string, isRugby: boolean): number {
  const isHome = match.homeTeam === teamName;
  const isAway = match.awayTeam === teamName;

  if (!isHome && !isAway) return 0;

  const teamScore = isHome ? match.homeScore : match.awayScore;
  const oppScore = isHome ? match.awayScore : match.homeScore;
  const teamTries = isHome ? (match.homeTeamTries ?? 0) : (match.awayTeamTries ?? 0);

  let matchPts = 0;
  let bonusPts = 0;

  if (isRugby) {
    if (teamScore > oppScore) {
      matchPts = 4;
    } else if (teamScore === oppScore) {
      matchPts = 2;
    } else {
      matchPts = 0;
    }

    if (teamTries >= 4) {
      bonusPts += 1;
    }

    if (teamScore < oppScore && (oppScore - teamScore) <= 7) {
      bonusPts += 1;
    }
  } else {
    if (teamScore > oppScore) {
      matchPts = 3;
    } else if (teamScore === oppScore) {
      matchPts = 1;
    } else {
      matchPts = 0;
    }
  }

  return matchPts + bonusPts;
}

export function sortStandings<T extends AnyTeamStats>(
  teams: T[],
  allMatches: Match[],
  isRugby: boolean = false
): T[] {
  const initialSorted = [...teams].sort((a, b) => {
    if (getPoints(b) !== getPoints(a)) {
      return getPoints(b) - getPoints(a);
    }
    if (getDifference(b) !== getDifference(a)) {
      return getDifference(b) - getDifference(a);
    }
    if (getFor(b) !== getFor(a)) {
      return getFor(b) - getFor(a);
    }
    return 0;
  });

  const clusters: T[][] = [];
  let currentCluster: T[] = [];

  for (let i = 0; i < initialSorted.length; i++) {
    if (currentCluster.length === 0) {
      currentCluster.push(initialSorted[i]);
    } else {
      const prev = currentCluster[currentCluster.length - 1];
      const curr = initialSorted[i];
      if (
        getPoints(prev) === getPoints(curr) &&
        getDifference(prev) === getDifference(curr) &&
        getFor(prev) === getFor(curr)
      ) {
        currentCluster.push(curr);
      } else {
        clusters.push(currentCluster);
        currentCluster = [curr];
      }
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const finalSorted: T[] = [];

  for (const cluster of clusters) {
    if (cluster.length <= 1) {
      finalSorted.push(...cluster);
      continue;
    }

    const teamNameSet = new Set(cluster.map((t) => t.team));

    const h2hMatches = allMatches.filter(
      (m) => teamNameSet.has(m.homeTeam) && teamNameSet.has(m.awayTeam)
    );

    const h2hStats = new Map<string, { points: number; diff: number; goalsFor: number }>();
    for (const team of cluster) {
      h2hStats.set(team.team, { points: 0, diff: 0, goalsFor: 0 });
    }

    for (const match of h2hMatches) {
      for (const team of cluster) {
        const tName = team.team;
        if (match.homeTeam === tName || match.awayTeam === tName) {
          const stats = h2hStats.get(tName)!;
          stats.points += calculateMatchPointsForTeam(match, tName, isRugby);

          const isHome = match.homeTeam === tName;
          const scored = isHome ? match.homeScore : match.awayScore;
          const conceded = isHome ? match.awayScore : match.homeScore;
          stats.goalsFor += scored;
          stats.diff += scored - conceded;
        }
      }
    }

    const sortedCluster = [...cluster].sort((a, b) => {
      const statsA = h2hStats.get(a.team)!;
      const statsB = h2hStats.get(b.team)!;

      if (statsB.points !== statsA.points) {
        return statsB.points - statsA.points;
      }
      if (statsB.diff !== statsA.diff) {
        return statsB.diff - statsA.diff;
      }
      if (statsB.goalsFor !== statsA.goalsFor) {
        return statsB.goalsFor - statsA.goalsFor;
      }
      return a.team.localeCompare(b.team);
    });

    finalSorted.push(...sortedCluster);
  }

  return finalSorted;
}
