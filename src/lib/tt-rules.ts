/**
 * Official Table Tennis Scoring & Ranking Engine
 * - Games to 11 points (or custom pointsPerGame)
 * - Deuce: must win by 2 points when both reach >= (pointsPerGame - 1)
 * - Service rotation: every 2 points, then every 1 point at deuce (10-10+)
 * - Best of 3 (first to 2), Best of 5 (first to 3), Best of 7 (first to 4)
 */

export function isGameWon(p1: number, p2: number, target = 11): 1 | 2 | null {
  const deuceThreshold = target - 1;
  if (p1 >= target && p1 - p2 >= 2) return 1;
  if (p2 >= target && p2 - p1 >= 2) return 2;
  if (p1 >= deuceThreshold && p2 >= deuceThreshold) {
    if (p1 - p2 >= 2) return 1;
    if (p2 - p1 >= 2) return 2;
  }
  return null;
}

export function getServingPlayer(
  p1Points: number,
  p2Points: number,
  initialServer: 1 | 2 = 1,
  target = 11
): 1 | 2 {
  const totalPoints = p1Points + p2Points;
  const deuceThreshold = target - 1;

  if (p1Points >= deuceThreshold && p2Points >= deuceThreshold) {
    // At 10-10+, service alternates every 1 point
    const deucePoints = totalPoints - deuceThreshold * 2;
    const flips = deucePoints % 2;
    return flips === 0 ? initialServer : initialServer === 1 ? 2 : 1;
  }

  // Normal play: service alternates every 2 points
  const block = Math.floor(totalPoints / 2);
  return block % 2 === 0 ? initialServer : initialServer === 1 ? 2 : 1;
}

export function gamesNeededToWin(bestOf: number): number {
  return Math.ceil(bestOf / 2);
}

/**
 * Calculate ELO rating change (K=32 for standard tournament matches)
 */
export function calculateEloDelta(
  winnerElo: number,
  loserElo: number,
  kFactor = 32
): { winnerNew: number; loserNew: number; winnerDelta: number; loserDelta: number } {
  const expectedWinner = 1 / (1 + Math.pow(10, (loserElo - winnerElo) / 400));
  const expectedLoser = 1 - expectedWinner;

  const winnerDelta = Math.round(kFactor * (1 - expectedWinner));
  const loserDelta = Math.round(kFactor * (0 - expectedLoser));

  return {
    winnerNew: winnerElo + winnerDelta,
    loserNew: Math.max(800, loserElo + loserDelta),
    winnerDelta,
    loserDelta,
  };
}

/**
 * Default Tournament Points System:
 * - Win: 3 points
 * - Loss: 1 point
 * - Walkover Win: 3 points
 * - Walkover Loss: 0 points
 */
export const TOURNAMENT_POINTS = {
  WIN: 3,
  LOSS: 1,
  WALKOVER_WIN: 3,
  WALKOVER_LOSS: 0,
  TIE: 2,
} as const;
