import { describe, expect, it } from 'vitest';
import { calculateRelegationStatus, currentLosingStreak, rankStandings, type TeamStanding } from '../../web/src/lib/league';
import { demoStandings } from '../../web/src/lib/demoData';

describe('currentLosingStreak', () => {
  it('counts only the losses at the end of the chronological result list', () => {
    expect(currentLosingStreak(['W', 'D', 'L', 'L', 'L'])).toBe(3);
  });

  it('resets on a draw or a win', () => {
    expect(currentLosingStreak(['L', 'L', 'D'])).toBe(0);
    expect(currentLosingStreak(['L', 'W', 'L'])).toBe(1);
  });

  it('handles no data and an all-loss run', () => {
    expect(currentLosingStreak(undefined)).toBeNull();
    expect(currentLosingStreak([])).toBeNull();
    expect(currentLosingStreak(['L', 'L', 'L'])).toBe(3);
  });
});

describe('rankStandings and relegation status', () => {
  it('sorts by points then goal difference and calculates rank movement', () => {
    const teams: TeamStanding[] = [
      { id: 'b', name: 'B', played: 1, points: 5, goalDifference: 2, previousRank: 3 },
      { id: 'a', name: 'A', played: 1, points: 5, goalDifference: 4, previousRank: 1 },
      { id: 'c', name: 'C', played: 1, points: 3, goalDifference: 0 }
    ];
    expect(rankStandings(teams).map(team => [team.id, team.rank, team.rankDelta])).toEqual([
      ['a', 1, 0], ['b', 2, 1], ['c', 3, null]
    ]);
  });

  it('identifies second from bottom and calculates the points to safety', () => {
    const status = calculateRelegationStatus(demoStandings, 'man-dan');
    expect(status).toMatchObject({ isSecondFromBottom: true, team: { rank: 9 }, safetyLineRank: 8, pointsToSafety: 5, pointsAboveBottom: 2 });
  });

  it('returns zero gap for a safe team and null for missing or too-small tables', () => {
    expect(calculateRelegationStatus(demoStandings, 'saigon')?.pointsToSafety).toBe(0);
    expect(calculateRelegationStatus(demoStandings, 'unknown')).toBeNull();
    expect(calculateRelegationStatus(demoStandings.slice(0, 2), 'saigon')).toBeNull();
  });
});
