"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, MapPin, Shield, TrendingUp } from "lucide-react";
import { CertificateCard } from "@/components/CertificateCard";
import { MatchCard } from "@/components/MatchCard";

export default function PlayerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [player, setPlayer] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/players/${id}`)
      .then((r) => r.json())
      .then((d) => setPlayer(d.player));
  }, [id]);

  if (!player) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="glass-card h-64 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const badges: string[] = JSON.parse(player.badgesJson || "[]");
  const allMatches = [...(player.matchesAsP1 || []), ...(player.matchesAsP2 || [])];
  const wins = player.rating?.wins ?? 0;
  const matches = player.rating?.matches ?? 0;
  const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-2xl font-black text-white">
              {player.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-black">{player.fullName}</h1>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-orange-400" />
                  {player.city}, {player.state}
                </span>
                <span>•</span>
                <span>{player.affiliation || "Independent"}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-300">
                  {player.playingLevel}
                </span>
                {badges.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-bold text-orange-300"
                  >
                    <Shield className="h-2.5 w-2.5" /> {b}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <span className="block text-[10px] uppercase text-slate-400">ELO</span>
              <span className="font-mono text-xl font-black text-blue-400 flex items-center justify-center gap-1">
                <TrendingUp className="h-4 w-4" />
                {player.rating?.elo ?? 1200}
              </span>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <span className="block text-[10px] uppercase text-slate-400">Win Rate</span>
              <span className="font-mono text-xl font-black text-emerald-400">{winRate}%</span>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <span className="block text-[10px] uppercase text-slate-400">Matches</span>
              <span className="font-mono text-xl font-black">{matches}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Certificates */}
      {player.certificates?.length > 0 && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black">
            <Award className="h-5 w-5 text-orange-400" />
            Certificates & Awards
          </h2>
          <div className="grid gap-4">
            {player.certificates.map((cert: any) => (
              <CertificateCard
                key={cert.id}
                playerName={player.fullName}
                tournamentName={cert.tournament.name}
                categoryName={cert.category.name}
                awardTitle={cert.awardTitle}
                verifyCode={cert.verifyCode}
                issuedAt={cert.issuedAt}
              />
            ))}
          </div>
        </div>
      )}

      {/* Match History */}
      <div>
        <h2 className="mb-3 text-lg font-black">Recent Match History</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {allMatches.slice(0, 6).map((m: any) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </div>
    </div>
  );
}
