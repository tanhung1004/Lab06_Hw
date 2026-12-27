export type MatchOutcome = 'W' | 'D' | 'L';

export interface TeamStanding {
  id: string;
  name: string;
  played: number;
  points: number;
  goalDifference: number;
  previousRank?: number;
}

export interface RankedStanding extends TeamStanding {
  rank: number;
  rankDelta: number | null;
}

export function currentLosingStreak(results: readonly MatchOutcome[] | null | undefined): number | null {
  if (!results?.length) return null;
  let streak = 0;
  for (let index = results.length - 1; index >= 0 && results[index] === 'L'; index -= 1) streak += 1;
  return streak;
}

export function rankStandings(standings: readonly TeamStanding[]): RankedStanding[] {
  return [...standings]
    .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || a.name.localeCompare(b.name))
    .map((team, index) => ({
      ...team,
      rank: index + 1,
      rankDelta: team.previousRank === undefined ? null : team.previousRank - index - 1
    }));
}

export function calculateRelegationStatus(standings: readonly TeamStanding[], teamId: string) {
  const ranked = rankStandings(standings);
  const team = ranked.find(row => row.id === teamId);
  if (!team || ranked.length < 3) return null;
  const safetyLineRank = ranked.length - 2;
  const safetyLine = ranked[safetyLineRank - 1];
  const bottomTeam = ranked.at(-1);
  return {
    team,
    teamCount: ranked.length,
    isSecondFromBottom: team.rank === ranked.length - 1,
    safetyLineRank,
    pointsToSafety: team.rank <= safetyLineRank ? 0 : Math.max(0, (safetyLine?.points ?? team.points) - team.points),
    pointsAboveBottom: Math.max(0, team.points - (bottomTeam?.points ?? team.points)),
    ranked
  };
}
