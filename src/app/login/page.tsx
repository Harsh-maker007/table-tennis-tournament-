"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, Trophy, User, ArrowRight, CheckCircle2 } from "lucide-react";

type RoleOption = "PLAYER" | "ORGANIZER" | "SUPER_ADMIN";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<RoleOption>("PLAYER");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles: {
    id: RoleOption;
    label: string;
    desc: string;
    defaultPhone: string;
    defaultName: string;
    icon: typeof User;
  }[] = [
    {
      id: "PLAYER",
      label: "Player",
      desc: "Register, pay via QR, view schedule, brackets & certificates",
      defaultPhone: "+919800010010",
      defaultName: "Aarav Sharma",
      icon: User,
    },
    {
      id: "ORGANIZER",
      label: "Organizer",
      desc: "Host tournaments, set Payment QR, edit scores & draws, AND participate",
      defaultPhone: "+919845012345",
      defaultName: "Rajesh Menon",
      icon: Trophy,
    },
    {
      id: "SUPER_ADMIN",
      label: "Admin",
      desc: "Oversee platform, view analytics & participate in events (read-only scores)",
      defaultPhone: "+919000000001",
      defaultName: "Platform Super Admin",
      icon: ShieldCheck,
    },
  ];

  const handleLogin = async (selectedRole = role, selectedPhone = phone, selectedName = name) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selectedRole,
          phone: selectedPhone,
          name: selectedName || undefined,
          otp,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || "Login failed");
        setLoading(false);
        return;
      }
      if (selectedRole === "ORGANIZER") {
        router.push("/organizer");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Role-Based Access
          </p>
          <h1 className="mt-1 text-2xl font-black">Sign In to TT Tournament Manager</h1>
          <p className="mt-1 text-xs text-slate-400">
            Choose your role below. Admins and Organizers can also register and play in any event,
            while <span className="text-emerald-400 font-semibold">only Organizers</span> can edit
            scores, draws, or tournament settings.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Role Selector */}
        <div className="grid gap-3 sm:grid-cols-3">
          {roles.map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRole(r.id);
                  setPhone(r.defaultPhone);
                  setName(r.defaultName);
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-blue-500 bg-blue-600/20 ring-1 ring-blue-500/40"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${active ? "text-blue-400" : "text-slate-400"}`} />
                  {active && <CheckCircle2 className="h-4 w-4 text-blue-400" />}
                </div>
                <p className="mt-2 font-bold text-sm">{r.label}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">{r.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Credentials */}
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Phone Number *</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919845012345"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              OTP Code (Demo OTP: <span className="font-mono text-emerald-400">123456</span>)
            </label>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-mono tracking-widest focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          disabled={loading || !phone || phone === "+91"}
          onClick={() => handleLogin()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 disabled:opacity-40 transition"
        >
          {loading ? "Signing in..." : `Continue as ${roles.find((r) => r.id === role)?.label}`}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
