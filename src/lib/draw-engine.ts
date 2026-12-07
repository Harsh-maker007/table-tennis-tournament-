import { prisma } from "./prisma";

export interface SeededPlayer {
  playerId: string;
  elo: number;
  seedNumber?: number | null;
}

/**
 * Generates balanced groups (snake seeding) + group stage matches + knockout bracket
 * OR pure Single Elimination bracket with automatic byes.
 */
export async function generateCategoryDraw(categoryId: string) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      tournament: {
        include: { tables: { where: { isActive: true }, orderBy: { tableNumber: "asc" } } },
      },
      registrations: {
        where: { status: { in: ["CONFIRMED", "APPROVED"] } },
        include: { player: { include: { rating: true } } },
      },
    },
  });

  if (!category) throw new Error("Category not found");
  const players: SeededPlayer[] = category.registrations
    .map((r) => ({
      playerId: r.playerId,
      elo: r.player.rating?.elo ?? 1200,
      seedNumber: r.seedNumber,
    }))
    .sort((a, b) => {
      if (a.seedNumber && b.seedNumber) return a.seedNumber - b.seedNumber;
      if (a.seedNumber) return -1;
      if (b.seedNumber) return 1;
      return b.elo - a.elo;
    });

  if (players.length < 2) {
    throw new Error("Need at least 2 confirmed players to generate a draw");
  }

  // Clear existing unplayed draw if regenerating
  await prisma.bracket.deleteMany({ where: { categoryId } });
  await prisma.standing.deleteMany({ where: { categoryId } });
  await prisma.match.deleteMany({ where: { categoryId } });

  const tables = category.tournament.tables;
  const startTime = new Date(category.tournament.startDate);
  startTime.setHours(9, 0, 0, 0);

  let matchCounter = 1;
  const playerBusyUntil = new Map<string, number>(); // playerId -> timestamp ms
  const tableFreeAt = new Map<string, number>();
  tables.forEach((t) => tableFreeAt.set(t.id, startTime.getTime()));

  function pickSlotAndTable(p1?: string | null, p2?: string | null) {
    if (tables.length === 0) return { tableId: null, scheduledAt: startTime };
    let earliestTable = tables[0];
    let minTableTime = tableFreeAt.get(earliestTable.id) ?? startTime.getTime();
    for (const t of tables) {
      const tTime = tableFreeAt.get(t.id) ?? startTime.getTime();
      if (tTime < minTableTime) {
        minTableTime = tTime;
        earliestTable = t;
      }
    }
    const p1Free = p1 ? (playerBusyUntil.get(p1) ?? startTime.getTime()) : startTime.getTime();
    const p2Free = p2 ? (playerBusyUntil.get(p2) ?? startTime.getTime()) : startTime.getTime();
    const slotMs = Math.max(minTableTime, p1Free, p2Free);
    const durationMs = 30 * 60 * 1000; // 25m match + 5m buffer
    tableFreeAt.set(earliestTable.id, slotMs + durationMs);
    if (p1) playerBusyUntil.set(p1, slotMs + durationMs + 15 * 60 * 1000); // 15m rest
    if (p2) playerBusyUntil.set(p2, slotMs + durationMs + 15 * 60 * 1000);
    return { tableId: earliestTable.id, scheduledAt: new Date(slotMs) };
  }

  if (category.format === "GROUP_KNOCKOUT" || category.format === "ROUND_ROBIN") {
    const numGroups =
      category.format === "ROUND_ROBIN"
        ? 1
        : Math.min(category.groupCount || 4, Math.max(1, Math.floor(players.length / 3)));
    const groupLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const groups: SeededPlayer[][] = Array.from({ length: numGroups }, () => []);

    // Snake distribution for balanced groups
    players.forEach((p, idx) => {
      const cycle = Math.floor(idx / numGroups);
      const pos = idx % numGroups;
      const gIdx = cycle % 2 === 0 ? pos : numGroups - 1 - pos;
      groups[gIdx].push(p);
    });

    for (let g = 0; g < groups.length; g++) {
      const groupName = numGroups === 1 ? "League" : `Group ${groupLetters[g]}`;
      const gPlayers = groups[g];

      for (let i = 0; i < gPlayers.length; i++) {
        await prisma.registration.updateMany({
          where: { categoryId, playerId: gPlayers[i].playerId },
          data: { groupName, seedNumber: i + 1 },
        });
        await prisma.standing.create({
          data: {
            tournamentId: category.tournamentId,
            categoryId,
            playerId: gPlayers[i].playerId,
            groupName,
            rank: i + 1,
          },
        });
      }

      // Round-robin pairings inside group
      for (let i = 0; i < gPlayers.length; i++) {
        for (let j = i + 1; j < gPlayers.length; j++) {
          const p1 = gPlayers[i].playerId;
          const p2 = gPlayers[j].playerId;
          const { tableId, scheduledAt } = pickSlotAndTable(p1, p2);
          await prisma.match.create({
            data: {
              tournamentId: category.tournamentId,
              categoryId,
              roundName: groupName,
              roundOrder: 1,
              matchNumber: matchCounter++,
              stage: "GROUP",
              groupName,
              player1Id: p1,
              player2Id: p2,
              tableId,
              scheduledAt,
              bestOf: category.bestOf,
              pointsPerGame: category.pointsPerGame,
              status: "UPCOMING",
            },
          });
        }
      }
    }

    // Create empty knockout bracket slots if GROUP_KNOCKOUT
    if (category.format === "GROUP_KNOCKOUT") {
      const qualifiers = numGroups * (category.advancePerGroup || 2);
      await createKnockoutShell(
        category.tournamentId,
        categoryId,
        qualifiers,
        category.bestOf,
        category.pointsPerGame,
        2,
        matchCounter
      );
    }
  } else {
    // SINGLE_ELIM (or default knockout)
    await createSingleEliminationDraw(
      category.tournamentId,
      categoryId,
      players,
      category.bestOf,
      category.pointsPerGame,
      pickSlotAndTable
    );
  }

  await prisma.category.update({
    where: { id: categoryId },
    data: { status: "DRAW_GENERATED" },
  });

  await prisma.auditLog.create({
    data: {
      action: "DRAW_GENERATED",
      details: `Generated ${category.format} draw for ${category.name} with ${players.length} players`,
    },
  });

  return { playersCount: players.length };
}

