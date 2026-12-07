"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarChart3,
  PlusCircle,
  Shuffle,
  Users,
  Trophy,
  ExternalLink,
  CheckCircle2,
  Lock,
} from "lucide-react";

export default function OrganizerDashboardPage() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [toast, setToast] = useState("");
  const [isOrganizer, setIsOrganizer] = useState<boolean>(false);

  const load = () => {
    fetch("/api/tournaments")
      .then((r) => r.json())
      .then((d) => setTournaments(d.tournaments || []));
  };

  useEffect(() => {
    load();
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setIsOrganizer(d.user?.role === "ORGANIZER"))
      .catch(() => setIsOrganizer(false));
  }, []);

  const generateDraw = async (categoryId: string, catName: string) => {
    const res = await fetch(`/api/categories/${categoryId}/draw`, { method: "POST" });
    const d = await res.json();
    if (res.ok) {
      setToast(`Draw & schedule generated for ${catName} (${d.playersCount} players)!`);
      load();
    } else {
      setToast(d.error || "Failed to generate draw");
    }
    setTimeout(() => setToast(""), 4000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Organizer Command Center</h1>
          <p className="text-sm text-slate-400">
            Manage tournaments, categories, automated draws, and live analytics.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/organizer/analytics"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold hover:bg-white/10 transition"
          >
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            Analytics
          </Link>
          <Link
            href="/organizer/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition"
          >
            <PlusCircle className="h-4 w-4" />
            New Tournament
          </Link>
        </div>
      </div>

      {!isOrganizer && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-orange-300 font-semibold">
            <Lock className="h-4 w-4 shrink-0" />
            Read-Only View: Only an Organizer can create tournaments or regenerate draws.
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-orange-500 px-3 py-1.5 font-bold text-white hover:bg-orange-400"
          >
            Sign In as Organizer
          </Link>
        </div>
      )}

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {tournaments.map((t) => (
          <div key={t.id} className="glass-card rounded-3xl p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                    {t.status}
                  </span>
                  <span className="text-xs text-slate-400">
                    {t.venueName} • {t._count.tables} Tables
                  </span>
                </div>
                <h2 className="mt-1 text-xl font-black">{t.name}</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/t/${t.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold hover:bg-white/10"
                >
                  Public Page <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/t/${t.slug}/scoreboard`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-emerald-400"
                >
                  TV Scoreboard
                </Link>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {t.categories.map((c: any) => (
                <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm">{c.name}</h3>
                      <span className="text-xs font-bold text-orange-300">₹{c.entryFeeInr}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {c.format} • Best of {c.bestOf}
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-blue-400" />
                        {c._count.registrations}/{c.maxParticipants}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="h-3.5 w-3.5 text-emerald-400" />
                        {c._count.matches} Matches
                      </span>
                    </div>
                  </div>

                  <button
                    disabled={!isOrganizer}
                    onClick={() => generateDraw(c.id, c.name)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600/20 border border-blue-500/30 py-2 text-xs font-bold text-blue-300 hover:bg-blue-600/30 disabled:opacity-40 transition"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    {c._count.matches > 0 ? "Regenerate Draw & Schedule" : "Auto-Generate Draw"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
