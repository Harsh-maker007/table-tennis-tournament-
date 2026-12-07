"use client";

import { useEffect, useState } from "react";
import { Activity, Radio } from "lucide-react";
import { MatchCard, MatchItem } from "@/components/MatchCard";

export default function ScorekeeperPortalPage() {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [filter, setFilter] = useState<"LIVE" | "UPCOMING" | "ALL">("LIVE");

  useEffect(() => {
    fetch("/api/matches")
      .then((r) => r.json())
      .then((d) => setMatches(d.matches || []));
  }, []);

  const visible = matches.filter((m) => {
    if (filter === "ALL") return true;
    return m.status === filter;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
            <Activity className="h-7 w-7 text-emerald-400" />
            Referee & Scorekeeper Console
          </h1>
          <p className="text-sm text-slate-400">
            Select a match to open the touch-friendly live scoring pad.
          </p>
        </div>

        <div className="flex gap-2">
          {(["LIVE", "UPCOMING", "ALL"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
                filter === f ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"
              }`}
            >
              {f === "LIVE" && <Radio className="h-3.5 w-3.5 text-emerald-400" />}
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((m) => (
          <MatchCard key={m.id} match={m} showScoreLink />
        ))}
      </div>
    </div>
  );
}
