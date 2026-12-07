"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { ArrowLeft, IndianRupee, Users, Activity, Clock } from "lucide-react";

export default function OrganizerAnalyticsPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="glass-card h-80 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const { kpis, categoryBreakdown, tableUtilization, topAffiliations } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/organizer"
            className="mb-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Organizer
          </Link>
          <h1 className="text-3xl font-black tracking-tight">Tournament Analytics</h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Registrations",
            value: kpis.totalRegistrations,
            sub: `${kpis.paidCount} Paid • ${kpis.freeCount} Free`,
            icon: Users,
            color: "text-blue-400",
          },
          {
            label: "Revenue Collected",
            value: `₹${kpis.totalRevenueInr.toLocaleString("en-IN")}`,
            sub: `${kpis.conversionRate}% Checkout Conversion`,
            icon: IndianRupee,
            color: "text-emerald-400",
          },
          {
            label: "Match Progress",
            value: `${kpis.completedMatches} / ${kpis.totalMatches}`,
            sub: `${kpis.liveMatches} Live • ${kpis.upcomingMatches} Remaining`,
            icon: Activity,
            color: "text-orange-400",
          },
          {
            label: "Avg Match Duration",
            value: `${kpis.avgMatchDurationMins} mins`,
            sub: `No-Show Rate: ${kpis.noShowRate}%`,
            icon: Clock,
            color: "text-purple-400",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{kpi.label}</span>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
              <div className="mt-2 text-2xl font-black">{kpi.value}</div>
              <p className="mt-1 text-[11px] text-slate-400">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">
            Registrations vs Capacity by Category
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e131f",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="registrations" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Registered" />
                <Bar dataKey="capacity" fill="rgba(255,255,255,0.15)" radius={[6, 6, 0, 0]} name="Capacity" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">
            Table Utilization (Matches Scheduled)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tableUtilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="table" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0e131f",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="matches" fill="#22c55e" radius={[6, 6, 0, 0]} name="Matches" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Affiliations */}
      <div className="glass-card rounded-3xl p-6">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">
          Top Participating Companies, Academies & Communities
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topAffiliations.map((a: any) => (
            <div key={a.name} className="rounded-xl bg-white/5 px-4 py-3 flex justify-between items-center text-xs">
              <span className="font-semibold truncate pr-2">{a.name}</span>
              <span className="rounded-lg bg-blue-500/20 px-2.5 py-1 font-mono font-bold text-blue-300">
                {a.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
