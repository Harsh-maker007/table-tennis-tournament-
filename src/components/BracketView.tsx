"use client";

import { Trophy } from "lucide-react";

interface BracketNode {
  id: string;
  roundOrder: number;
  position: number;
  label?: string | null;
  match?: {
    id: string;
    matchNumber: number;
    status: string;
    p1GamesWon: number;
    p2GamesWon: number;
    winnerId?: string | null;
    player1?: { id: string; fullName: string; affiliation?: string | null } | null;
    player2?: { id: string; fullName: string; affiliation?: string | null } | null;
    table?: { tableNumber: number } | null;
  } | null;
}

export function BracketView({ brackets }: { brackets: BracketNode[] }) {
  if (!brackets || brackets.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center text-slate-400">
        Knockout bracket will appear once the draw is generated.
      </div>
    );
  }

  const roundsMap = new Map<number, BracketNode[]>();
  for (const b of brackets) {
    const list = roundsMap.get(b.roundOrder) ?? [];
    list.push(b);
    roundsMap.set(b.roundOrder, list);
  }

  const sortedRounds = Array.from(roundsMap.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex min-w-[780px] gap-6">
        {sortedRounds.map(([roundOrder, nodes]) => {
          const roundLabel = nodes[0]?.label || `Round ${roundOrder}`;
          const isFinal = roundLabel === "Final";
          return (
            <div key={roundOrder} className="flex-1 min-w-[220px] flex flex-col">
              <div className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  {roundLabel}
                </span>
                {isFinal && <Trophy className="h-4 w-4 text-orange-400" />}
              </div>

              <div className="flex flex-1 flex-col justify-around gap-4">
                {nodes.map((node) => {
                  const m = node.match;
                  const isLive = m?.status === "LIVE";
                  return (
                    <div
                      key={node.id}
                      className={`glass-card rounded-xl p-3 text-xs transition ${
                        isLive ? "border-emerald-500/50 ring-1 ring-emerald-500/20" : ""
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Match #{m?.matchNumber ?? "-"}</span>
                        <span className={isLive ? "text-emerald-400 font-bold" : ""}>
                          {isLive ? "● LIVE" : m?.table ? `Table ${m.table.tableNumber}` : m?.status}
                        </span>
                      </div>

                      {[
                        { p: m?.player1, games: m?.p1GamesWon ?? 0 },
                        { p: m?.player2, games: m?.p2GamesWon ?? 0 },
                      ].map((slot, idx) => {
                        const won = m?.winnerId && slot.p?.id === m.winnerId;
                        return (
                          <div
                            key={idx}
                            className={`flex items-center justify-between rounded-lg px-2 py-1.5 ${
                              idx === 0 ? "mb-1" : ""
                            } ${won ? "bg-emerald-500/15 text-emerald-300 font-semibold" : "bg-white/[0.03]"}`}
                          >
                            <span className="truncate pr-2">
                              {slot.p?.fullName || <span className="text-slate-500 italic">TBD</span>}
                            </span>
                            <span className="font-mono font-bold">{slot.games}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
