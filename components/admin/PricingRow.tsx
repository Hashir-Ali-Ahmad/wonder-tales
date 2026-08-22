"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DollarSign,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Archive,
  RefreshCw,
} from "lucide-react";

/**
 * PricingRow — one editable row per PricingConfig SKU.
 *
 * Flow:
 *   • Collapsed: shows sku + current price + "Edit" button
 *   • Expanded: shows edit form (amount + note + migrate checkbox)
 *   • On submit: POST /api/admin/pricing/update → refresh page
 *
 * Amount input is in DECIMAL units (₨ 499 / $4.99) — converted to
 * cents/paisas on submit. Prevents accidental $499 charges from
 * typing 499 when they meant 4.99.
 */

export interface PricingRowData {
  sku: string;
  displayName: string;
  currency: "USD" | "PKR";
  amountCents: number;
  interval: "month" | "year" | null;
  stripePriceId: string | null;
  stripeProductId: string | null;
  archivedCount: number;
  lastEditedAt: string | null;
  lastEditorEmail: string | null;
}

interface Result {
  ok?: boolean;
  error?: string;
  code?: string;
  previousAmountCents?: number;
  newAmountCents?: number;
  newStripePriceId?: string;
  migratedCount?: number;
  migrationErrors?: number;
}

export default function PricingRow({ row }: { row: PricingRowData }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState((row.amountCents / 100).toFixed(2));
  const [note, setNote] = useState("");
  const [migrate, setMigrate] = useState(false);
  const [force, setForce] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const isRecurring = row.interval === "month" || row.interval === "year";
  const symbol = row.currency === "PKR" ? "₨" : "$";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    const cents = Math.round(parseFloat(amount) * 100);
    if (!Number.isFinite(cents) || cents <= 0) {
      setResult({ ok: false, error: "Enter a valid positive amount." });
      return;
    }
    if (cents === row.amountCents) {
      setResult({ ok: false, error: "New amount equals current amount." });
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/pricing/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: row.sku,
          amountCents: cents,
          migrateExisting: migrate,
          note: note.trim() || undefined,
          force,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Result;
      setResult({ ...data, ok: res.ok });
      if (res.ok) {
        // Give the user a beat to see the success message, then refresh
        setTimeout(() => router.refresh(), 1500);
      }
    });
  }

  return (
    <div
      className="rounded-2xl border border-white/10 overflow-hidden"
      style={{ backgroundColor: "rgba(45, 39, 64, 0.7)" }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <span
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            row.currency === "USD"
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/25"
              : "bg-[#4D96FF]/15 text-blue-300 border-[#4D96FF]/25"
          }`}
          aria-hidden
        >
          <DollarSign size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-black text-white text-sm truncate">{row.displayName}</p>
          <p className="text-[11px] font-bold text-white/60 truncate">
            <span className="font-mono">{row.sku}</span>
            {isRecurring ? ` · ${row.interval}ly` : " · one-time"}
            {row.lastEditorEmail
              ? ` · last edited by ${row.lastEditorEmail}`
              : ""}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Current</p>
          <p className="text-lg font-black text-white tabular-nums whitespace-nowrap">
            {symbol}{(row.amountCents / 100).toFixed(2)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-xl font-black text-xs active:scale-95 transition-all shrink-0"
        >
          {expanded ? "Close" : "Edit"}
        </button>
      </div>

      {expanded ? (
        <div className="border-t border-white/10 p-4 space-y-4">
          {/* Metadata strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px]">
            <MetaCell label="Stripe Price ID">
              {row.stripePriceId ? (
                <a
                  href={`https://dashboard.stripe.com/test/prices/${row.stripePriceId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-white/85 hover:text-[#FFD93D] inline-flex items-center gap-1"
                  title={row.stripePriceId}
                >
                  {row.stripePriceId.slice(0, 18)}…
                  <ExternalLink size={10} />
                </a>
              ) : (
                <span className="text-white/40">Not linked (run seed:pricing:stripe)</span>
              )}
            </MetaCell>
            <MetaCell label="Archived Prices">
              <span className="inline-flex items-center gap-1 text-white/85">
                <Archive size={11} />
                {row.archivedCount}
              </span>
            </MetaCell>
            <MetaCell label="Last edited">
              <span className="text-white/85">
                {row.lastEditedAt ? new Date(row.lastEditedAt).toLocaleString("en-GB") : "Never"}
              </span>
            </MetaCell>
          </div>

          {/* Edit form */}
          <form onSubmit={submit} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD93D]">
              New price
            </p>
            <div className="flex items-end gap-2 flex-wrap">
              <label className="max-w-[8rem]">
                <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">
                  Amount ({row.currency})
                </span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/50 font-black text-sm">{symbol}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-6 pr-2.5 py-1.5 bg-white/5 border border-white/15 text-white text-sm font-black rounded-lg tabular-nums focus:outline-none focus:border-[#FFD93D]/50"
                  />
                </div>
              </label>
              <div className="text-[11px] font-bold text-white/50 pb-2">
                → {symbol}{(row.amountCents / 100).toFixed(2)} currently
              </div>
            </div>

            <label className="block">
              <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">
                Audit note (optional but recommended)
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Q4 price bump — new features shipped"
                className="w-full bg-white/5 border border-white/15 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 resize-y focus:outline-none focus:border-[#FFD93D]/50 min-h-[3.5rem]"
              />
            </label>

            {isRecurring ? (
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={migrate}
                  onChange={(e) => setMigrate(e.target.checked)}
                  className="mt-0.5 accent-[#FFD93D]"
                />
                <span className="text-xs font-bold text-white/85 leading-snug">
                  Migrate existing subscribers at next renewal
                  <span className="block text-[11px] font-bold text-white/55 mt-0.5">
                    Every active subscription on the current price gets swapped to the new price. Their renewal date and card stay the same. Email notification is your responsibility.
                  </span>
                </span>
              </label>
            ) : null}

            {result?.code === "ceiling_exceeded" ? (
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={force}
                  onChange={(e) => setForce(e.target.checked)}
                  className="mt-0.5 accent-[#F87171]"
                />
                <span className="text-xs font-bold text-[#F5A5B4] leading-snug">
                  I know this is above the sanity ceiling — force it
                </span>
              </label>
            ) : null}

            {result && !result.ok ? (
              <p className="rounded-lg bg-[#E96479]/10 border border-[#E96479]/25 px-3 py-2 text-xs font-bold text-[#F5A5B4]">
                <AlertCircle size={12} className="inline mr-1" />
                {result.error}
              </p>
            ) : null}
            {result && result.ok ? (
              <p className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs font-bold text-emerald-200">
                <CheckCircle2 size={12} className="inline mr-1" />
                Updated: {symbol}{((result.previousAmountCents ?? 0) / 100).toFixed(2)} → {symbol}{((result.newAmountCents ?? 0) / 100).toFixed(2)}
                {result.migratedCount != null && result.migratedCount > 0
                  ? ` · migrated ${result.migratedCount} sub${result.migratedCount === 1 ? "" : "s"}`
                  : ""}
                {result.migrationErrors ? ` · ${result.migrationErrors} migration errors (see logs)` : ""}
              </p>
            ) : null}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60"
              >
                {pending ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                {pending ? "Updating…" : "Update price"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  setResult(null);
                }}
                className="inline-flex items-center gap-1.5 bg-white/8 hover:bg-white/15 text-white/85 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all"
                disabled={pending}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function MetaCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-0.5">{label}</p>
      <div className="font-bold">{children}</div>
    </div>
  );
}