function getRoundLabel(bracketSize: number, roundIdx: number, totalRounds: number): string {
  const remaining = bracketSize / Math.pow(2, roundIdx);
  if (remaining === 2) return "Final";
  if (remaining === 4) return "Semi-Final";
  if (remaining === 8) return "Quarter-Final";
  if (roundIdx === totalRounds - 1) return "Final";
  return `Round of ${remaining}`;
}

async function createKnockoutShell(
  tournamentId: string,
  categoryId: string,
  qualifiers: number,
  bestOf: number,
  pointsPerGame: number,
  startRoundOrder: number,
  startMatchNum: number
) {
  let size = 2;
  while (size < qualifiers) size *= 2;
  const totalRounds = Math.log2(size);
  let mNum = startMatchNum;

  const roundMatchIds: string[][] = [];
  for (let r = 0; r < totalRounds; r++) {
    const count = size / Math.pow(2, r + 1);
    const roundName = getRoundLabel(size, r, totalRounds);
    const ids: string[] = [];
    for (let pos = 0; pos < count; pos++) {
      const m = await prisma.match.create({
        data: {
          tournamentId,
          categoryId,
          roundName,
          roundOrder: startRoundOrder + r,
          matchNumber: mNum++,
          stage: "KNOCKOUT",
          bestOf,
          pointsPerGame,
          status: "UPCOMING",
        },
      });
      await prisma.bracket.create({
        data: {
          tournamentId,
          categoryId,
          roundOrder: startRoundOrder + r,
          position: pos + 1,
          matchId: m.id,
          label: roundName,
        },
      });
      ids.push(m.id);
    }
    roundMatchIds.push(ids);
  }

  // Link nextMatchId
  for (let r = 0; r < roundMatchIds.length - 1; r++) {
    for (let i = 0; i < roundMatchIds[r].length; i++) {
      const nextId = roundMatchIds[r + 1][Math.floor(i / 2)];
      await prisma.match.update({
        where: { id: roundMatchIds[r][i] },
        data: { nextMatchId: nextId, nextMatchSlot: i % 2 === 0 ? 1 : 2 },
      });
    }
  }
}

async function createSingleEliminationDraw(
  tournamentId: string,
  categoryId: string,
  players: SeededPlayer[],
  bestOf: number,
  pointsPerGame: number,
  pickSlotAndTable: (p1?: string | null, p2?: string | null) => { tableId: string | null; scheduledAt: Date }
) {
  let size = 2;
  while (size < players.length) size *= 2;
  const totalRounds = Math.log2(size);
  let mNum = 1;

  // Create all rounds first so we can link nextMatchId
  const roundMatchIds: string[][] = [];
  for (let r = 0; r < totalRounds; r++) {
    const count = size / Math.pow(2, r + 1);
    const roundName = getRoundLabel(size, r, totalRounds);
    const ids: string[] = [];
    for (let pos = 0; pos < count; pos++) {
      const m = await prisma.match.create({
        data: {
          tournamentId,
          categoryId,
          roundName,
          roundOrder: r + 1,
          matchNumber: mNum++,
          stage: "KNOCKOUT",
          bestOf,
          pointsPerGame,
          status: "UPCOMING",
        },
      });
      await prisma.bracket.create({
        data: {
          tournamentId,
          categoryId,
          roundOrder: r + 1,
          position: pos + 1,
          matchId: m.id,
          label: roundName,
        },
      });
      ids.push(m.id);
    }
    roundMatchIds.push(ids);
  }

  // Link progression
  for (let r = 0; r < roundMatchIds.length - 1; r++) {
    for (let i = 0; i < roundMatchIds[r].length; i++) {
      const nextId = roundMatchIds[r + 1][Math.floor(i / 2)];
      await prisma.match.update({
        where: { id: roundMatchIds[r][i] },
        data: { nextMatchId: nextId, nextMatchSlot: i % 2 === 0 ? 1 : 2 },
      });
    }
  }

  // Populate Round 1 with seeded players + Byes
  const firstRoundIds = roundMatchIds[0];
  for (let i = 0; i < firstRoundIds.length; i++) {
    const p1 = players[i * 2]?.playerId ?? null;
    const p2 = players[i * 2 + 1]?.playerId ?? null;
    const isBye = Boolean(p1 && !p2);
    const { tableId, scheduledAt } = isBye ? { tableId: null, scheduledAt: new Date() } : pickSlotAndTable(p1, p2);

    const updated = await prisma.match.update({
      where: { id: firstRoundIds[i] },
      data: {
        player1Id: p1,
        player2Id: p2,
        tableId,
        scheduledAt,
        isBye,
        status: isBye ? "COMPLETED" : "UPCOMING",
        winnerId: isBye ? p1 : null,
      },
    });

    // Advance bye winner to round 2
    if (isBye && p1 && updated.nextMatchId) {
      await prisma.match.update({
        where: { id: updated.nextMatchId },
        data: updated.nextMatchSlot === 1 ? { player1Id: p1 } : { player2Id: p1 },
      });
    }
  }
}
