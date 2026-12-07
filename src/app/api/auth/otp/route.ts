import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { action, phone, otp } = await req.json();
    if (!phone) return NextResponse.json({ error: "Phone number is required" }, { status: 400 });

    if (action === "SEND") {
      // Demo OTP: 123456 (in production, dispatch via WhatsApp/SMS gateway)
      return NextResponse.json({
        sent: true,
        demoHint: "Use OTP 123456 for instant verification",
      });
    }

    if (action === "VERIFY") {
      if (otp !== "123456") {
        return NextResponse.json({ error: "Invalid OTP. Use 123456 for demo." }, { status: 401 });
      }
      const user = await prisma.user.findUnique({
        where: { phone },
        include: { player: true },
      });
      return NextResponse.json({
        verified: true,
        user: user
          ? { id: user.id, name: user.name, role: user.role, playerId: user.player?.id ?? null }
          : { id: null, name: "New Player", role: "PLAYER", playerId: null },
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/auth/otp error:", error);
    return NextResponse.json({ error: "OTP verification failed" }, { status: 500 });
  }
}
