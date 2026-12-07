"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, IndianRupee, ShieldCheck, ArrowLeft, Smartphone, QrCode } from "lucide-react";

interface CategoryOpt {
  id: string;
  name: string;
  code: string;
  entryFeeInr: number;
  maxParticipants: number;
  _count: { registrations: number };
}

export default function RegisterPage() {
  const { slug } = useParams<{ slug: string }>();
  const [tournamentName, setTournamentName] = useState("");
  const [paymentQrUrl, setPaymentQrUrl] = useState<string | null>(null);
  const [paymentUpiId, setPaymentUpiId] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [signedInRole, setSignedInRole] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("MALE");
  const [city, setCity] = useState("Bengaluru");
  const [affiliation, setAffiliation] = useState("");
  const [playingLevel, setPlayingLevel] = useState("INTERMEDIATE");
  const [categoryId, setCategoryId] = useState("");
  const [partnerInvite, setPartnerInvite] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [waiverAccepted, setWaiverAccepted] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setSignedInRole(d.user.role);
          setPhone(d.user.phone || "+91");
          setFullName(d.user.name || "");
          setOtpVerified(true);
          setStep(2);
        }
      })
      .catch(() => {});

    fetch(`/api/tournaments/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.tournament) {
          setTournamentName(d.tournament.name);
          setPaymentQrUrl(d.tournament.paymentQrUrl || null);
          setPaymentUpiId(d.tournament.paymentUpiId || "ttmanager@okicici");
          setCategories(d.tournament.categories || []);
          if (d.tournament.categories?.[0]) setCategoryId(d.tournament.categories[0].id);
        }
      });
  }, [slug]);

  const selectedCat = categories.find((c) => c.id === categoryId);

  const sendOtp = async () => {
    setError("");
    const res = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SEND", phone }),
    });
    if (res.ok) setOtpSent(true);
  };

  const verifyOtp = async () => {
    setError("");
    const res = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "VERIFY", phone, otp }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Invalid OTP");
      return;
    }
    setOtpVerified(true);
    setStep(2);
  };

  const submitRegistration = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/tournaments/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          gender,
          city,
          affiliation,
          playingLevel,
          categoryId,
          partnerInvite,
          transactionId,
          waiverAccepted,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || "Registration failed");
        setSubmitting(false);
        return;
      }
      setReceipt(d);
      setStep(3);
    } catch {
      setError("Network error while registering");
    }
    setSubmitting(false);
  };

  const fee = selectedCat?.entryFeeInr ?? 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link
        href={`/t/${slug}`}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {tournamentName || "Tournament"}
      </Link>

      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Player Registration {signedInRole ? `• Participating as ${signedInRole}` : ""}
            </p>
            <h1 className="text-xl font-black">{tournamentName}</h1>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
            Step {step} / 3
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-300">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Smartphone className="h-4 w-4 text-blue-400" />
              Verify Phone Number via OTP
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            {!otpSent ? (
              <button
                onClick={sendOtp}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500 transition"
              >
                Send OTP
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-emerald-400">
                  OTP sent! (Demo code: <span className="font-mono font-bold">123456</span>)
                </p>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP (123456)"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-mono tracking-widest focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={verifyOtp}
                  className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500 transition"
                >
                  Verify & Continue
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setOtpVerified(true);
                setStep(2);
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-200 pt-2"
            >
              Skip OTP in Demo Mode →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Vikramaditya Rao"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.in"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Company / Club / Apartment</label>
                <input
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="e.g. Razorpay / Prestige"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">City</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0E131F] px-3.5 py-2.5 text-sm"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Playing Level</label>
                <select
                  value={playingLevel}
                  onChange={(e) => setPlayingLevel(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0E131F] px-3.5 py-2.5 text-sm"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="PROFESSIONAL">Professional</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-2">Select Category *</label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryId(c.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      categoryId === c.id
                        ? "border-blue-500 bg-blue-600/20"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm">{c.name}</span>
                      <span className="text-xs font-bold text-orange-300">₹{c.entryFeeInr}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {c._count.registrations}/{c.maxParticipants} filled
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {selectedCat?.name.toLowerCase().includes("doubles") && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Doubles Partner Phone / Email</label>
                <input
                  value={partnerInvite}
                  onChange={(e) => setPartnerInvite(e.target.value)}
                  placeholder="Partner's phone or email"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            {/* Scan Organizer Payment QR + Enter Transaction ID */}
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="flex items-center gap-1.5">
                  <IndianRupee className="h-4 w-4 text-emerald-400" />
                  Scan QR & Pay Entry Fee
                </span>
                <span className="text-orange-400">₹{fee}</span>
              </div>

              {fee > 0 && (
                <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="shrink-0 rounded-xl bg-white p-2">
                    {paymentQrUrl ? (
                      <img src={paymentQrUrl} alt="Organizer Payment QR" className="h-28 w-28 object-contain" />
                    ) : (
                      <QRCodeSVG
                        value={`upi://pay?pa=${paymentUpiId || "ttmanager@okicici"}&pn=${encodeURIComponent(tournamentName || "TT Tournament")}&am=${fee}&cu=INR`}
                        size={112}
                      />
                    )}
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <p className="text-xs text-slate-300 flex items-center gap-1.5">
                      <QrCode className="h-3.5 w-3.5 text-emerald-400" />
                      Scan with GPay, PhonePe, or Paytm {paymentUpiId ? `(${paymentUpiId})` : ""}
                    </p>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        Enter UPI Transaction ID / UTR *
                      </label>
                      <input
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="e.g. 434219804512"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-mono focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={waiverAccepted}
                  onChange={(e) => setWaiverAccepted(e.target.checked)}
                />
                I accept the tournament rules, non-marking shoes policy & liability waiver.
              </label>
            </div>

            <button
              disabled={submitting || !fullName || !categoryId || (fee > 0 && !transactionId.trim())}
              onClick={submitRegistration}
              className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 disabled:opacity-50 transition"
            >
              {submitting ? "Submitting Registration..." : `Submit Payment & Confirm (₹${fee})`}
            </button>
          </div>
        )}

        {step === 3 && receipt && (
          <div className="text-center py-6 space-y-4">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h2 className="text-2xl font-black">You&apos;re In!</h2>
            <p className="text-sm text-slate-300">{receipt.message}</p>

            <div className="mx-auto max-w-sm rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Player</span>
                <span className="font-bold">{receipt.player?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="font-bold text-emerald-400">{receipt.registration?.status}</span>
              </div>
              {receipt.payment?.transactionId && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction ID</span>
                  <span className="font-mono text-emerald-300">{receipt.payment.transactionId}</span>
                </div>
              )}
              {receipt.payment && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Receipt No</span>
                  <span className="font-mono">{receipt.payment.receiptNo}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={`/players/${receipt.player?.id}`}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                View My Player Card
              </Link>
              <Link
                href={`/t/${slug}`}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold hover:bg-white/10"
              >
                Back to Tournament
              </Link>
            </div>
          </div>
        )}
      </div>

      {otpVerified && step === 2 && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-emerald-400">
          <ShieldCheck className="h-4 w-4" /> Verified {signedInRole ? `(${signedInRole})` : ""}
        </p>
      )}
    </div>
  );
}
