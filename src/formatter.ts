import * as fs from 'fs';
import * as path from 'path';
import Table from 'cli-table3';
import { ClassicTeamStats, RugbyTeamStats, TournamentResult, StandingsResult } from './types';

export function renderCliOutput(strategyName: string, data: StandingsResult): void {
  if (strategyName === 'classic') {
    const standings = data as ClassicTeamStats[];
    const table = new Table({
      head: ['Rank', 'Team', 'P', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'Pts'],
      style: { head: ['cyan'] },
    });

    for (const row of standings) {
      table.push([
        row.rank,
        row.team,
        row.played,
        row.wins,
        row.draws,
        row.losses,
        row.goalsFor,
        row.goalsAgainst,
        row.goalDifference,
        row.points,
      ]);
    }

    console.log('\n--- Classic League Standings ---');
    console.log(table.toString());
    console.log('');
  } else if (strategyName === 'rugby') {
    const standings = data as RugbyTeamStats[];
    const table = new Table({
      head: ['Rank', 'Team', 'P', 'W', 'D', 'L', 'TF', 'PF', 'PA', 'PD', 'BP', 'Pts'],
      style: { head: ['cyan'] },
    });

    for (const row of standings) {
      table.push([
        row.rank,
        row.team,
        row.played,
        row.wins,
        row.draws,
        row.losses,
        row.triesFor,
        row.pointsFor,
        row.pointsAgainst,
        row.pointDifference,
        row.bonusPoints,
        row.points,
      ]);
    }

    console.log('\n--- Rugby League Standings ---');
    console.log(table.toString());
    console.log('');
  } else if (strategyName === 'tournament') {
    const tournamentRes = data as TournamentResult;
    const table = new Table({
      head: ['Match #', 'Winner'],
      style: { head: ['cyan'] },
    });

    tournamentRes.roundWinners.forEach((winner, index) => {
      table.push([index + 1, winner]);
    });

    console.log('\n--- Tournament Winners ---');
    console.log(table.toString());
    console.log('');
  }
}

export function writeJsonOutput(strategyName: string, data: StandingsResult): string {
  const outputDir = path.join(process.cwd(), 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  let fileName = '';
  let payload: any = data;

  if (strategyName === 'classic') {
    fileName = 'standings_classic.json';
    payload = (data as ClassicTeamStats[]).map((row) => ({
      rank: row.rank,
      team: row.team,
      played: row.played,
      wins: row.wins,
      draws: row.draws,
      losses: row.losses,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
      goalDifference: row.goalDifference,
      points: row.points,
    }));
  } else if (strategyName === 'rugby') {
    fileName = 'standings_rugby.json';
    payload = (data as RugbyTeamStats[]).map((row) => ({
      rank: row.rank,
      team: row.team,
      played: row.played,
      wins: row.wins,
      draws: row.draws,
      losses: row.losses,
      pointsFor: row.pointsFor,
      pointsAgainst: row.pointsAgainst,
      pointDifference: row.pointDifference,
      bonusPoints: row.bonusPoints,
      points: row.points,
    }));
  } else if (strategyName === 'tournament') {
    fileName = 'winners_tournament.json';
    payload = data as TournamentResult;
  }

  const filePath = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');

  return filePath;
}
