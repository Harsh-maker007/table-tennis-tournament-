"use client";

import Link from "next/link";

interface StandingRow {
  id: string;
  groupName?: string | null;
  rank: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  gamesWon: number;
  gamesLost: number;
  pointsScored: number;
  pointsConceded: number;
  tournamentPts: number;
  qualified: boolean;
  player: {
    id: string;
    fullName: string;
    affiliation?: string | null;
    rating?: { elo: number } | null;
  };
}

export function StandingsTable({ standings }: { standings: StandingRow[] }) {
  if (!standings || standings.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center text-slate-400">
        No group standings available for this category yet.
      </div>
    );
  }

  const groups = new Map<string, StandingRow[]>();
  for (const row of standings) {
    const g = row.groupName || "Overall";
    const list = groups.get(g) ?? [];
    list.push(row);
    groups.set(g, list);
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {Array.from(groups.entries()).map(([groupName, rows]) => (
        <div key={groupName} className="glass-card rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
            <h3 className="font-bold text-sm text-white">{groupName}</h3>
            <span className="text-[11px] font-medium text-emerald-400">Top 2 Qualify</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pl-4 pr-2">#</th>
                  <th className="py-2.5 px-2">Player</th>
                  <th className="py-2.5 px-2 text-center">MP</th>
                  <th className="py-2.5 px-2 text-center">W</th>
                  <th className="py-2.5 px-2 text-center">L</th>
                  <th className="py-2.5 px-2 text-center">GD</th>
                  <th className="py-2.5 pr-4 pl-2 text-right">PTS</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const gd = r.gamesWon - r.gamesLost;
                  return (
                    <tr
                      key={r.id}
                      className={`border-b border-white/5 last:border-0 ${
                        r.qualified ? "bg-emerald-500/[0.05]" : ""
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-2 font-mono font-bold">
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                            r.qualified
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          {r.rank}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <Link
                          href={`/players/${r.player.id}`}
                          className="font-semibold hover:text-blue-400 transition block"
                        >
                          {r.player.fullName}
                        </Link>
                        <span className="text-[10px] text-slate-400">
                          {r.player.affiliation || "Independent"}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono">{r.matchesPlayed}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-emerald-400">{r.wins}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-rose-400">{r.losses}</td>
                      <td className="py-2.5 px-2 text-center font-mono">
                        {gd > 0 ? `+${gd}` : gd}
                      </td>
                      <td className="py-2.5 pr-4 pl-2 text-right font-mono font-black text-blue-400">
                        {r.tournamentPts}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
