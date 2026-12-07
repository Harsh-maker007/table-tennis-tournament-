"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Zap,
  Users,
  Calendar,
  MapPin,
  ArrowRight,
  Radio,
  ShieldCheck,
  Award,
  IndianRupee,
  CheckCircle2,
  Search,
} from "lucide-react";

interface TournamentSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  venueName: string;
  startDate: string;
  prizePool?: string | null;
  status: string;
  organization: { name: string };
  categories: { id: string; name: string; entryFeeInr: number; maxParticipants: number; _count: { registrations: number } }[];
  _count: { registrations: number; matches: number; tables: number };
}

export default function LandingPage() {
  const [tournaments, setTournaments] = useState<TournamentSummary[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tournaments")
      .then((r) => r.json())
      .then((d) => {
        setTournaments(d.tournaments || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = tournaments.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.city.toLowerCase().includes(search.toLowerCase()) ||
      t.organization.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.18),transparent_60%)]" />
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-400">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Built for Corporate Offices, Clubs, Academies & Communities across India
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-6xl leading-[1.08]">
              Launch a Pro{" "}
              <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-emerald-400 bg-clip-text text-transparent">
                Table Tennis
              </span>{" "}
              Tournament in 5 Minutes
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              End-to-end tournament management: OTP registration, UPI payments, automated balanced
              draws, conflict-free table scheduling, touch-friendly live scoring, and instant
              certificates.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/t/bengaluru-tech-open-2026"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition"
              >
                Explore Live 32-Player Event
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/organizer/new"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition"
              >
                Create Tournament Free
              </Link>
              <Link
                href="/scorekeeper"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5 text-sm font-bold text-emerald-400 hover:bg-emerald-500/20 transition"
              >
                Open Live Scorer
              </Link>
            </div>
          </motion.div>

          {/* Quick Stats Bar */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Setup Time", value: "< 5 Mins", accent: "text-blue-400" },
              { label: "Scoring Standard", value: "ITTF 11-Pt", accent: "text-emerald-400" },
              { label: "Payment Modes", value: "UPI & Cards", accent: "text-orange-400" },
              { label: "Live Sync", value: "Real-Time", accent: "text-purple-400" },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-2xl p-4 text-center">
                <div className={`text-2xl font-black ${stat.accent}`}>{stat.value}</div>
                <div className="mt-1 text-xs font-medium text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tournament Discovery */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight">Active & Upcoming Tournaments</h2>
            <p className="text-sm text-slate-400">
              Follow live scores, brackets, or register in seconds.
            </p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, club, or event..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="glass-card h-56 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Trophy className="mx-auto h-10 w-10 text-slate-500" />
            <p className="mt-3 font-semibold text-slate-300">No tournaments match your search</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((t) => (
              <div key={t.id} className="glass-card rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-400">{t.organization.name}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        t.status === "LIVE"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {t.status === "LIVE" && <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />}
                      {t.status}
                    </span>
                  </div>

                  <h3 className="mt-2 text-xl font-black">{t.name}</h3>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-orange-400" />
                      {t.venueName}, {t.city}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-blue-400" />
                      {new Date(t.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-emerald-400" />
                      {t._count.registrations} Registered • {t._count.tables} Tables
                    </span>
                  </div>

                  {t.prizePool && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-300">
                      <Trophy className="h-3.5 w-3.5" />
                      Prize Pool: {t.prizePool}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                  <Link
                    href={`/t/${t.slug}`}
                    className="flex-1 text-center rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition"
                  >
                    Open Event Hub
                  </Link>
                  <Link
                    href={`/t/${t.slug}/register`}
                    className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold hover:bg-white/10 transition"
                  >
                    Register
                  </Link>
                  <Link
                    href={`/t/${t.slug}/scoreboard`}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition"
                  >
                    TV Scoreboard
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature Highlights */}
      <section className="border-t border-white/10 bg-white/[0.015] py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-black sm:text-3xl">Everything Needed for Match Day</h2>
            <p className="mt-2 text-sm text-slate-400">
              Replace messy Excel sheets and WhatsApp chaos with one unified sports platform.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Volunteer-Ready Live Scorer",
                desc: "Oversized touch buttons, automatic 2-point & deuce service indicator, offline sync, and instant bracket progression.",
                color: "text-emerald-400",
              },
              {
                icon: ShieldCheck,
                title: "Conflict-Free Scheduling",
                desc: "Auto-assigns matches across tables with player rest buffers so nobody is ever double-booked.",
                color: "text-blue-400",
              },
              {
                icon: IndianRupee,
                title: "Seamless UPI Registration",
                desc: "Mobile-first OTP signup, category capacity bars, waitlist automation, and instant GST/UPI receipts.",
                color: "text-orange-400",
              },
              {
                icon: Trophy,
                title: "Group + Knockout Automation",
                desc: "Snake-seeded balanced groups, live qualification indicators, and automated Round-of-16 to Final brackets.",
                color: "text-purple-400",
              },
              {
                icon: Users,
                title: "Corporate & Club Leaderboards",
                desc: "Track company-wise standings, department rankings, ELO ratings, and player win streaks.",
                color: "text-cyan-400",
              },
              {
                icon: Award,
                title: "Instant Certificates & Posters",
                desc: "Verified digital certificates for Champions, Runner-Ups, and participants ready to share on WhatsApp.",
                color: "text-amber-400",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="glass-card rounded-2xl p-6">
                  <Icon className={`h-7 w-7 ${f.color}`} />
                  <h3 className="mt-3 text-base font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">Simple Transparent Pricing</h2>
          <p className="mt-2 text-sm text-slate-400">Start free for apartment & office events.</p>
        </div>
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
          {[
            {
              name: "Community Free",
              price: "₹0",
              desc: "For apartment societies & small office knockouts",
              features: ["Up to 32 players", "Live scoring & brackets", "Public microsite"],
            },
            {
              name: "Pro Club",
              price: "₹1,999",
              popular: true,
              desc: "For academies, corporate leagues & weekend opens",
              features: ["Up to 500 players", "Group + Knockout draws", "UPI payments & certificates", "WhatsApp notifications"],
            },
            {
              name: "Enterprise",
              price: "Custom",
              desc: "For multi-city state associations & tech parks",
              features: ["Unlimited tournaments", "Custom domain & branding", "Multi-venue TV scoreboards"],
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                plan.popular ? "border-blue-500/50 ring-1 ring-blue-500/30" : ""
              }`}
            >
              <div>
                {plan.popular && (
                  <span className="mb-3 inline-block rounded-full bg-blue-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <div className="mt-2 text-3xl font-black">{plan.price}</div>
                <p className="mt-1 text-xs text-slate-400">{plan.desc}</p>
                <ul className="mt-5 space-y-2 text-xs text-slate-300">
                  {plan.features.map((ft) => (
                    <li key={ft} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      {ft}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/organizer/new"
                className={`mt-6 block rounded-xl py-2.5 text-center text-xs font-bold transition ${
                  plan.popular
                    ? "bg-blue-600 text-white hover:bg-blue-500"
                    : "bg-white/10 text-white hover:bg-white/15"
                }`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
