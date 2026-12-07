import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const tournamentId = searchParams.get("tournamentId");

    const matches = await prisma.match.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(tournamentId ? { tournamentId } : {}),
      },
      include: {
        tournament: true,
        category: true,
        table: true,
        player1: { include: { rating: true } },
        player2: { include: { rating: true } },
        winner: true,
        games: { orderBy: { gameNumber: "asc" } },
      },
      orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("GET /api/matches error:", error);
    return NextResponse.json({ error: "Failed to load matches" }, { status: 500 });
  }
}
