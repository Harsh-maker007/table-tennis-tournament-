import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizer } from "@/lib/auth";

export async function GET() {
  try {
    const tournaments = await prisma.tournament.findMany({
      orderBy: { startDate: "asc" },
      include: {
        organization: true,
        categories: {
          include: {
            _count: { select: { registrations: true, matches: true } },
          },
        },
        _count: { select: { registrations: true, matches: true, tables: true } },
      },
    });
    return NextResponse.json({ tournaments });
  } catch (error) {
    console.error("GET /api/tournaments error:", error);
    return NextResponse.json({ error: "Failed to load tournaments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireOrganizer();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const {
      name,
      organizationName,
      venueName,
      venueAddress,
      venueMapLink,
      city,
      state,
      startDate,
      endDate,
      regCloseDate,
      prizePool,
      paymentQrUrl,
      paymentUpiId,
      contactName,
      contactPhone,
      contactEmail,
      description,
      rules,
      tableCount = 4,
      categories = [],
    } = body;

    if (!name || !venueName || !contactName || !contactPhone) {
      return NextResponse.json({ error: "Missing required tournament fields" }, { status: 400 });
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${slugBase}-${Math.floor(100 + Math.random() * 900)}`;

    // Ensure organizer user & org exist (fallback to seeded organizer in demo)
    let organizer = await prisma.user.findFirst({ where: { role: "ORGANIZER" } });
    if (!organizer) {
      organizer = await prisma.user.create({
        data: {
          name: contactName,
          phone: contactPhone,
          email: contactEmail || `${slug}@ttmanager.in`,
          role: "ORGANIZER",
          isVerified: true,
        },
      });
    }

    let org = await prisma.organization.findFirst({ where: { ownerId: organizer.id } });
    if (!org || (organizationName && org.name !== organizationName)) {
      org = await prisma.organization.create({
        data: {
          name: organizationName || `${contactName} Sports`,
          slug: `${slugBase}-org-${Date.now()}`,
          type: "CLUB",
          city: city || "Bengaluru",
          state: state || "Karnataka",
          contactName,
          contactPhone,
          contactEmail,
          ownerId: organizer.id,
        },
      });
    }

    const tournament = await prisma.tournament.create({
      data: {
        slug,
        name,
        description: description || "Official Table Tennis Championship",
        rules: rules || "ITTF 11-point scoring system. Best of 5 in Knockout.",
        organizationId: org.id,
        createdById: organizer.id,
        venueName,
        venueAddress: venueAddress || venueName,
        venueMapLink,
        city: city || "Bengaluru",
        state: state || "Karnataka",
        startDate: new Date(startDate || Date.now() + 86400000),
        endDate: new Date(endDate || Date.now() + 2 * 86400000),
        regOpenDate: new Date(),
        regCloseDate: new Date(regCloseDate || Date.now() + 86400000),
        feeType: "CATEGORY_BASED",
        paymentQrUrl: paymentQrUrl || null,
        paymentUpiId: paymentUpiId || null,
        prizePool: prizePool || "Trophies & Certificates",
        contactName,
        contactPhone,
        contactEmail: contactEmail || "organizer@ttmanager.in",
        status: "PUBLISHED",
      },
    });

    const venue = await prisma.venue.create({
      data: {
        tournamentId: tournament.id,
        name: venueName,
        address: venueAddress || venueName,
        tableCount: Number(tableCount),
      },
    });

    for (let i = 1; i <= Number(tableCount); i++) {
      await prisma.table.create({
        data: {
          tournamentId: tournament.id,
          venueId: venue.id,
          tableNumber: i,
          label: i === 1 ? "Table 1 • Center Court" : `Table ${i}`,
        },
      });
    }

    const catsToCreate =
      categories.length > 0
        ? categories
        : [{ name: "Men's Singles", code: "MS", format: "GROUP_KNOCKOUT", bestOf: 5, entryFeeInr: 500, maxParticipants: 32 }];

    for (const c of catsToCreate) {
      await prisma.category.create({
        data: {
          tournamentId: tournament.id,
          name: c.name,
          code: c.code || "MS",
          format: c.format || "GROUP_KNOCKOUT",
          bestOf: Number(c.bestOf || 5),
          pointsPerGame: Number(c.pointsPerGame || 11),
          entryFeeInr: Number(c.entryFeeInr ?? 500),
          maxParticipants: Number(c.maxParticipants || 32),
        },
      });
    }

    return NextResponse.json({ tournament }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tournaments error:", error);
    return NextResponse.json({ error: "Failed to create tournament" }, { status: 500 });
  }
}
