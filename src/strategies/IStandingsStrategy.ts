import { Match, StandingsResult } from '../types';

export interface IStandingsStrategy {
  readonly name: string;
  calculate(matches: Match[]): StandingsResult;
}
