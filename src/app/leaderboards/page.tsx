"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, Medal, Search, TrendingUp } from "lucide-react";

export default function LeaderboardsPage() {
  const [tab, setTab] = useState<"players" | "corporate">("players");
  const [players, setPlayers] = useState<any[]>([]);
  const [corporate, setCorporate] = useState<any[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/leaderboards")
      .then((r) => r.json())
      .then((d) => {
        setPlayers(d.playerLeaderboard || []);
        setCorporate(d.corporateLeaderboard || []);
      });
  }, []);

  const filteredPlayers = players.filter(
    (p) =>
      p.fullName.toLowerCase().includes(query.toLowerCase()) ||
      p.affiliation.toLowerCase().includes(query.toLowerCase()) ||
      p.city.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2.5">
            <Medal className="h-7 w-7 text-orange-400" />
            Season & Corporate Leaderboards
          </h1>
          <p className="text-sm text-slate-400">
            Live ELO ratings, win rates, and company-wide standings across tournaments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab("players")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "players" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"
            }`}
          >
            Player ELO Rankings
          </button>
          <button
            onClick={() => setTab("corporate")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "corporate" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"
            }`}
          >
            Corporate & Club Standings
          </button>
        </div>
      </div>

      {tab === "players" ? (
        <>
          <div className="mb-4 relative max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search player, company, or city..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03] text-slate-400">
                    <th className="py-3 pl-4 pr-2">Rank</th>
                    <th className="py-3 px-3">Player</th>
                    <th className="py-3 px-3">Company / Club</th>
                    <th className="py-3 px-3 text-center">Matches</th>
                    <th className="py-3 px-3 text-center">W - L</th>
                    <th className="py-3 px-3 text-center">Win %</th>
                    <th className="py-3 pr-4 pl-3 text-right">ELO Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlayers.map((p, idx) => (
                    <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="py-3 pl-4 pr-2 font-mono font-bold">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                            idx === 0
                              ? "bg-orange-500/20 text-orange-400"
                              : idx < 3
                              ? "bg-blue-500/20 text-blue-400"
                              : "text-slate-400"
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Link href={`/players/${p.id}`} className="font-bold hover:text-blue-400">
                          {p.fullName}
                        </Link>
                        <p className="text-[10px] text-slate-400">{p.city}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {p.affiliation}
                        <span className="block text-[10px] text-slate-500">{p.department}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono">{p.matchesPlayed}</td>
                      <td className="py-3 px-3 text-center font-mono">
                        <span className="text-emerald-400">{p.wins}</span> -{" "}
                        <span className="text-rose-400">{p.losses}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono">{p.winRate}%</td>
                      <td className="py-3 pr-4 pl-3 text-right">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-blue-500/15 px-2.5 py-1 font-mono font-black text-blue-400">
                          <TrendingUp className="h-3 w-3" />
                          {p.elo}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {corporate.map((c, idx) => (
            <div key={c.name} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 font-black">
                    #{idx + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {c.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">{c.players} Active Players</p>
                  </div>
                </div>
                <span className="font-mono text-lg font-black text-emerald-400">
                  {c.tournamentPts} pts
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-xs">
                <div>
                  <span className="block text-[10px] text-slate-400">Wins</span>
                  <span className="font-mono font-bold">{c.wins}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">Win Rate</span>
                  <span className="font-mono font-bold">{c.winRate}%</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">Avg ELO</span>
                  <span className="font-mono font-bold text-blue-400">{c.avgElo}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
