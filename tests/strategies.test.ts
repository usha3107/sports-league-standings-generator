import { ClassicStrategy } from '../src/strategies/ClassicStrategy';
import { RugbyStrategy } from '../src/strategies/RugbyStrategy';
import { TournamentStrategy } from '../src/strategies/TournamentStrategy';
import { Match } from '../src/types';

describe('Strategy Pattern Unit Tests', () => {
  describe('ClassicStrategy', () => {
    it('should correctly calculate points (Win=3, Draw=1, Loss=0) and statistics', () => {
      const matches: Match[] = [
        { date: '2023-01-01', homeTeam: 'Alpha', awayTeam: 'Beta', homeScore: 3, awayScore: 1 },
        { date: '2023-01-02', homeTeam: 'Beta', awayTeam: 'Gamma', homeScore: 2, awayScore: 2 },
        { date: '2023-01-03', homeTeam: 'Gamma', awayTeam: 'Alpha', homeScore: 0, awayScore: 1 },
      ];

      const strategy = new ClassicStrategy();
      const standings = strategy.calculate(matches);

      expect(standings).toHaveLength(3);

      const alpha = standings.find((s) => s.team === 'Alpha')!;
      expect(alpha.played).toBe(2);
      expect(alpha.wins).toBe(2);
      expect(alpha.draws).toBe(0);
      expect(alpha.losses).toBe(0);
      expect(alpha.goalsFor).toBe(4);
      expect(alpha.goalsAgainst).toBe(1);
      expect(alpha.goalDifference).toBe(3);
      expect(alpha.points).toBe(6);
      expect(alpha.rank).toBe(1);

      const gamma = standings.find((s) => s.team === 'Gamma')!;
      expect(gamma.played).toBe(2);
      expect(gamma.wins).toBe(0);
      expect(gamma.draws).toBe(1);
      expect(gamma.losses).toBe(1);
      expect(gamma.points).toBe(1);

      const beta = standings.find((s) => s.team === 'Beta')!;
      expect(beta.played).toBe(2);
      expect(beta.wins).toBe(0);
      expect(beta.draws).toBe(1);
      expect(beta.losses).toBe(1);
      expect(beta.points).toBe(1);
    });
  });

  describe('RugbyStrategy', () => {
    it('should correctly calculate match points (Win=4, Draw=2, Loss=0) and bonus points', () => {
      const matches: Match[] = [
        {
          date: '2023-01-01',
          homeTeam: 'Team A',
          awayTeam: 'Team B',
          homeScore: 25,
          awayScore: 20,
          homeTeamTries: 4,
          awayTeamTries: 2,
        },
        {
          date: '2023-01-02',
          homeTeam: 'Team B',
          awayTeam: 'Team C',
          homeScore: 21,
          awayScore: 21,
          homeTeamTries: 4,
          awayTeamTries: 3,
        },
      ];

      const strategy = new RugbyStrategy();
      const standings = strategy.calculate(matches);

      const teamA = standings.find((s) => s.team === 'Team A')!;
      expect(teamA.points).toBe(5);
      expect(teamA.bonusPoints).toBe(1);
      expect(teamA.triesFor).toBe(4);
      expect(teamA.pointsFor).toBe(25);
      expect(teamA.pointsAgainst).toBe(20);
      expect(teamA.pointDifference).toBe(5);

      const teamB = standings.find((s) => s.team === 'Team B')!;
      expect(teamB.bonusPoints).toBe(2);
      expect(teamB.points).toBe(4);
      expect(teamB.triesFor).toBe(6);
      expect(teamB.pointsFor).toBe(41);
      expect(teamB.pointsAgainst).toBe(46);

      const teamC = standings.find((s) => s.team === 'Team C')!;
      expect(teamC.points).toBe(2);
      expect(teamC.bonusPoints).toBe(0);
    });
  });

  describe('TournamentStrategy', () => {
    it('should correctly determine knockout round winners and handle draws by selecting homeTeam', () => {
      const matches: Match[] = [
        { date: '2023-01-01', homeTeam: 'Lions', awayTeam: 'Tigers', homeScore: 3, awayScore: 1 },
        { date: '2023-01-01', homeTeam: 'Eagles', awayTeam: 'Bears', homeScore: 2, awayScore: 2 },
        { date: '2023-01-02', homeTeam: 'Sharks', awayTeam: 'Wolves', homeScore: 0, awayScore: 4 },
      ];

      const strategy = new TournamentStrategy();
      const result = strategy.calculate(matches);

      expect(result.roundWinners).toEqual(['Lions', 'Eagles', 'Wolves']);
    });
  });
});
