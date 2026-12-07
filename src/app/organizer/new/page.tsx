"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2, Rocket } from "lucide-react";

export default function NewTournamentWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [tableCount, setTableCount] = useState(4);
  const [prizePool, setPrizePool] = useState("₹25,000 + Trophies");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("+91");
  const [contactEmail, setContactEmail] = useState("");

  const [categories, setCategories] = useState([
    { name: "Men's Singles", code: "MS", format: "GROUP_KNOCKOUT", bestOf: 5, entryFeeInr: 500, maxParticipants: 32 },
    { name: "Corporate Singles", code: "CS", format: "SINGLE_ELIM", bestOf: 3, entryFeeInr: 600, maxParticipants: 32 },
  ]);

  const addCategory = () => {
    setCategories([
      ...categories,
      { name: "Women's Singles", code: "WS", format: "SINGLE_ELIM", bestOf: 5, entryFeeInr: 400, maxParticipants: 16 },
    ]);
  };

  const removeCategory = (idx: number) => {
    setCategories(categories.filter((_, i) => i !== idx));
  };

  const handlePublish = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          organizationName,
          venueName,
          venueAddress,
          city,
          state,
          tableCount,
          prizePool,
          contactName,
          contactPhone,
          contactEmail,
          categories,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || "Failed to publish tournament");
        setSubmitting(false);
        return;
      }
      router.push(`/t/${d.tournament.slug}`);
    } catch {
      setError("Network error");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              5-Minute Launch Wizard
            </p>
            <h1 className="text-2xl font-black">Create Table Tennis Tournament</h1>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
            Step {step} / 3
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Tournament Name *</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Indiranagar Corporate TT Cup 2026"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Organization / Club Name</label>
                <input
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="e.g. Apex TT Academy"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Prize Pool</label>
                <input
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Venue Name *</label>
                <input
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="e.g. Indiranagar Club Indoor Hall"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Number of TT Tables</label>
                <input
                  type="number"
                  min={1}
                  max={32}
                  value={tableCount}
                  onChange={(e) => setTableCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">City</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">State</label>
                <input
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Full Venue Address</label>
                <input
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  placeholder="Street, Area, Pincode"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              disabled={!name || !venueName}
              onClick={() => setStep(2)}
              className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              Next: Configure Categories →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {categories.map((c, idx) => (
              <div key={idx} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400">Category #{idx + 1}</span>
                  {categories.length > 1 && (
                    <button onClick={() => removeCategory(idx)} className="text-rose-400 hover:text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Category Name</label>
                    <input
                      value={c.name}
                      onChange={(e) => {
                        const copy = [...categories];
                        copy[idx].name = e.target.value;
                        setCategories(copy);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Format</label>
                    <select
                      value={c.format}
                      onChange={(e) => {
                        const copy = [...categories];
                        copy[idx].format = e.target.value;
                        setCategories(copy);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-[#0E131F] px-2 py-2 text-xs"
                    >
                      <option value="GROUP_KNOCKOUT">Group + Knockout</option>
                      <option value="SINGLE_ELIM">Single Elimination</option>
                      <option value="ROUND_ROBIN">Round Robin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Entry Fee (₹)</label>
                    <input
                      type="number"
                      value={c.entryFeeInr}
                      onChange={(e) => {
                        const copy = [...categories];
                        copy[idx].entryFeeInr = Number(e.target.value);
                        setCategories(copy);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={addCategory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" /> Add Category
            </button>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 rounded-xl border border-white/15 py-3 text-sm font-bold"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white"
              >
                Next: Organizer Contact →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Contact Person Name *</label>
                <input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Rajesh Menon"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Contact Phone *</label>
                <input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-400 mb-1">Contact Email</label>
                <input
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="organizer@club.in"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 rounded-xl border border-white/15 py-3 text-sm font-bold"
              >
                ← Back
              </button>
              <button
                disabled={submitting || !contactName || !contactPhone}
                onClick={handlePublish}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-500 disabled:opacity-40"
              >
                <Rocket className="h-4 w-4" />
                {submitting ? "Publishing..." : "Publish Tournament"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
