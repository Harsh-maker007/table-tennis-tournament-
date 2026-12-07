"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Minus,
  Plus,
  Play,
  Flag,
  Wifi,
  WifiOff,
  CheckCircle2,
  History,
  Lock,
} from "lucide-react";

export default function LiveScoringScreen() {
  const { id } = useParams<{ id: string }>();
  const [match, setMatch] = useState<any>(null);
  const [online, setOnline] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<{ player: 1 | 2; delta: 1 | -1 }[]>([]);
  const [busy, setBusy] = useState(false);
  const [isOrganizer, setIsOrganizer] = useState<boolean>(false);
  const [authError, setAuthError] = useState("");

  const load = useCallback(() => {
    fetch(`/api/matches/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.match) setMatch(d.match);
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    load();
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setIsOrganizer(d.user?.role === "ORGANIZER"))
      .catch(() => setIsOrganizer(false));
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [load]);

  // Flush offline queue when connection returns
  useEffect(() => {
    if (online && offlineQueue.length > 0) {
      const flush = async () => {
        for (const item of offlineQueue) {
          await fetch(`/api/matches/${id}/score`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "POINT", ...item }),
          });
        }
        setOfflineQueue([]);
        load();
      };
      flush();
    }
  }, [online, offlineQueue, id, load]);

  const sendPoint = async (player: 1 | 2, delta: 1 | -1) => {
    if (!online) {
      setOfflineQueue((q) => [...q, { player, delta }]);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/matches/${id}/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "POINT", player, delta }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAuthError(d.error || "Only an Organizer can edit scores.");
      } else if (d.match) {
        setMatch(d.match);
      }
    } finally {
      setBusy(false);
    }
  };

  const startMatch = async () => {
    const res = await fetch(`/api/matches/${id}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "START" }),
    });
    const d = await res.json();
    if (d.match) setMatch(d.match);
  };

  const declareWalkover = async (winnerSlot: 1 | 2) => {
    const res = await fetch(`/api/matches/${id}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "WALKOVER",
        winnerSlot,
        reason: "Walkover declared by referee",
      }),
    });
    const d = await res.json();
    if (d.match) setMatch(d.match);
  };

  if (!match) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="glass-card h-80 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const curGame =
    match.games?.find((g: any) => !g.isComplete) ?? match.games?.[match.games.length - 1];
  const p1Pts = curGame?.p1Points ?? 0;
  const p2Pts = curGame?.p2Points ?? 0;
  const isCompleted = match.status === "COMPLETED" || match.status === "WALKOVER";
  const canEdit = isOrganizer && !isCompleted;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      {!isOrganizer && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-orange-300 font-semibold">
            <Lock className="h-4 w-4 shrink-0" />
            View-Only Mode: Only an Organizer can edit scores or match results.
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-orange-500 px-3 py-1.5 font-bold text-white hover:bg-orange-400"
          >
            Sign In as Organizer
          </Link>
        </div>
      )}

      {authError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-300">
          {authError}
        </div>
      )}
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/scorekeeper"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> All Matches
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              online
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-orange-500/20 text-orange-300"
            }`}
          >
            {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {online ? "Live Sync" : `Offline (${offlineQueue.length} queued)`}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
            {match.table?.label ?? "Center Court"}
          </span>
        </div>
      </div>

      {/* Match Header */}
      <div className="glass-card rounded-3xl p-5 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
          {match.tournament?.name} • {match.category?.name} • {match.roundName}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Best of {match.bestOf} Games • {match.pointsPerGame} Points (Win by 2)
        </p>

        {match.status === "UPCOMING" && isOrganizer && (
          <button
            onClick={startMatch}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-500 transition"
          >
            <Play className="h-4 w-4" /> Start Match Now
          </button>
        )}

        {isCompleted && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Winner: {match.winner?.fullName} ({match.p1GamesWon} – {match.p2GamesWon})
          </div>
        )}
      </div>

      {/* Oversized Touch Scoring Pads */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            slot: 1 as const,
            player: match.player1,
            games: match.p1GamesWon,
            pts: p1Pts,
            accent: "blue",
          },
          {
            slot: 2 as const,
            player: match.player2,
            games: match.p2GamesWon,
            pts: p2Pts,
            accent: "orange",
          },
        ].map((side) => {
          const isServing = !isCompleted && match.servingPlayer === side.slot;
          return (
            <div
              key={side.slot}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                isServing ? "ring-2 ring-orange-400/60" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Player {side.slot}
                  </span>
                  {isServing && (
                    <span className="rounded-full bg-orange-500/20 px-2.5 py-0.5 text-[10px] font-bold text-orange-300">
                      ● SERVING
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-xl font-black truncate">
                  {side.player?.fullName ?? "TBD"}
                </h2>
                <p className="text-xs text-slate-400">{side.player?.affiliation || "Independent"}</p>
              </div>

              <div className="my-6 flex items-center justify-between rounded-2xl bg-black/40 px-5 py-4 score-digits">
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">Games Won</span>
                  <span className="font-mono text-3xl font-black text-white">{side.games}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] uppercase text-emerald-400">
                    Game {match.currentGame}
                  </span>
                  <span className="font-mono text-6xl font-black text-emerald-300">{side.pts}</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                <button
                  disabled={!canEdit || busy}
                  onClick={() => sendPoint(side.slot, -1)}
                  className="col-span-1 flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 py-5 text-slate-300 hover:bg-white/10 active:scale-95 disabled:opacity-40 transition"
                >
                  <Minus className="h-6 w-6" />
                </button>
                <button
                  disabled={!canEdit || busy}
                  onClick={() => sendPoint(side.slot, 1)}
                  className="col-span-3 flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-5 text-xl font-black text-white shadow-xl shadow-blue-600/25 hover:bg-blue-500 active:scale-95 disabled:opacity-40 transition"
                >
                  <Plus className="h-6 w-6" /> POINT
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Game-by-Game History & Referee Actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Game Scores
          </h3>
          <div className="flex flex-wrap gap-2">
            {match.games?.map((g: any) => (
              <div
                key={g.id}
                className={`rounded-xl px-3 py-2 font-mono text-xs font-bold ${
                  g.isComplete ? "bg-white/10 text-white" : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                G{g.gameNumber}: {g.p1Points}–{g.p2Points}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Flag className="h-3.5 w-3.5 text-orange-400" />
            Referee / Walkover Actions
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={!canEdit}
              onClick={() => declareWalkover(1)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-40"
            >
              Walkover → {match.player1?.fullName?.split(" ")[0]}
            </button>
            <button
              disabled={!canEdit}
              onClick={() => declareWalkover(2)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-40"
            >
              Walkover → {match.player2?.fullName?.split(" ")[0]}
            </button>
          </div>
        </div>
      </div>

      {/* Audit Trail */}
      {match.auditLogs?.length > 0 && (
        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <History className="h-3.5 w-3.5" /> Audit Trail
          </h3>
          <ul className="space-y-1 text-xs text-slate-400">
            {match.auditLogs.map((log: any) => (
              <li key={log.id}>
                <span className="font-mono text-[10px] text-slate-500">
                  {new Date(log.createdAt).toLocaleTimeString("en-IN")}
                </span>{" "}
                — {log.details}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
