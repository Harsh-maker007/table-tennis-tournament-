import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export type AppRole = "SUPER_ADMIN" | "ORGANIZER" | "PLAYER";

export interface SessionUser {
  userId: string;
  name: string;
  phone: string;
  role: AppRole;
  playerId: string | null;
}

export const SESSION_COOKIE = "tt_session";

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE)?.value;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    if (!parsed.userId || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Strictly allows ONLY the ORGANIZER role to edit scores, matches, draws, or tournament settings.
 */
export async function requireOrganizer(): Promise<
  { ok: true; user: SessionUser } | { ok: false; response: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required. Please sign in as an Organizer." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "ORGANIZER") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: Only an Organizer can edit scores, matches, or tournament settings." },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user };
}
