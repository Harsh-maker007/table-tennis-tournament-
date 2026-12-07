"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  MapPin,
  Calendar,
  Trophy,
  Share2,
  Copy,
  Check,
  Tv,
  UserPlus,
  Megaphone,
  Phone,
} from "lucide-react";
import { MatchCard, MatchItem } from "@/components/MatchCard";
import { StandingsTable } from "@/components/StandingsTable";
import { BracketView } from "@/components/BracketView";

interface TournamentData {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  rules?: string | null;
  venueName: string;
  venueAddress: string;
  venueMapLink?: string | null;
  city: string;
  startDate: string;
  endDate: string;
  regCloseDate: string;
  prizePool?: string | null;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  status: string;
  organization: { name: string };
  announcements: { id: string; title: string; body: string; createdAt: string }[];
  categories: {
    id: string;
    name: string;
    format: string;
    bestOf: number;
    entryFeeInr: number;
    maxParticipants: number;
    _count: { registrations: number };
  }[];
  matches: MatchItem[];
  standings: any[];
  brackets: any[];
}

export default function PublicTournamentPage() {
  const { slug } = useParams<{ slug: string }>();
  const [tournament, setTournament] = useState<TournamentData | null>(null);
  const [tab, setTab] = useState<"live" | "schedule" | "standings" | "bracket" | "info">("live");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");
  const [copied, setCopied] = useState(false);

  const loadData = useCallback(() => {
    fetch(`/api/tournaments/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.tournament) setTournament(d.tournament);
      })
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    loadData();
    const es = new EventSource("/api/realtime");
    es.addEventListener("match:updated", loadData);
    es.addEventListener("match:completed", loadData);
    es.addEventListener("draw:generated", loadData);
    return () => es.close();
  }, [loadData]);

  if (!tournament) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="glass-card h-64 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const liveMatches = tournament.matches.filter((m) => m.status === "LIVE");
  const upcomingMatches = tournament.matches.filter((m) => m.status === "UPCOMING");
  const completedMatches = tournament.matches.filter(
    (m) => m.status === "COMPLETED" || m.status === "WALKOVER"
  );

  const filteredMatches =
    selectedCategoryId === "ALL"
      ? tournament.matches
      : tournament.matches.filter((m: any) => m.categoryId === selectedCategoryId);

  const filteredStandings =
    selectedCategoryId === "ALL"
      ? tournament.standings
      : tournament.standings.filter((s: any) => s.categoryId === selectedCategoryId);

  const filteredBrackets =
    selectedCategoryId === "ALL"
      ? tournament.brackets.filter((b: any) => b.match?.categoryId === tournament.categories[0]?.id)
      : tournament.brackets.filter((b: any) => b.categoryId === selectedCategoryId);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Event Hero Banner */}
      <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                ● {tournament.status}
              </span>
              <span className="text-xs font-semibold text-blue-400">
                {tournament.organization.name}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              {tournament.name}
            </h1>
            <p className="mt-2 text-sm text-slate-300">{tournament.description}</p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-400" />
                {tournament.venueName}, {tournament.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-blue-400" />
                {new Date(tournament.startDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}{" "}
                –{" "}
                {new Date(tournament.endDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              {tournament.prizePool && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-orange-300">
                  <Trophy className="h-4 w-4 text-orange-400" />
                  {tournament.prizePool}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href={`/t/${slug}/register`}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition"
              >
                <UserPlus className="h-4 w-4" />
                Register Now
              </Link>
              <Link
                href={`/t/${slug}/scoreboard`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/25 transition"
              >
                <Tv className="h-4 w-4" />
                TV Live Scoreboard
              </Link>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Follow live scores for ${tournament.name}: ${shareUrl}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/10 transition"
              >
                <Share2 className="h-3.5 w-3.5 text-emerald-400" />
                WhatsApp
              </a>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/10 transition"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy Link"}
              </button>
            </div>
          </div>

          {/* QR Code & Quick Stats */}
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div className="rounded-xl bg-white p-2">
              <QRCodeSVG value={shareUrl || `https://ttmanager.in/t/${slug}`} size={84} />
            </div>
            <div className="text-xs space-y-1.5">
              <p className="font-bold text-white">Scan to Register / Follow</p>
              <p className="text-slate-400">{liveMatches.length} Live Matches</p>
              <p className="text-slate-400">{completedMatches.length} Completed</p>
              <p className="text-slate-400">{upcomingMatches.length} Upcoming</p>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements Ticker */}
      {tournament.announcements.length > 0 && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-orange-500/25 bg-orange-500/10 px-4 py-3 text-xs">
          <Megaphone className="h-4 w-4 shrink-0 text-orange-400" />
          <div>
            <span className="font-bold text-orange-300">{tournament.announcements[0].title}: </span>
            <span className="text-slate-200">{tournament.announcements[0].body}</span>
          </div>
        </div>
      )}

      {/* Category Filter Chips + Navigation Tabs */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "live", label: `Live & Results (${liveMatches.length})` },
            { id: "schedule", label: `Full Schedule (${tournament.matches.length})` },
            { id: "standings", label: "Group Standings" },
            { id: "bracket", label: "Knockout Bracket" },
            { id: "info", label: "Categories & Rules" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0E131F] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {tournament.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === "live" && (
          <div className="space-y-8">
            {liveMatches.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-black text-emerald-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                  Live On Court Right Now
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {liveMatches.map((m) => (
                    <MatchCard key={m.id} match={m} showScoreLink />
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="mb-3 text-lg font-black">Recent Results</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedMatches.slice(0, 9).map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "schedule" && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMatches.map((m) => (
              <MatchCard key={m.id} match={m} showScoreLink />
            ))}
          </div>
        )}

        {tab === "standings" && <StandingsTable standings={filteredStandings} />}

        {tab === "bracket" && <BracketView brackets={filteredBrackets} />}

        {tab === "info" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
              {tournament.categories.map((c) => {
                const pct = Math.min(100, Math.round((c._count.registrations / c.maxParticipants) * 100));
                return (
                  <div key={c.id} className="glass-card rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base">{c.name}</h3>
                      <span className="rounded-lg bg-orange-500/20 px-2.5 py-1 text-xs font-bold text-orange-300">
                        ₹{c.entryFeeInr}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {c.format.replace("_", " + ")} • Best of {c.bestOf}
                    </p>
                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                        <span>Capacity</span>
                        <span>
                          {c._count.registrations}/{c.maxParticipants}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-base">Rules & Contact</h3>
              <p className="text-xs leading-relaxed text-slate-300">{tournament.rules}</p>
              <div className="border-t border-white/10 pt-3 text-xs space-y-1.5 text-slate-300">
                <p className="font-bold text-white">{tournament.contactName}</p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-blue-400" />
                  {tournament.contactPhone}
                </p>
                <p className="text-slate-400">{tournament.contactEmail}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
