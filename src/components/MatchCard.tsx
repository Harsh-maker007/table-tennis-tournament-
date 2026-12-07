"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, MapPin, Radio, ArrowUpRight } from "lucide-react";

export interface MatchItem {
  id: string;
  matchNumber: number;
  roundName: string;
  status: string;
  p1GamesWon: number;
  p2GamesWon: number;
  currentGame: number;
  servingPlayer: number;
  scheduledAt?: string | null;
  category?: { name: string; code: string } | null;
  table?: { tableNumber: number; label: string } | null;
  player1?: { id: string; fullName: string; affiliation?: string | null; rating?: { elo: number } | null } | null;
  player2?: { id: string; fullName: string; affiliation?: string | null; rating?: { elo: number } | null } | null;
  winnerId?: string | null;
  games?: { gameNumber: number; p1Points: number; p2Points: number; isComplete: boolean }[];
}

export function MatchCard({
  match,
  showScoreLink = false,
}: {
  match: MatchItem;
  showScoreLink?: boolean;
}) {
  const isLive = match.status === "LIVE";
  const isDone = match.status === "COMPLETED" || match.status === "WALKOVER";
  const currentGameObj = match.games?.find((g) => !g.isComplete) ?? match.games?.[match.games.length - 1];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card rounded-2xl p-4 transition ${
        isLive ? "border-emerald-500/40 ring-1 ring-emerald-500/20" : "hover:border-white/20"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-white/10 px-2 py-0.5 font-semibold text-slate-200">
            #{match.matchNumber} • {match.roundName}
          </span>
          {match.category && (
            <span className="text-slate-400">{match.category.name}</span>
          )}
        </div>

        {isLive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-400">
            <Radio className="h-3 w-3 animate-pulse" />
            LIVE • G{match.currentGame}
          </span>
        ) : isDone ? (
          <span className="rounded-full bg-slate-700/60 px-2.5 py-0.5 font-medium text-slate-300">
            {match.status}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-orange-400 font-medium">
            <Clock className="h-3 w-3" />
            {match.scheduledAt
              ? new Date(match.scheduledAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "TBD"}
          </span>
        )}
      </div>

      {/* Players & Score */}
      <div className="space-y-2.5">
        {[
          { p: match.player1, games: match.p1GamesWon, pts: currentGameObj?.p1Points ?? 0, slot: 1 },
          { p: match.player2, games: match.p2GamesWon, pts: currentGameObj?.p2Points ?? 0, slot: 2 },
        ].map((row) => {
          const isWinner = isDone && match.winnerId && match.winnerId === row.p?.id;
          const isServing = isLive && match.servingPlayer === row.slot;
          return (
            <div
              key={row.slot}
              className={`flex items-center justify-between rounded-xl px-3 py-2 ${
                isWinner ? "bg-emerald-500/10 border border-emerald-500/25" : "bg-white/[0.03]"
              }`}
            >
              <div className="min-w-0 flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600/40 to-slate-800 text-xs font-bold text-blue-200">
                  {row.p?.fullName ? row.p.fullName.slice(0, 2).toUpperCase() : "TB"}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {row.p ? (
                      <Link
                        href={`/players/${row.p.id}`}
                        className="truncate text-sm font-semibold hover:text-blue-400 transition"
                      >
                        {row.p.fullName}
                      </Link>
                    ) : (
                      <span className="text-sm text-slate-500 italic">TBD / Qualifier</span>
                    )}
                    {isServing && (
                      <span
                        title="Serving"
                        className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_8px_#fb923c]"
                      />
                    )}
                  </div>
                  <p className="truncate text-[11px] text-slate-400">
                    {row.p?.affiliation || "Independent"}
                    {row.p?.rating?.elo ? ` • ELO ${row.p.rating.elo}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 score-digits">
                {isLive && (
                  <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-mono text-lg font-black text-emerald-300">
                    {row.pts}
                  </span>
                )}
                <span
                  className={`font-mono text-xl font-black ${
                    isWinner ? "text-emerald-400" : "text-white"
                  }`}
                >
                  {row.games}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Game-by-game summary + Table */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-blue-400" />
          <span>{match.table?.label ?? "Table TBD"}</span>
        </div>

        <div className="flex items-center gap-2">
          {match.games && match.games.length > 0 && (
            <div className="flex items-center gap-1 font-mono text-[11px]">
              {match.games.map((g) => (
                <span key={g.gameNumber} className="rounded bg-white/5 px-1.5 py-0.5 text-slate-300">
                  {g.p1Points}-{g.p2Points}
                </span>
              ))}
            </div>
          )}

          {showScoreLink && (
            <Link
              href={`/matches/${match.id}/score`}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1 font-semibold text-blue-400 hover:bg-blue-600/30 transition"
            >
              Score <ArrowUpRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
