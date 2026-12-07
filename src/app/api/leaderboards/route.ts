import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const players = await prisma.player.findMany({
      include: {
        rating: true,
        standings: true,
      },
    });

    const playerLeaderboard = players
      .map((p) => {
        const totalMatches = p.standings.reduce((a, s) => a + s.matchesPlayed, 0) || p.rating?.matches || 0;
        const wins = p.standings.reduce((a, s) => a + s.wins, 0) || p.rating?.wins || 0;
        const losses = p.standings.reduce((a, s) => a + s.losses, 0) || Math.max(0, totalMatches - wins);
        const ptsScored = p.standings.reduce((a, s) => a + s.pointsScored, 0);
        const ptsConceded = p.standings.reduce((a, s) => a + s.pointsConceded, 0);
        const tournamentPts = p.standings.reduce((a, s) => a + s.tournamentPts, 0);
        return {
          id: p.id,
          fullName: p.fullName,
          city: p.city,
          affiliation: p.affiliation || "Independent",
          department: p.department || "General",
          playingLevel: p.playingLevel,
          elo: p.rating?.elo ?? 1200,
          matchesPlayed: totalMatches,
          wins,
          losses,
          winRate: totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0,
          pointDiff: ptsScored - ptsConceded,
          tournamentPts,
        };
      })
      .sort((a, b) => b.elo - a.elo || b.tournamentPts - a.tournamentPts);

    // Aggregate Corporate / Affiliation leaderboard
    const corpMap = new Map<
      string,
      { name: string; players: number; wins: number; matches: number; totalElo: number; tournamentPts: number }
    >();
    for (const p of playerLeaderboard) {
      const key = p.affiliation;
      const cur = corpMap.get(key) ?? { name: key, players: 0, wins: 0, matches: 0, totalElo: 0, tournamentPts: 0 };
      cur.players += 1;
      cur.wins += p.wins;
      cur.matches += p.matchesPlayed;
      cur.totalElo += p.elo;
      cur.tournamentPts += p.tournamentPts;
      corpMap.set(key, cur);
    }

    const corporateLeaderboard = Array.from(corpMap.values())
      .map((c) => ({
        ...c,
        avgElo: Math.round(c.totalElo / c.players),
        winRate: c.matches > 0 ? Math.round((c.wins / c.matches) * 100) : 0,
      }))
      .sort((a, b) => b.tournamentPts - a.tournamentPts || b.avgElo - a.avgElo);

    return NextResponse.json({ playerLeaderboard, corporateLeaderboard });
  } catch (error) {
    console.error("GET /api/leaderboards error:", error);
    return NextResponse.json({ error: "Failed to load leaderboards" }, { status: 500 });
  }
}
