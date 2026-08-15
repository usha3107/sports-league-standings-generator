import { IStandingsStrategy } from './IStandingsStrategy';
import { Match, ClassicTeamStats } from '../types';
import { sortStandings } from '../tiebreaker';

export class ClassicStrategy implements IStandingsStrategy {
  readonly name = 'classic';

  calculate(matches: Match[]): ClassicTeamStats[] {
    const teamMap = new Map<string, {
      played: number;
      wins: number;
      draws: number;
      losses: number;
      goalsFor: number;
      goalsAgainst: number;
      points: number;
    }>();

    const getOrCreateTeam = (teamName: string) => {
      if (!teamMap.has(teamName)) {
        teamMap.set(teamName, {
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
        });
      }
      return teamMap.get(teamName)!;
    };

    for (const match of matches) {
      const home = getOrCreateTeam(match.homeTeam);
      const away = getOrCreateTeam(match.awayTeam);

      home.played += 1;
      away.played += 1;

      home.goalsFor += match.homeScore;
      home.goalsAgainst += match.awayScore;
      away.goalsFor += match.awayScore;
      away.goalsAgainst += match.homeScore;

      if (match.homeScore > match.awayScore) {
        home.wins += 1;
        home.points += 3;
        away.losses += 1;
      } else if (match.homeScore < match.awayScore) {
        away.wins += 1;
        away.points += 3;
        home.losses += 1;
      } else {
        home.draws += 1;
        home.points += 1;
        away.draws += 1;
        away.points += 1;
      }
    }

    const unrankedStandings: ClassicTeamStats[] = Array.from(teamMap.entries()).map(
      ([team, stats]) => ({
        rank: 0,
        team,
        played: stats.played,
        wins: stats.wins,
        draws: stats.draws,
        losses: stats.losses,
        goalsFor: stats.goalsFor,
        goalsAgainst: stats.goalsAgainst,
        goalDifference: stats.goalsFor - stats.goalsAgainst,
        points: stats.points,
      })
    );

    const sortedStandings = sortStandings(unrankedStandings, matches, false);

    return sortedStandings.map((stats, index) => ({
      ...stats,
      rank: index + 1,
    }));
  }
}
