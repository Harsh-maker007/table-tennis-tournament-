import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishRealtime } from "@/lib/realtime";
import { requireOrganizer } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        tournament: true,
        category: true,
        table: true,
        player1: { include: { rating: true } },
        player2: { include: { rating: true } },
        winner: true,
        games: { orderBy: { gameNumber: "asc" } },
        auditLogs: { orderBy: { createdAt: "desc" }, take: 15 },
      },
    });
    if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });
    return NextResponse.json({ match });
  } catch (error) {
    console.error("GET /api/matches/[id] error:", error);
    return NextResponse.json({ error: "Failed to load match" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireOrganizer();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.match.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Match not found" }, { status: 404 });

    // Prevent scheduling same player in two simultaneous matches
    if (body.scheduledAt && (existing.player1Id || existing.player2Id)) {
      const targetTime = new Date(body.scheduledAt);
      const windowStart = new Date(targetTime.getTime() - 20 * 60000);
      const windowEnd = new Date(targetTime.getTime() + 20 * 60000);

      const playerIds = [existing.player1Id, existing.player2Id].filter(Boolean) as string[];
      if (playerIds.length > 0) {
        const conflict = await prisma.match.findFirst({
          where: {
            id: { not: id },
            status: { in: ["UPCOMING", "LIVE"] },
            scheduledAt: { gte: windowStart, lte: windowEnd },
            OR: [{ player1Id: { in: playerIds } }, { player2Id: { in: playerIds } }],
          },
        });
        if (conflict) {
          return NextResponse.json(
            { error: "Scheduling conflict: one of the players already has a match in this time slot." },
            { status: 409 }
          );
        }
      }
    }

    const updated = await prisma.match.update({
      where: { id },
      data: {
        tableId: body.tableId !== undefined ? body.tableId : existing.tableId,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : existing.scheduledAt,
        status: body.status ?? existing.status,
        notes: body.notes ?? existing.notes,
      },
      include: {
        table: true,
        player1: true,
        player2: true,
        category: true,
        games: { orderBy: { gameNumber: "asc" } },
      },
    });

    await prisma.auditLog.create({
      data: {
        matchId: id,
        action: "MATCH_UPDATED",
        details: `Updated match #${existing.matchNumber}: status=${updated.status}, table=${updated.table?.label ?? "Unassigned"}`,
      },
    });

    publishRealtime("match:updated", updated);
    return NextResponse.json({ match: updated });
  } catch (error) {
    console.error("PATCH /api/matches/[id] error:", error);
    return NextResponse.json({ error: "Failed to update match" }, { status: 500 });
  }
}
