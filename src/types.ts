export interface Match {
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  homeTeamTries?: number;
  awayTeamTries?: number;
}

export interface ClassicTeamStats {
  rank: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface RugbyTeamStats {
  rank: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  triesFor: number;
  pointsFor: number;
  pointsAgainst: number;
  pointDifference: number;
  bonusPoints: number;
  points: number;
}

export interface TournamentResult {
  roundWinners: string[];
}

export type StandingsResult = ClassicTeamStats[] | RugbyTeamStats[] | TournamentResult;

export interface IStandingsStrategy {
  readonly name: string;
  calculate(matches: Match[]): StandingsResult;
}
