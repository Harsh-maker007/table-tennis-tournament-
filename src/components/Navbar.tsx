"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Trophy,
  Radio,
  LayoutDashboard,
  Medal,
  PlusCircle,
  Sun,
  Moon,
  Activity,
  LogIn,
  LogOut,
} from "lucide-react";

interface SessionUser {
  userId: string;
  name: string;
  phone: string;
  role: "SUPER_ADMIN" | "ORGANIZER" | "PLAYER";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [liveCount, setLiveCount] = useState<number>(3);
  const [lightMode, setLightMode] = useState(false);
  const [session, setSession] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setSession(d.user ?? null))
      .catch(() => {});

    fetch("/api/matches?status=LIVE")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.matches)) setLiveCount(d.matches.length);
      })
      .catch(() => {});

    const es = new EventSource("/api/realtime");
    es.addEventListener("match:updated", () => {
      fetch("/api/matches?status=LIVE")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.matches)) setLiveCount(d.matches.length);
        })
        .catch(() => {});
    });
    return () => es.close();
  }, [pathname]);

  const toggleTheme = () => {
    const next = !lightMode;
    setLightMode(next);
    document.documentElement.classList.toggle("light", next);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSession(null);
    router.refresh();
  };

  const navItems = [
    { href: "/", label: "Discover", icon: Trophy },
    { href: "/t/bengaluru-tech-open-2026", label: "Live Event", icon: Radio },
    { href: "/leaderboards", label: "Leaderboards", icon: Medal },
    { href: "/scorekeeper", label: "Scorekeeper", icon: Activity },
    { href: "/organizer", label: "Organizer", icon: LayoutDashboard },
  ];

  const roleLabel =
    session?.role === "SUPER_ADMIN"
      ? "ADMIN"
      : session?.role === "ORGANIZER"
      ? "ORGANIZER"
      : session?.role === "PLAYER"
      ? "PLAYER"
      : null;

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#07090F]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/25">
              <span className="text-lg font-black text-white">TT</span>
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">
                TT Tournament Manager
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-blue-400">
                Pro Sports Platform
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {liveCount > 0 && (
              <Link
                href="/t/bengaluru-tech-open-2026/scoreboard"
                className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25 transition"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                {liveCount} LIVE
              </Link>
            )}

            {session ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="rounded-lg border border-blue-500/30 bg-blue-500/15 px-2.5 py-1.5 text-[11px] font-bold text-blue-300 hover:bg-blue-500/25 transition"
                >
                  {roleLabel}
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white transition"
            >
              {lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {session?.role === "ORGANIZER" && (
              <Link
                href="/organizer/new"
                className="hidden lg:inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Host Tournament
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Sticky Mobile Bottom Navigation */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around border-t border-white/10 bg-[#090D16]/95 backdrop-blur-xl py-2 px-1">
        {navItems.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? "text-blue-400" : "text-slate-400"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
