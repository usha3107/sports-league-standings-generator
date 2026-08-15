import { IStandingsStrategy } from './IStandingsStrategy';
import { Match, TournamentResult } from '../types';

export class TournamentStrategy implements IStandingsStrategy {
  readonly name = 'tournament';

  calculate(matches: Match[]): TournamentResult {
    const roundWinners: string[] = [];

    for (const match of matches) {
      if (match.homeScore > match.awayScore) {
        roundWinners.push(match.homeTeam);
      } else if (match.awayScore > match.homeScore) {
        roundWinners.push(match.awayTeam);
      } else {
        roundWinners.push(match.homeTeam);
      }
    }

    return { roundWinners };
  }
}
