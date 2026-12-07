import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishRealtime } from "@/lib/realtime";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const {
      fullName,
      phone,
      email,
      gender = "MALE",
      city = "Bengaluru",
      state = "Karnataka",
      affiliation,
      department,
      playingLevel = "INTERMEDIATE",
      categoryId,
      partnerInvite,
      upiId,
      transactionId,
      waiverAccepted = true,
    } = body;

    if (!fullName || !phone || !categoryId || !waiverAccepted) {
      return NextResponse.json(
        { error: "Name, phone, category selection, and waiver acceptance are required." },
        { status: 400 }
      );
    }

    const tournament = await prisma.tournament.findUnique({ where: { slug } });
    if (!tournament) {
      return NextResponse.json({ error: "Tournament not found" }, { status: 404 });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { _count: { select: { registrations: true } } },
    });
    if (!category || category.tournamentId !== tournament.id) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    // Upsert user & player by phone
    let user = await prisma.user.findUnique({
      where: { phone },
      include: { player: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: fullName,
          phone,
          email: email || undefined,
          role: "PLAYER",
          isVerified: true,
        },
        include: { player: true },
      });
    }

    let player = user.player;
    if (!player) {
      player = await prisma.player.create({
        data: {
          userId: user.id,
          fullName,
          gender,
          city,
          state,
          affiliation: affiliation || "Independent",
          department: department || undefined,
          playingLevel,
        },
      });
      await prisma.rating.create({
        data: { playerId: player.id, elo: 1200, peakElo: 1200 },
      });
    }

    // Business rule: Player cannot register twice for the same category
    const existing = await prisma.registration.findUnique({
      where: { categoryId_playerId: { categoryId, playerId: player.id } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "This phone number is already registered in the selected category." },
        { status: 409 }
      );
    }

    const isFull = category._count.registrations >= category.maxParticipants;
    if (isFull && !category.waitlistEnabled) {
      return NextResponse.json({ error: "Category is full" }, { status: 400 });
    }

    const regStatus = isFull ? "WAITLISTED" : "CONFIRMED";
    const fee = category.entryFeeInr;

    const registration = await prisma.registration.create({
      data: {
        tournamentId: tournament.id,
        categoryId,
        playerId: player.id,
        partnerInvite: partnerInvite || null,
        status: regStatus,
        waiverAccepted: true,
        paymentStatus: fee === 0 ? "FREE" : "PAID",
      },
    });

    let payment = null;
    if (fee > 0) {
      if (!transactionId || !String(transactionId).trim()) {
        return NextResponse.json(
          { error: "Please scan the payment QR and enter your UPI Transaction ID / UTR." },
          { status: 400 }
        );
      }
      payment = await prisma.payment.create({
        data: {
          tournamentId: tournament.id,
          registrationId: registration.id,
          amountInr: fee,
          method: "UPI",
          providerRef: `pay_UPI_${Date.now()}`,
          transactionId: String(transactionId).trim(),
          upiId: upiId || tournament.paymentUpiId || "qr-payment",
          status: "SUCCESS",
          receiptNo: `TT-${Date.now().toString().slice(-6)}`,
        },
      });
    }

    // Create In-App + WhatsApp notification log
    await prisma.notification.create({
      data: {
        userId: user.id,
        channel: "WHATSAPP",
        title: `Confirmed: ${tournament.name}`,
        message: `Hi ${fullName}, your registration for ${category.name} is ${regStatus}. Receipt: ${payment?.receiptNo ?? "FREE"}.`,
      },
    });

    publishRealtime("registration:created", {
      tournamentSlug: slug,
      categoryId,
      playerName: fullName,
      status: regStatus,
    });

    return NextResponse.json(
      {
        registration,
        payment,
        player,
        message:
          regStatus === "WAITLISTED"
            ? "Added to waitlist! You will be notified if a spot opens."
            : "Registration confirmed! WhatsApp & email receipt sent.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/tournaments/[slug]/register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
