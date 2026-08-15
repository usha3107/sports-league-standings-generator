import { IStandingsStrategy } from './IStandingsStrategy';
import { Match, RugbyTeamStats } from '../types';
import { sortStandings } from '../tiebreaker';

export class RugbyStrategy implements IStandingsStrategy {
  readonly name = 'rugby';

  calculate(matches: Match[]): RugbyTeamStats[] {
    const teamMap = new Map<string, {
      played: number;
      wins: number;
      draws: number;
      losses: number;
      triesFor: number;
      pointsFor: number;
      pointsAgainst: number;
      bonusPoints: number;
      points: number;
    }>();

    const getOrCreateTeam = (teamName: string) => {
      if (!teamMap.has(teamName)) {
        teamMap.set(teamName, {
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          triesFor: 0,
          pointsFor: 0,
          pointsAgainst: 0,
          bonusPoints: 0,
          points: 0,
        });
      }
      return teamMap.get(teamName)!;
    };

    for (const match of matches) {
      const home = getOrCreateTeam(match.homeTeam);
      const away = getOrCreateTeam(match.awayTeam);

      const homeTries = match.homeTeamTries ?? 0;
      const awayTries = match.awayTeamTries ?? 0;

      home.played += 1;
      away.played += 1;

      home.triesFor += homeTries;
      away.triesFor += awayTries;

      home.pointsFor += match.homeScore;
      home.pointsAgainst += match.awayScore;
      away.pointsFor += match.awayScore;
      away.pointsAgainst += match.homeScore;

      let homeMatchPts = 0;
      let awayMatchPts = 0;

      if (match.homeScore > match.awayScore) {
        home.wins += 1;
        homeMatchPts = 4;
        away.losses += 1;
        awayMatchPts = 0;
      } else if (match.awayScore > match.homeScore) {
        away.wins += 1;
        awayMatchPts = 4;
        home.losses += 1;
        homeMatchPts = 0;
      } else {
        home.draws += 1;
        homeMatchPts = 2;
        away.draws += 1;
        awayMatchPts = 2;
      }

      let homeBonus = 0;
      let awayBonus = 0;

      if (homeTries >= 4) {
        homeBonus += 1;
      }
      if (awayTries >= 4) {
        awayBonus += 1;
      }

      if (match.homeScore < match.awayScore && (match.awayScore - match.homeScore) <= 7) {
        homeBonus += 1;
      }
      if (match.awayScore < match.homeScore && (match.homeScore - match.awayScore) <= 7) {
        awayBonus += 1;
      }

      home.bonusPoints += homeBonus;
      away.bonusPoints += awayBonus;

      home.points += homeMatchPts + homeBonus;
      away.points += awayMatchPts + awayBonus;
    }

    const unrankedStandings: RugbyTeamStats[] = Array.from(teamMap.entries()).map(
      ([team, stats]) => ({
        rank: 0,
        team,
        played: stats.played,
        wins: stats.wins,
        draws: stats.draws,
        losses: stats.losses,
        triesFor: stats.triesFor,
        pointsFor: stats.pointsFor,
        pointsAgainst: stats.pointsAgainst,
        pointDifference: stats.pointsFor - stats.pointsAgainst,
        bonusPoints: stats.bonusPoints,
        points: stats.points,
      })
    );

    const sortedStandings = sortStandings(unrankedStandings, matches, true);

    return sortedStandings.map((stats, index) => ({
      ...stats,
      rank: index + 1,
    }));
  }
}
