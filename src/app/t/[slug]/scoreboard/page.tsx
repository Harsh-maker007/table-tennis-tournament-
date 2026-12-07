"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Radio, ArrowLeft } from "lucide-react";
import { MatchItem } from "@/components/MatchCard";

export default function LiveScoreboardPage() {
  const { slug } = useParams<{ slug: string }>();
  const [name, setName] = useState("Live Venue Scoreboard");
  const [liveMatches, setLiveMatches] = useState<MatchItem[]>([]);
  const [upNext, setUpNext] = useState<MatchItem[]>([]);

  const load = useCallback(() => {
    fetch(`/api/tournaments/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.tournament) {
          setName(d.tournament.name);
          const all: MatchItem[] = d.tournament.matches || [];
          setLiveMatches(all.filter((m) => m.status === "LIVE"));
          setUpNext(all.filter((m) => m.status === "UPCOMING" && m.player1 && m.player2).slice(0, 4));
        }
      })
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    load();
    const es = new EventSource("/api/realtime");
    es.addEventListener("match:updated", load);
    es.addEventListener("match:completed", load);
    return () => es.close();
  }, [load]);

  return (
    <div className="min-h-screen bg-[#05070C] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href={`/t/${slug}`}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                Live Arena Scoreboard
              </p>
              <h1 className="text-xl sm:text-3xl font-black">{name}</h1>
            </div>
          </div>

          <div className="text-right text-xs text-slate-400">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-400">
              Auto-Sync Active
            </span>
          </div>
        </div>

        {liveMatches.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <p className="text-xl font-bold text-slate-300">No matches currently live on court</p>
            <p className="mt-2 text-sm text-slate-500">Next scheduled matches will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {liveMatches.map((m) => {
              const curGame = m.games?.find((g) => !g.isComplete) ?? m.games?.[m.games.length - 1];
              return (
                <div
                  key={m.id}
                  className="glass-card rounded-3xl border-emerald-500/40 p-6 sm:p-8 ring-1 ring-emerald-500/20"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-xl bg-blue-600/20 px-3 py-1 text-xs font-bold text-blue-300">
                      {m.table?.label ?? "Center Court"}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      {m.category?.name} • {m.roundName} • Game {m.currentGame}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { p: m.player1, games: m.p1GamesWon, pts: curGame?.p1Points ?? 0, slot: 1 },
                      { p: m.player2, games: m.p2GamesWon, pts: curGame?.p2Points ?? 0, slot: 2 },
                    ].map((row) => (
                      <div
                        key={row.slot}
                        className="flex items-center justify-between rounded-2xl bg-white/[0.04] px-5 py-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xl sm:text-2xl font-black">
                              {row.p?.fullName ?? "TBD"}
                            </span>
                            {m.servingPlayer === row.slot && (
                              <span className="h-3 w-3 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]" />
                            )}
                          </div>
                          <p className="text-xs text-slate-400">{row.p?.affiliation || "Independent"}</p>
                        </div>

                        <div className="flex items-center gap-5 score-digits">
                          <div className="text-center">
                            <span className="block text-[10px] uppercase text-slate-400">Sets</span>
                            <span className="font-mono text-2xl font-bold text-slate-200">{row.games}</span>
                          </div>
                          <div className="rounded-2xl bg-emerald-500/20 px-5 py-2 font-mono text-4xl sm:text-5xl font-black text-emerald-300">
                            {row.pts}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {upNext.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">
              On Deck / Up Next
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {upNext.map((m) => (
                <div key={m.id} className="glass-card rounded-2xl p-4 text-xs">
                  <div className="flex justify-between text-orange-400 font-semibold mb-1.5">
                    <span>{m.table?.label ?? "Table TBD"}</span>
                    <span>{m.roundName}</span>
                  </div>
                  <p className="font-bold text-white truncate">{m.player1?.fullName}</p>
                  <p className="text-slate-500 text-[10px]">vs</p>
                  <p className="font-bold text-white truncate">{m.player2?.fullName}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
