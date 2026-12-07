import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateEloDelta,
  gamesNeededToWin,
  getServingPlayer,
  isGameWon,
  TOURNAMENT_POINTS,
} from "@/lib/tt-rules";
import { publishRealtime } from "@/lib/realtime";
import { requireOrganizer } from "@/lib/auth";

/**
 * Live Scoring Endpoint
 * Strictly restricted to ORGANIZER role.
 * Supports:
 *  - action: "POINT" (player: 1 | 2, delta: 1 | -1)
 *  - action: "START" (marks match LIVE & initializes game 1)
 *  - action: "WALKOVER" | "RETIRED" | "OVERRIDE" (winnerSlot: 1 | 2, reason)
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireOrganizer();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await req.json();
    const { action = "POINT", player, delta = 1, winnerSlot, reason } = body;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        games: { orderBy: { gameNumber: "asc" } },
        player1: { include: { rating: true } },
        player2: { include: { rating: true } },
        category: true,
        tournament: true,
      },
    });

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    if (action === "START") {
      if (match.games.length === 0) {
        await prisma.game.create({
          data: { matchId: id, gameNumber: 1, p1Points: 0, p2Points: 0 },
        });
      }
      const started = await prisma.match.update({
        where: { id },
        data: { status: "LIVE", startedAt: match.startedAt ?? new Date() },
        include: {
          table: true,
          category: true,
          player1: { include: { rating: true } },
          player2: { include: { rating: true } },
          games: { orderBy: { gameNumber: "asc" } },
        },
      });
      publishRealtime("match:updated", started);
      return NextResponse.json({ match: started });
    }

    if (action === "WALKOVER" || action === "RETIRED" || action === "OVERRIDE") {
      if (winnerSlot !== 1 && winnerSlot !== 2) {
        return NextResponse.json({ error: "winnerSlot (1 or 2) is required" }, { status: 400 });
      }
      const finalWinnerId = winnerSlot === 1 ? match.player1Id : match.player2Id;
      const finalLoserId = winnerSlot === 1 ? match.player2Id : match.player1Id;
      const newStatus = action === "WALKOVER" ? "WALKOVER" : action === "RETIRED" ? "RETIRED" : "COMPLETED";

      const completed = await finalizeMatch({
        matchId: id,
        winnerId: finalWinnerId,
        loserId: finalLoserId,
        status: newStatus,
        isWalkover: action === "WALKOVER",
        notes: reason || `${action} recorded`,
        p1GamesWon: winnerSlot === 1 ? gamesNeededToWin(match.bestOf) : match.p1GamesWon,
        p2GamesWon: winnerSlot === 2 ? gamesNeededToWin(match.bestOf) : match.p2GamesWon,
      });

      return NextResponse.json({ match: completed });
    }

    // Standard POINT update
    if (match.status === "COMPLETED" || match.status === "WALKOVER") {
      return NextResponse.json({ error: "Match is already completed" }, { status: 400 });
    }
    if (player !== 1 && player !== 2) {
      return NextResponse.json({ error: "player must be 1 or 2" }, { status: 400 });
    }

    let currentGame = match.games.find((g) => g.gameNumber === match.currentGame && !g.isComplete);
    if (!currentGame) {
      currentGame = await prisma.game.create({
        data: { matchId: id, gameNumber: match.currentGame, p1Points: 0, p2Points: 0 },
      });
    }

    const p1Pts = Math.max(0, currentGame.p1Points + (player === 1 ? delta : 0));
    const p2Pts = Math.max(0, currentGame.p2Points + (player === 2 ? delta : 0));

    const gameWinner = isGameWon(p1Pts, p2Pts, match.pointsPerGame);
    await prisma.game.update({
      where: { id: currentGame.id },
      data: {
        p1Points: p1Pts,
        p2Points: p2Pts,
        isComplete: gameWinner !== null,
        winnerSlot: gameWinner,
      },
    });

    await prisma.score.create({
      data: {
        matchId: id,
        gameNumber: currentGame.gameNumber,
        p1Score: p1Pts,
        p2Score: p2Pts,
        eventType: delta < 0 ? "CORRECTION" : "POINT",
      },
    });

    let p1Games = match.p1GamesWon;
    let p2Games = match.p2GamesWon;
    let nextGameNum = match.currentGame;

    if (gameWinner === 1) p1Games += 1;
    if (gameWinner === 2) p2Games += 1;

    const needed = gamesNeededToWin(match.bestOf);
    const matchWinnerSlot = p1Games >= needed ? 1 : p2Games >= needed ? 2 : null;

    if (gameWinner && !matchWinnerSlot) {
      nextGameNum += 1;
      await prisma.game.create({
        data: { matchId: id, gameNumber: nextGameNum, p1Points: 0, p2Points: 0 },
      });
    }

    const serving = getServingPlayer(p1Pts, p2Pts, 1, match.pointsPerGame);

    if (matchWinnerSlot) {
      const winnerId = matchWinnerSlot === 1 ? match.player1Id : match.player2Id;
      const loserId = matchWinnerSlot === 1 ? match.player2Id : match.player1Id;

      const completed = await finalizeMatch({
        matchId: id,
        winnerId,
        loserId,
        status: "COMPLETED",
        isWalkover: false,
        p1GamesWon: p1Games,
        p2GamesWon: p2Games,
      });

      return NextResponse.json({ match: completed, gameWinner, matchWinnerSlot });
    }

    const updated = await prisma.match.update({
      where: { id },
      data: {
        status: "LIVE",
        startedAt: match.startedAt ?? new Date(),
        p1GamesWon: p1Games,
        p2GamesWon: p2Games,
        currentGame: nextGameNum,
        servingPlayer: serving,
      },
      include: {
        table: true,
        category: true,
        player1: { include: { rating: true } },
        player2: { include: { rating: true } },
        winner: true,
        games: { orderBy: { gameNumber: "asc" } },
      },
    });

    publishRealtime("match:updated", updated);
    return NextResponse.json({ match: updated, gameWinner });
  } catch (error) {
    console.error("POST /api/matches/[id]/score error:", error);
    return NextResponse.json({ error: "Failed to record score" }, { status: 500 });
  }
}

async function finalizeMatch(params: {
  matchId: string;
  winnerId: string | null;
  loserId: string | null;
  status: string;
  isWalkover: boolean;
  notes?: string;
  p1GamesWon: number;
  p2GamesWon: number;
}) {
  const { matchId, winnerId, loserId, status, isWalkover, notes, p1GamesWon, p2GamesWon } = params;

  const updated = await prisma.match.update({
    where: { id: matchId },
    data: {
      status,
      winnerId,
      p1GamesWon,
      p2GamesWon,
      notes,
      completedAt: new Date(),
    },
    include: {
      table: true,
      category: true,
      tournament: true,
      player1: { include: { rating: true } },
      player2: { include: { rating: true } },
      winner: true,
      games: { orderBy: { gameNumber: "asc" } },
    },
  });

  // 1. Automatic Bracket Progression
  if (winnerId && updated.nextMatchId) {
    await prisma.match.update({
      where: { id: updated.nextMatchId },
      data: updated.nextMatchSlot === 1 ? { player1Id: winnerId } : { player2Id: winnerId },
    });
  }

  // 2. Group Standings Recalculation
  if (updated.stage === "GROUP" && updated.groupName && winnerId && loserId) {
    const p1Won = winnerId === updated.player1Id;
    const totalP1Pts = updated.games.reduce((acc, g) => acc + g.p1Points, 0);
    const totalP2Pts = updated.games.reduce((acc, g) => acc + g.p2Points, 0);

    await prisma.standing.updateMany({
      where: { categoryId: updated.categoryId, playerId: winnerId, groupName: updated.groupName },
      data: {
        matchesPlayed: { increment: 1 },
        wins: { increment: 1 },
        walkoverWins: { increment: isWalkover ? 1 : 0 },
        gamesWon: { increment: p1Won ? p1GamesWon : p2GamesWon },
        gamesLost: { increment: p1Won ? p2GamesWon : p1GamesWon },
        pointsScored: { increment: p1Won ? totalP1Pts : totalP2Pts },
        pointsConceded: { increment: p1Won ? totalP2Pts : totalP1Pts },
        tournamentPts: { increment: isWalkover ? TOURNAMENT_POINTS.WALKOVER_WIN : TOURNAMENT_POINTS.WIN },
        streak: { increment: 1 },
      },
    });

    await prisma.standing.updateMany({
      where: { categoryId: updated.categoryId, playerId: loserId, groupName: updated.groupName },
      data: {
        matchesPlayed: { increment: 1 },
        losses: { increment: 1 },
        walkoverLosses: { increment: isWalkover ? 1 : 0 },
        gamesWon: { increment: p1Won ? p2GamesWon : p1GamesWon },
        gamesLost: { increment: p1Won ? p1GamesWon : p2GamesWon },
        pointsScored: { increment: p1Won ? totalP2Pts : totalP1Pts },
        pointsConceded: { increment: p1Won ? totalP1Pts : totalP2Pts },
        tournamentPts: { increment: isWalkover ? TOURNAMENT_POINTS.WALKOVER_LOSS : TOURNAMENT_POINTS.LOSS },
        streak: 0,
      },
    });

    // Re-rank group
    const groupStandings = await prisma.standing.findMany({
      where: { categoryId: updated.categoryId, groupName: updated.groupName },
    });
    groupStandings.sort(
      (a, b) =>
        b.tournamentPts - a.tournamentPts ||
        b.gamesWon - b.gamesLost - (a.gamesWon - a.gamesLost) ||
        b.pointsScored - b.pointsConceded - (a.pointsScored - a.pointsConceded)
    );
    for (let i = 0; i < groupStandings.length; i++) {
      await prisma.standing.update({
        where: { id: groupStandings[i].id },
        data: { rank: i + 1, qualified: i < (updated.category.advancePerGroup || 2) },
      });
    }
  }

  // 3. ELO Rating Update (when tournament uses ELO and not walkover)
  if (updated.tournament.useEloRatings && !isWalkover && winnerId && loserId) {
    const wRating = await prisma.rating.findUnique({ where: { playerId: winnerId } });
    const lRating = await prisma.rating.findUnique({ where: { playerId: loserId } });
    if (wRating && lRating) {
      const elo = calculateEloDelta(wRating.elo, lRating.elo);
      await prisma.rating.update({
        where: { playerId: winnerId },
        data: {
          elo: elo.winnerNew,
          peakElo: Math.max(wRating.peakElo, elo.winnerNew),
          matches: { increment: 1 },
          wins: { increment: 1 },
        },
      });
      await prisma.rating.update({
        where: { playerId: loserId },
        data: {
          elo: elo.loserNew,
          matches: { increment: 1 },
        },
      });
      await prisma.ratingHistory.createMany({
        data: [
          { playerId: winnerId, matchId, oldElo: wRating.elo, newElo: elo.winnerNew, delta: elo.winnerDelta },
          { playerId: loserId, matchId, oldElo: lRating.elo, newElo: elo.loserNew, delta: elo.loserDelta },
        ],
      });
    }
  }

  // 4. Audit Log & Realtime Broadcast
  await prisma.auditLog.create({
    data: {
      matchId,
      action: isWalkover ? "MATCH_WALKOVER" : "MATCH_COMPLETED",
      details: `Match #${updated.matchNumber} finished (${p1GamesWon}-${p2GamesWon}). Winner ID: ${winnerId}`,
    },
  });

  publishRealtime("match:completed", updated);
  return updated;
}
