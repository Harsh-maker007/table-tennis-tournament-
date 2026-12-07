import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AppRole, getSessionUser, SESSION_COOKIE, SessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, name, role = "PLAYER", otp = "123456" } = body as {
      phone: string;
      name?: string;
      role: AppRole;
      otp?: string;
    };

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }
    if (otp !== "123456") {
      return NextResponse.json({ error: "Invalid OTP. Use 123456 for demo." }, { status: 401 });
    }
    if (!["SUPER_ADMIN", "ORGANIZER", "PLAYER"].includes(role)) {
      return NextResponse.json({ error: "Role must be SUPER_ADMIN, ORGANIZER, or PLAYER" }, { status: 400 });
    }

    let user = await prisma.user.findUnique({
      where: { phone },
      include: { player: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          name: name || (role === "ORGANIZER" ? "Tournament Organizer" : role === "SUPER_ADMIN" ? "Platform Admin" : "Player"),
          role,
          isVerified: true,
        },
        include: { player: true },
      });
    } else if (user.role !== role) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role, ...(name ? { name } : {}) },
        include: { player: true },
      });
    }

    const session: SessionUser = {
      userId: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role as AppRole,
      playerId: user.player?.id ?? null,
    };

    const res = NextResponse.json({ user: session });
    res.cookies.set(SESSION_COOKIE, JSON.stringify(session), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("POST /api/auth/session error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
