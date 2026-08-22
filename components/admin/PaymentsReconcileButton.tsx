"use client";

import { useState, useTransition } from "react";
import { RefreshCw, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

/**
 * PaymentsReconcileButton — hits /api/admin/payments/reconcile with
 * the current visible date range. Displays the drift summary inline
 * (missing events processed, mismatches flagged).
 */

interface Result {
  ok: boolean;
  scannedStripeEvents?: number;
  missingInDb?: number;
  processedNow?: number;
  error?: string;
}

const RANGE_LABELS: Record<string, string> = {
  today: "24h",
  "7d": "7d",
  "30d": "30d",
  "90d": "90d",
  all: "90d (max)",
};

export default function PaymentsReconcileButton() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result | null>(null);
  const [open, setOpen] = useState(false);

  function run(range: string) {
    setResult(null);
    setOpen(true);
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/payments/reconcile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ range }),
        });
        const data = (await res.json().catch(() => ({}))) as Result;
        setResult(data);
      } catch {
        setResult({ ok: false, error: "Network error." });
      }
    });
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-3.5 py-2 rounded-xl font-black text-xs active:scale-95 transition-all whitespace-nowrap"
      >
        <RefreshCw size={13} />
        Reconcile
      </button>

      {open ? (
        <div
          className="absolute right-0 top-full mt-2 z-30 w-72 rounded-2xl border border-white/10 shadow-2xl p-3 space-y-2"
          style={{ backgroundColor: "#2B2541" }}
          role="dialog"
          aria-label="Reconcile with Stripe"
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-white/60">
            Reconcile window
          </p>
          <div className="flex flex-wrap gap-1">
            {Object.entries(RANGE_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                disabled={pending}
                onClick={() => run(key)}
                className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/8 border border-white/12 text-white/85 hover:bg-white/15 text-[11px] font-black uppercase tracking-widest disabled:opacity-50"
              >
                {label}
              </button>
            ))}
          </div>

          {pending ? (
            <p className="text-xs font-bold text-white/70 inline-flex items-center gap-1.5">
              <Loader2 size={12} className="animate-spin" />
              Scanning Stripe events…
            </p>
          ) : result ? (
            result.ok ? (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 p-2.5">
                <p className="text-[11px] font-black text-emerald-200 inline-flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  Reconcile complete
                </p>
                <p className="text-[11px] font-bold text-white/80 mt-1 leading-relaxed">
                  Scanned <span className="tabular-nums">{result.scannedStripeEvents}</span> Stripe events.
                  {" "}Found <span className="tabular-nums">{result.missingInDb}</span> missing from DB;{" "}
                  processed <span className="tabular-nums">{result.processedNow}</span> now.
                </p>
              </div>
            ) : (
              <div className="rounded-lg bg-[#E96479]/10 border border-[#E96479]/25 p-2.5">
                <p className="text-[11px] font-black text-[#F5A5B4] inline-flex items-center gap-1">
                  <AlertCircle size={12} />
                  Reconcile failed
                </p>
                <p className="text-[11px] font-bold text-white/80 mt-1">
                  {result.error ?? "Unknown error."}
                </p>
              </div>
            )
          ) : (
            <p className="text-[11px] font-bold text-white/55">
              Cross-checks Mongo `PaymentEvent` against Stripe API and replays any missed webhooks.
            </p>
          )}

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full text-[11px] font-black text-white/55 hover:text-white/85 py-1"
          >
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}
