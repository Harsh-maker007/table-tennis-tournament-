import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const player = await prisma.player.findUnique({
      where: { id },
      include: {
        user: { select: { phone: true, email: true, role: true } },
        rating: true,
        ratingHistory: { orderBy: { createdAt: "desc" }, take: 20 },
        certificates: { include: { tournament: true, category: true } },
        registrations: { include: { tournament: true, category: true } },
        matchesAsP1: {
          include: {
            category: true,
            tournament: true,
            player1: true,
            player2: true,
            games: { orderBy: { gameNumber: "asc" } },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        matchesAsP2: {
          include: {
            category: true,
            tournament: true,
            player1: true,
            player2: true,
            games: { orderBy: { gameNumber: "asc" } },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!player) return NextResponse.json({ error: "Player not found" }, { status: 404 });
    return NextResponse.json({ player });
  } catch (error) {
    console.error("GET /api/players/[id] error:", error);
    return NextResponse.json({ error: "Failed to load player" }, { status: 500 });
  }
}
