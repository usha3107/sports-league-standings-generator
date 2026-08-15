import { ClassicStrategy } from '../src/strategies/ClassicStrategy';
import { RugbyStrategy } from '../src/strategies/RugbyStrategy';
import { Match } from '../src/types';

describe('Tie-Breaker Logic Tests', () => {
  const classicStrategy = new ClassicStrategy();
  const rugbyStrategy = new RugbyStrategy();

  it('should break ties by Goal Difference (descending)', () => {
    const matches: Match[] = [
      { date: '2023-01-01', homeTeam: 'Team A', awayTeam: 'Team X', homeScore: 3, awayScore: 0 },
      { date: '2023-01-01', homeTeam: 'Team B', awayTeam: 'Team Y', homeScore: 1, awayScore: 0 },
    ];

    const standings = classicStrategy.calculate(matches);
    const teamA = standings.find((s) => s.team === 'Team A')!;
    const teamB = standings.find((s) => s.team === 'Team B')!;

    expect(teamA.points).toBe(3);
    expect(teamB.points).toBe(3);
    expect(teamA.goalDifference).toBe(3);
    expect(teamB.goalDifference).toBe(1);

    expect(standings[0].team).toBe('Team A');
    expect(standings[1].team).toBe('Team B');
    expect(teamA.rank).toBe(1);
    expect(teamB.rank).toBe(2);
  });

  it('should break ties by Goals For (descending) when points and GD are tied', () => {
    const matches: Match[] = [
      { date: '2023-01-01', homeTeam: 'Team A', awayTeam: 'Team X', homeScore: 4, awayScore: 2 },
      { date: '2023-01-01', homeTeam: 'Team B', awayTeam: 'Team Y', homeScore: 3, awayScore: 1 },
    ];

    const standings = classicStrategy.calculate(matches);
    const teamA = standings.find((s) => s.team === 'Team A')!;
    const teamB = standings.find((s) => s.team === 'Team B')!;

    expect(teamA.points).toBe(3);
    expect(teamB.points).toBe(3);
    expect(teamA.goalDifference).toBe(2);
    expect(teamB.goalDifference).toBe(2);
    expect(teamA.goalsFor).toBe(4);
    expect(teamB.goalsFor).toBe(3);

    expect(standings[0].team).toBe('Team A');
    expect(standings[1].team).toBe('Team B');
  });

  it('should break ties by Head-to-Head (H2H) results when points, GD, and GF are all tied', () => {
    const matches: Match[] = [
      { date: '2023-01-01', homeTeam: 'Team A', awayTeam: 'Team B', homeScore: 1, awayScore: 0 },
      { date: '2023-01-02', homeTeam: 'Team A', awayTeam: 'Team C', homeScore: 0, awayScore: 1 },
      { date: '2023-01-02', homeTeam: 'Team B', awayTeam: 'Team D', homeScore: 1, awayScore: 0 },
      { date: '2023-01-03', homeTeam: 'Team C', awayTeam: 'Team D', homeScore: 0, awayScore: 1 },
    ];

    const standings = classicStrategy.calculate(matches);
    const teamA = standings.find((s) => s.team === 'Team A')!;
    const teamB = standings.find((s) => s.team === 'Team B')!;

    expect(teamA.points).toBe(teamB.points);
    expect(teamA.goalDifference).toBe(teamB.goalDifference);
    expect(teamA.goalsFor).toBe(teamB.goalsFor);

    expect(teamA.rank).toBeLessThan(teamB.rank);
  });

  it('should break ties by Team Name (alphabetical ascending) if all else is tied', () => {
    const matches: Match[] = [
      { date: '2023-01-01', homeTeam: 'Zebra FC', awayTeam: 'Team X', homeScore: 2, awayScore: 0 },
      { date: '2023-01-01', homeTeam: 'Alpha FC', awayTeam: 'Team Y', homeScore: 2, awayScore: 0 },
    ];

    const standings = classicStrategy.calculate(matches);
    expect(standings[0].team).toBe('Alpha FC');
    expect(standings[1].team).toBe('Zebra FC');
  });

  it('should break rugby ties using point difference and H2H', () => {
    const matches: Match[] = [
      { date: '2023-01-01', homeTeam: 'Rugby A', awayTeam: 'Rugby B', homeScore: 10, awayScore: 0, homeTeamTries: 1, awayTeamTries: 0 },
      { date: '2023-01-02', homeTeam: 'Rugby A', awayTeam: 'Rugby C', homeScore: 0, awayScore: 10, homeTeamTries: 0, awayTeamTries: 1 },
      { date: '2023-01-02', homeTeam: 'Rugby B', awayTeam: 'Rugby D', homeScore: 10, awayScore: 0, homeTeamTries: 1, awayTeamTries: 0 },
      { date: '2023-01-03', homeTeam: 'Rugby C', awayTeam: 'Rugby D', homeScore: 0, awayScore: 10, homeTeamTries: 0, awayTeamTries: 1 },
    ];

    const standings = rugbyStrategy.calculate(matches);
    const rugbyA = standings.find((s) => s.team === 'Rugby A')!;
    const rugbyB = standings.find((s) => s.team === 'Rugby B')!;

    expect(rugbyA.points).toBe(rugbyB.points);
    expect(rugbyA.pointDifference).toBe(rugbyB.pointDifference);
    expect(rugbyA.pointsFor).toBe(rugbyB.pointsFor);

    expect(rugbyA.rank).toBeLessThan(rugbyB.rank);
  });
});
