"use client";

import { Award, Printer, Share2 } from "lucide-react";

export function CertificateCard({
  playerName,
  tournamentName,
  categoryName,
  awardTitle,
  verifyCode,
  issuedAt,
}: {
  playerName: string;
  tournamentName: string;
  categoryName: string;
  awardTitle: string;
  verifyCode: string;
  issuedAt: string;
}) {
  const shareText = `Proud to earn "${awardTitle}" in ${categoryName} at ${tournamentName}! Verify: ${verifyCode}`;

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl border border-orange-500/30 p-6 sm:p-8">
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-500/10 blur-2xl" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-2xl" />

      <div className="relative flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 text-white shadow-lg shadow-orange-500/25">
          <Award className="h-6 w-6" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-400">
          Official Certificate of Achievement
        </p>
        <h3 className="mt-2 text-2xl font-black tracking-tight">{playerName}</h3>
        <p className="mt-1 text-sm text-slate-300">
          has been awarded <span className="font-bold text-white">{awardTitle}</span> in{" "}
          <span className="text-blue-400 font-semibold">{categoryName}</span>
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {tournamentName} • Issued {new Date(issuedAt).toLocaleDateString("en-IN")}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 no-print">
          <span className="rounded-lg bg-white/5 px-3 py-1.5 font-mono text-xs text-slate-300">
            ID: {verifyCode}
          </span>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition"
          >
            <Printer className="h-3.5 w-3.5" />
            Download / Print PDF
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-600/30 transition"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
