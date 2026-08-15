import { Command } from 'commander';
import { IStandingsStrategy } from './strategies/IStandingsStrategy';
import { ClassicStrategy } from './strategies/ClassicStrategy';
import { RugbyStrategy } from './strategies/RugbyStrategy';
import { TournamentStrategy } from './strategies/TournamentStrategy';
import { Match, StandingsResult } from './types';
import { parseMatchFile } from './parser';
import { renderCliOutput, writeJsonOutput } from './formatter';

/**
 * Context class in the Strategy Pattern.
 * Delegates the standings calculation to an interchangeable IStandingsStrategy.
 */
export class StandingsGenerator {
  private strategy: IStandingsStrategy;

  constructor(strategy: IStandingsStrategy) {
    this.strategy = strategy;
  }

  public setStrategy(strategy: IStandingsStrategy): void {
    this.strategy = strategy;
  }

  public getStrategyName(): string {
    return this.strategy.name;
  }

  public generateStandings(matches: Match[]): StandingsResult {
    return this.strategy.calculate(matches);
  }
}

/**
 * CLI execution entrypoint
 */
export function runCli(): void {
  const program = new Command();

  program
    .name('sports-standings')
    .description('Generates sports league standings and tournament results using the Strategy Pattern')
    .option('-s, --strategy <type>', 'Scoring strategy (classic, rugby, tournament)', 'classic')
    .option('-i, --input <path>', 'Path to input match JSON file', 'data/matches.json')
    .parse(process.argv);

  const options = program.opts();
  const strategyType = (options.strategy || 'classic').toLowerCase();
  const inputFilePath = options.input || 'data/matches.json';

  let strategy: IStandingsStrategy;

  switch (strategyType) {
    case 'classic':
      strategy = new ClassicStrategy();
      break;
    case 'rugby':
      strategy = new RugbyStrategy();
      break;
    case 'tournament':
      strategy = new TournamentStrategy();
      break;
    default:
      console.error(`Error: Unknown strategy '${strategyType}'. Valid strategies are: classic, rugby, tournament.`);
      process.exit(1);
  }

  try {
    const matches = parseMatchFile(inputFilePath);
    const generator = new StandingsGenerator(strategy);
    const standingsResult = generator.generateStandings(matches);

    renderCliOutput(generator.getStrategyName(), standingsResult);
    const outputPath = writeJsonOutput(generator.getStrategyName(), standingsResult);

    console.log(`Successfully generated standings output at: ${outputPath}`);
  } catch (error: any) {
    console.error(`Execution Error: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  runCli();
}
