"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Users,
  Sparkles,
  Clock,
  Crown,
  DollarSign,
  Timer,
} from "lucide-react";
import type { SystemSettings } from "@/lib/system-settings";

/**
 * SettingsForm — one card per settings group with inline edit + save.
 *
 * Design:
 *   • Each numeric field renders with the CURRENT value in the input
 *     and the DEFAULT shown as a small hint underneath (so admin can
 *     always see what they'd revert to)
 *   • Cooldown is shown in minutes (converted from ms) — admin ergonomics
 *   • Save button dispatches only the fields that actually changed
 *   • Reset button wipes the singleton doc back to env defaults
 *   • Success / error banners inline
 */

interface Props {
  settings: SystemSettings;
  defaults: SystemSettings;
}

type FieldKey = keyof SystemSettings;

interface FieldDef {
  key: FieldKey;
  label: string;
  hint?: string;
  unit?: string;
  min: number;
  max: number;
  /** For cooldown: converts UI (min) ↔ storage (ms). */
  toDisplay?: (raw: number) => number;
  fromDisplay?: (display: number) => number;
}

const SECTIONS: { title: string; icon: React.ReactNode; accent: string; fields: FieldDef[] }[] = [
  {
    title: "Free tier",
    icon: <Sparkles size={16} />,
    accent: "#3D3548",
    fields: [
      { key: "freeMaxChildren", label: "Kid profiles per account", min: 1, max: 10 },
      { key: "freeStoriesPerMonth", label: "AI stories per month", min: 0, max: 100 },
      {
        key: "freeStoryCooldownMs",
        label: "Story cooldown",
        unit: "min",
        hint: "Time a free user must wait between story generations",
        min: 0,
        max: 24 * 60,
        toDisplay: (ms) => Math.round(ms / 60_000),
        fromDisplay: (min) => min * 60_000,
      },
    ],
  },
  {
    title: "Pro tier",
    icon: <Users size={16} />,
    accent: "#E96479",
    fields: [
      { key: "proMaxChildren", label: "Kid profiles per account", min: 1, max: 20 },
    ],
  },
  {
    title: "Institutional Lifetime — guardrails",
    icon: <Crown size={16} />,
    accent: "#B8860B",
    fields: [
      {
        key: "lifetimeMinPriceUsdCents",
        label: "Minimum price (USD)",
        unit: "$",
        hint: "Server refuses to approve a Lifetime under this amount",
        min: 100,
        max: 500_000,
        toDisplay: (cents) => cents / 100,
        fromDisplay: (dollars) => Math.round(dollars * 100),
      },
      {
        key: "lifetimeMinKids",
        label: "Minimum kid cap per institution",
        hint: "Hard lower bound. Admin cannot issue a payment link, grant, or adjust a cap below this",
        min: 1,
        max: 200,
      },
      {
        key: "lifetimeMaxKids",
        label: "Maximum kid cap per institution",
        hint: "Hard upper bound. Admin cannot approve or grant above this",
        min: 1,
        max: 200,
      },
      {
        key: "lifetimeDefaultKids",
        label: "Default kid cap (when unspecified)",
        hint: "Used when a Lifetime user has no per-institution cap set",
        min: 1,
        max: 200,
      },
      {
        key: "lifetimePaymentLinkTtlDays",
        label: "Payment link expiry",
        unit: "days",
        hint: "How long approved-but-unpaid Lifetime links stay live",
        min: 1,
        max: 90,
      },
    ],
  },
];

interface Result {
  ok: boolean;
  error?: string;
  settings?: SystemSettings;
}

