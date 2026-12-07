import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizer } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const tournament = await prisma.tournament.findUnique({
      where: { slug },
      include: {
        organization: true,
        tables: { orderBy: { tableNumber: "asc" } },
        announcements: { orderBy: { createdAt: "desc" } },
        categories: {
          include: {
            _count: { select: { registrations: true, matches: true } },
            registrations: {
              include: {
                player: { include: { rating: true } },
              },
              orderBy: { seedNumber: "asc" },
            },
          },
        },
        matches: {
          include: {
            category: true,
            table: true,
            player1: { include: { rating: true } },
            player2: { include: { rating: true } },
            winner: true,
            games: { orderBy: { gameNumber: "asc" } },
          },
          orderBy: [{ roundOrder: "asc" }, { matchNumber: "asc" }],
        },
        standings: {
          include: {
            player: { include: { rating: true } },
            category: true,
          },
          orderBy: [{ groupName: "asc" }, { rank: "asc" }],
        },
        brackets: {
          include: {
            match: {
              include: {
                player1: true,
                player2: true,
                winner: true,
                table: true,
                games: { orderBy: { gameNumber: "asc" } },
              },
            },
          },
          orderBy: [{ roundOrder: "asc" }, { position: "asc" }],
        },
        payments: true,
      },
    });

    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
    }

    return NextResponse.json({ tournament });
  } catch (error) {
    console.error("GET /api/tournaments/[slug] error:", error);
    return NextResponse.json({ error: "Failed to load tournament" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const auth = await requireOrganizer();
    if (!auth.ok) return auth.response;

    const { slug } = await context.params;
    const body = await req.json();
    const updated = await prisma.tournament.update({
      where: { slug },
      data: {
        status: body.status,
        name: body.name,
        description: body.description,
      },
    });
    return NextResponse.json({ tournament: updated });
  } catch (error) {
    console.error("PATCH /api/tournaments/[slug] error:", error);
    return NextResponse.json({ error: "Failed to update tournament" }, { status: 500 });
  }
}