export default function SettingsForm({ settings, defaults }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<Record<FieldKey, string>>(() => {
    const out = {} as Record<FieldKey, string>;
    for (const section of SECTIONS) {
      for (const f of section.fields) {
        const raw = settings[f.key];
        const disp = f.toDisplay ? f.toDisplay(raw) : raw;
        out[f.key] = String(disp);
      }
    }
    return out;
  });
  const [note, setNote] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  // A field is "changed" if its display value differs from the currently
  // saved display value. Powers the "n unsaved" chip + only-changed patch.
  function changedFields(): Partial<Record<FieldKey, number>> {
    const patch: Partial<Record<FieldKey, number>> = {};
    for (const section of SECTIONS) {
      for (const f of section.fields) {
        const raw = settings[f.key];
        const currentDisp = f.toDisplay ? f.toDisplay(raw) : raw;
        const nextDisp = Number(values[f.key]);
        if (!Number.isFinite(nextDisp)) continue;
        if (nextDisp === currentDisp) continue;
        const storeValue = f.fromDisplay ? f.fromDisplay(nextDisp) : nextDisp;
        (patch[f.key] as number) = Math.round(storeValue);
      }
    }
    return patch;
  }

  const patch = changedFields();
  const changedCount = Object.keys(patch).length;

  function save(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    if (changedCount === 0) {
      setResult({ ok: false, error: "No fields have changed." });
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...patch, note: note.trim() || undefined }),
      });
      const data = (await res.json().catch(() => ({}))) as Result;
      setResult({ ...data, ok: res.ok });
      if (res.ok) {
        setNote("");
        // Refresh so the page reloads with the fresh "last edited by" row.
        setTimeout(() => router.refresh(), 1200);
      }
    });
  }

  function reset() {
    setResult(null);
    if (!confirm("Reset ALL settings back to environment defaults? This wipes the AppSettings row.")) return;
    startTransition(async () => {
      const res = await fetch("/api/admin/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true, note: "Full reset via admin UI" }),
      });
      const data = (await res.json().catch(() => ({}))) as Result;
      setResult({ ...data, ok: res.ok });
      if (res.ok) setTimeout(() => router.refresh(), 800);
    });
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {SECTIONS.map((section) => (
        <section
          key={section.title}
          className="rounded-2xl border border-white/10 p-5"
          style={{ backgroundColor: "rgba(45, 39, 64, 0.7)" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center border"
              style={{
                backgroundColor: section.accent + "20",
                borderColor: section.accent + "40",
                color: section.accent === "#3D3548" ? "#FFD93D" : section.accent,
              }}
              aria-hidden
            >
              {section.icon}
            </span>
            <h2 className="text-base font-black text-white">{section.title}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {section.fields.map((f) => {
              const raw = settings[f.key];
              const currentDisp = f.toDisplay ? f.toDisplay(raw) : raw;
              const defaultRaw = defaults[f.key];
              const defaultDisp = f.toDisplay ? f.toDisplay(defaultRaw) : defaultRaw;
              const dirty = Number(values[f.key]) !== currentDisp;
              return (
                <label key={f.key} className="block">
                  <span className="block text-[11px] font-black uppercase tracking-widest text-white/70 mb-1">
                    {f.label}
                    {dirty ? (
                      <span className="text-[9px] font-black text-[#FFD93D] ml-1.5">
                        · unsaved
                      </span>
                    ) : null}
                  </span>
                  <div className="relative">
                    {f.unit && f.unit !== "min" && f.unit !== "days" ? (
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/50 font-black text-sm">
                        {f.unit}
                      </span>
                    ) : null}
                    <input
                      type="number"
                      inputMode="numeric"
                      min={f.toDisplay ? f.toDisplay(f.min) : f.min}
                      max={f.toDisplay ? f.toDisplay(f.max) : f.max}
                      step="1"
                      value={values[f.key]}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, [f.key]: e.target.value }))
                      }
                      className={`w-full ${f.unit && f.unit !== "min" && f.unit !== "days" ? "pl-6" : "pl-2.5"} pr-${f.unit === "min" || f.unit === "days" ? "10" : "2.5"} py-1.5 bg-white/5 border ${dirty ? "border-[#FFD93D]/50" : "border-white/15"} text-white text-sm font-black rounded-lg tabular-nums focus:outline-none focus:border-[#FFD93D]`}
                    />
                    {f.unit === "min" || f.unit === "days" ? (
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 font-black text-[10px] uppercase tracking-widest">
                        {f.unit}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-1 block text-[10px] font-bold text-white/45">
                    Default: {defaultDisp}{f.unit ? ` ${f.unit === "$" || f.unit === "₨" ? "" : f.unit}` : ""}
                    {f.hint ? ` · ${f.hint}` : ""}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      ))}

      {/* Note + actions */}
      <div className="rounded-2xl border border-white/10 p-5" style={{ backgroundColor: "rgba(45, 39, 64, 0.5)" }}>
        <label className="block mb-3">
          <span className="block text-[11px] font-black uppercase tracking-widest text-white/70 mb-1">
            Audit note (optional)
          </span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Doubled free-tier stories for Ramadan promo"
            className="w-full bg-white/5 border border-white/15 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFD93D]/50"
          />
        </label>

        {result ? (
          result.ok ? (
            <p className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs font-bold text-emerald-200 mb-3">
              <CheckCircle2 size={12} className="inline mr-1" />
              Settings saved. Cache refreshes within 30 seconds.
            </p>
          ) : (
            <p className="rounded-lg bg-[#E96479]/10 border border-[#E96479]/25 px-3 py-2 text-xs font-bold text-[#F5A5B4] mb-3">
              <AlertCircle size={12} className="inline mr-1" />
              {result.error ?? "Unknown error."}
            </p>
          )
        ) : null}

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="submit"
            disabled={pending || changedCount === 0}
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-2.5 rounded-xl font-black text-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            {pending ? "Saving…" : changedCount === 0 ? "No changes" : `Save ${changedCount} change${changedCount === 1 ? "" : "s"}`}
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={pending}
            className="inline-flex items-center gap-1.5 bg-white/8 hover:bg-white/15 text-white/85 px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60"
          >
            <RotateCcw size={12} />
            Reset all to defaults
          </button>
          {changedCount > 0 ? (
            <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#FFD93D]">
              <Timer size={11} />
              {changedCount} unsaved change{changedCount === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>
      </div>
    </form>
  );
}
