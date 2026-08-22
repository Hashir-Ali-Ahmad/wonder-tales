"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Mail,
  Sparkles,
  Users,
  Building2,
  CheckCircle2,
  XCircle,
  DollarSign,
  Calendar,
  Loader2,
  RotateCcw,
  Clock,
  Crown,
  Ban,
  AlertTriangle,
} from "lucide-react";

/**
 * CustomerRow — collapsible row on /admin/billing/customers with
 * inline action forms (refund, cancel, extend, adjust cap).
 *
 * All actions post to /api/admin/customers/* and refresh the page on
 * success via router.refresh (server re-renders the row with new
 * plan state).
 */

export interface CustomerRowData {
  id: string;
  email: string;
  name: string | null;
  plan: "pro-monthly" | "pro-onetime" | "pro-canceled" | "lifetime" | "free";
  planStatus: string;
  planStartedAt: string | null;
  planExpiresAt: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  lifetimeMaxKids: number | null;
  lifetimeOrgName: string | null;
  lifetimeOrgType: string | null;
  /** Open chargebacks. Non-zero means money is provisionally clawed back. */
  openDisputeCount: number;
  kidCount: number;
  ltvCents: number;
}

type Action = "none" | "refund" | "cancel" | "extend" | "cap" | "revoke";

export default function CustomerRow({
  row,
  minKids,
  maxKids,
}: {
  row: CustomerRowData;
  /** Mirrors the server-side kid-cap bounds from AppSettings. */
  minKids: number;
  maxKids: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [action, setAction] = useState<Action>("none");

  return (
    <div
      className="rounded-2xl border border-white/10 overflow-hidden"
      style={{ backgroundColor: "rgba(45, 39, 64, 0.7)" }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
      >
        <span
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${planBadgeClasses(row.plan)}`}
          aria-hidden
        >
          {row.plan === "lifetime" ? <Crown size={16} /> : <Sparkles size={16} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-black text-white text-sm truncate">
              {row.name || row.email}
            </p>
            <PlanBadge plan={row.plan} status={row.planStatus} />
            {row.openDisputeCount > 0 ? (
              /* Chargebacks used to be invisible here — Stripe pulls the
                 money plus a fee while the customer keeps access, and the
                 first anyone heard was Stripe's own email. */
              <span
                title="Open chargeback — funds held by the bank pending a ruling"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-[#F5A5B4]/20 border border-[#F5A5B4]/50 text-[#F5A5B4] shrink-0"
              >
                <AlertTriangle size={10} />
                {row.openDisputeCount > 1
                  ? `${row.openDisputeCount} disputes`
                  : "Disputed"}
              </span>
            ) : null}
          </div>
          <p className="text-[11px] font-bold text-white/60 truncate">
            {row.email} · {row.kidCount}/{maxKidsForPlan(row)} kids
            {row.lifetimeOrgName ? ` · ${row.lifetimeOrgName}` : ""}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/50">LTV</p>
          <p className="text-sm font-black text-white tabular-nums">
            ${(row.ltvCents / 100).toFixed(2)}
          </p>
        </div>
        <ChevronDown
          size={16}
          className={`text-white/50 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {expanded ? (
        <div className="border-t border-white/10 p-4 space-y-4">
          <Details row={row} />
          {action === "none" ? (
            <ActionButtons row={row} onPick={setAction} />
          ) : action === "refund" ? (
            <RefundForm userId={row.id} onCancel={() => setAction("none")} />
          ) : action === "cancel" ? (
            <CancelForm userId={row.id} onCancel={() => setAction("none")} />
          ) : action === "extend" ? (
            <ExtendForm userId={row.id} onCancel={() => setAction("none")} />
          ) : action === "revoke" ? (
            <RevokeLifetimeForm
              userId={row.id}
              orgName={row.lifetimeOrgName}
              onCancel={() => setAction("none")}
            />
          ) : (
            <AdjustCapForm
              userId={row.id}
              currentCap={row.lifetimeMaxKids ?? 20}
              minKids={minKids}
              maxKids={maxKids}
              onCancel={() => setAction("none")}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}

/* --------------------------- Details --------------------------- */

function Details({ row }: { row: CustomerRowData }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
      <DetailRow icon={<Mail size={12} />} label="Email" value={row.email} />
      <DetailRow
        icon={<Calendar size={12} />}
        label={row.plan === "pro-canceled" ? "Access ends" : row.plan === "lifetime" ? "Since" : "Renews"}
        value={
          row.plan === "lifetime"
            ? row.planStartedAt ? formatDate(row.planStartedAt) : "—"
            : row.planExpiresAt ? formatDate(row.planExpiresAt) : "—"
        }
      />
      <DetailRow icon={<Users size={12} />} label="Kids" value={`${row.kidCount} of ${maxKidsForPlan(row)}`} />
      {row.stripeCustomerId ? (
        <DetailRow
          icon={<DollarSign size={12} />}
          label="Stripe Customer"
          value={row.stripeCustomerId}
        />
      ) : null}
      {row.plan === "lifetime" && row.lifetimeOrgName ? (
        <div className="sm:col-span-2 mt-1 rounded-xl bg-[#FFD93D]/10 border border-[#FFD93D]/25 p-2.5">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD93D] mb-1">
            <Building2 size={11} className="inline mr-1" />
            Institution
          </p>
          <p className="text-xs font-bold text-white/90">
            {row.lifetimeOrgName} ({row.lifetimeOrgType ?? "unknown"})
          </p>
        </div>
      ) : null}
    </dl>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/50 mb-0.5">
        {icon}
        {label}
      </dt>
      <dd className="text-xs font-bold text-white/90 break-all">{value}</dd>
    </div>
  );
}

/* --------------------------- Action buttons --------------------------- */

function ActionButtons({
  row,
  onPick,
}: {
  row: CustomerRowData;
  onPick: (a: Action) => void;
}) {
  const hasSubscription = !!row.stripeSubscriptionId && row.plan !== "pro-canceled";
  const hasStripe = !!row.stripeCustomerId;
  const isLifetime = row.plan === "lifetime";

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <button
        type="button"
        onClick={() => onPick("refund")}
        disabled={!hasStripe}
        title={!hasStripe ? "No Stripe customer" : undefined}
        className={btn("emerald", !hasStripe)}
      >
        <RotateCcw size={13} />
        Refund
      </button>
      <button
        type="button"
        onClick={() => onPick("cancel")}
        disabled={!hasSubscription}
        title={!hasSubscription ? "No active subscription" : undefined}
        className={btn("rose", !hasSubscription)}
      >
        <XCircle size={13} />
        Cancel sub
      </button>
      <button
        type="button"
        onClick={() => onPick("extend")}
        disabled={row.plan === "free" || isLifetime}
        title={isLifetime ? "Lifetime never expires" : undefined}
        className={btn("blue", row.plan === "free" || isLifetime)}
      >
        <Clock size={13} />
        Extend expiry
      </button>
      {isLifetime ? (
        <>
          <button
            type="button"
            onClick={() => onPick("cap")}
            className={btn("amber", false)}
          >
            <Users size={13} />
            Adjust kid cap
          </button>
          {/* Lifetime has no Stripe subscription, so "Cancel sub" can't
              touch it. This is the only way to remove Lifetime access. */}
          <button
            type="button"
            onClick={() => onPick("revoke")}
            className="inline-flex items-center gap-1.5 bg-white/8 border border-[#E96479]/30 text-[#F5A5B4] hover:bg-[#E96479]/15 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all whitespace-nowrap"
          >
            <Ban size={13} />
            Revoke Lifetime
          </button>
        </>
      ) : null}
    </div>
  );
}

/* --------------------------- Refund form --------------------------- */

function RefundForm({ userId, onCancel }: { userId: string; onCancel: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState<"" | "requested_by_customer" | "duplicate" | "fraudulent">("requested_by_customer");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    if (!note.trim()) {
      setErr("Audit note is required.");
      return;
    }
    const parsed = amount.trim() ? Math.round(parseFloat(amount) * 100) : undefined;
    if (amount.trim() && (!Number.isFinite(parsed) || (parsed as number) <= 0)) {
      setErr("Amount must be a positive number, or empty for full refund.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/customers/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          amountCents: parsed,
          reason: reason || undefined,
          note: note.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        refundedAmountCents?: number;
        downgraded?: boolean;
      };
      if (!res.ok) {
        setErr(data.error ?? "Refund failed.");
        return;
      }
      setResult(
        `Refunded $${((data.refundedAmountCents ?? 0) / 100).toFixed(2)}${data.downgraded ? " — user downgraded to free" : ""}.`,
      );
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className={formClass}>
      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
        Refund the customer&apos;s latest charge
      </p>
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className={labelClass}>Amount (USD)</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Empty = full refund"
            className={inputClass}
          />
        </label>
        <label>
          <span className={labelClass}>Reason</span>
          <select value={reason} onChange={(e) => setReason(e.target.value as typeof reason)} className={inputClass}>
            <option value="requested_by_customer">Requested by customer</option>
            <option value="duplicate">Duplicate</option>
            <option value="fraudulent">Fraudulent</option>
            <option value="">Unspecified</option>
          </select>
        </label>
      </div>
      <label className="block">
        <span className={labelClass}>Audit note (required)</span>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} />
      </label>
      {err ? <p className={errText}>{err}</p> : null}
      {result ? <p className="text-xs font-bold text-emerald-300">{result}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={submitBtn("emerald")}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
          {pending ? "Refunding…" : "Confirm refund"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* --------------------------- Cancel form --------------------------- */

function CancelForm({ userId, onCancel }: { userId: string; onCancel: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [when, setWhen] = useState<"now" | "period_end">("period_end");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    if (!note.trim()) {
      setErr("Audit note is required.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/customers/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, when, note: note.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Cancel failed.");
        return;
      }
      setResult(
        when === "period_end"
          ? "Canceled at period end. Access continues until expiry."
          : "Canceled immediately.",
      );
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className={formClass}>
      <p className="text-[10px] font-black uppercase tracking-widest text-[#F87171]">
        Cancel this subscription
      </p>
      <fieldset className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="when"
            value="period_end"
            checked={when === "period_end"}
            onChange={() => setWhen("period_end")}
            className="accent-[#FFD93D]"
          />
          <span className="text-xs font-bold text-white/85">
            At period end — keep access until expiry <span className="text-white/50">(recommended)</span>
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="when"
            value="now"
            checked={when === "now"}
            onChange={() => setWhen("now")}
            className="accent-[#FFD93D]"
          />
          <span className="text-xs font-bold text-white/85">
            Immediate — revoke access now
          </span>
        </label>
      </fieldset>
      <label className="block">
        <span className={labelClass}>Audit note (required)</span>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} />
      </label>
      {err ? <p className={errText}>{err}</p> : null}
      {result ? <p className="text-xs font-bold text-emerald-300">{result}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={submitBtn("rose")}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <XCircle size={13} />}
          {pending ? "Canceling…" : "Confirm cancel"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* --------------------------- Extend form --------------------------- */

function ExtendForm({ userId, onCancel }: { userId: string; onCancel: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [days, setDays] = useState("7");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    if (!note.trim()) {
      setErr("Audit note is required.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/customers/extend-expiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, days: Number(days), note: note.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        newExpiresAt?: string;
      };
      if (!res.ok) {
        setErr(data.error ?? "Extend failed.");
        return;
      }
      setResult(`New expiry: ${data.newExpiresAt ? formatDate(data.newExpiresAt) : "updated"}.`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className={formClass}>
      <p className="text-[10px] font-black uppercase tracking-widest text-blue-300">
        Extend or shorten this user&apos;s expiry
      </p>
      <label className="block max-w-[8rem]">
        <span className={labelClass}>Days (±)</span>
        <input
          type="number"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className={inputClass}
          placeholder="e.g. 7 or -3"
        />
      </label>
      <label className="block">
        <span className={labelClass}>Audit note (required)</span>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={textareaClass}
          placeholder="e.g. 3-day comp for the July 4 outage"
        />
      </label>
      {err ? <p className={errText}>{err}</p> : null}
      {result ? <p className="text-xs font-bold text-emerald-300">{result}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={submitBtn("blue")}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
          {pending ? "Updating…" : "Confirm"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* --------------------------- Adjust cap form --------------------------- */

/* --------------------------- Revoke Lifetime --------------------------- */

/**
 * The only way to remove Lifetime access. "Cancel subscription" can't
 * do it — Lifetime users have no `stripeSubscriptionId`, so that route
 * 400s. Hits /api/admin/lifetime/revoke with a bare userId (no request
 * id needed, which covers ad-hoc admin grants too).
 *
 * Removes access only. Refunds stay a separate, explicit action.
 */
function RevokeLifetimeForm({
  userId,
  orgName,
  onCancel,
}: {
  userId: string;
  orgName: string | null;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [err, setErr] = useState<string | null>(null);

  // Typed confirmation — this is destructive and has no undo button.
  const CONFIRM_WORD = "REVOKE";
  const confirmed = confirmText.trim().toUpperCase() === CONFIRM_WORD;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!note.trim()) {
      setErr("An audit note is required.");
      return;
    }
    if (!confirmed) {
      setErr(`Type ${CONFIRM_WORD} to confirm.`);
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/lifetime/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, note: note.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Revoke failed.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-xl bg-[#E96479]/10 border border-[#E96479]/25 p-3 space-y-3"
    >
      <p className="text-[10px] font-black uppercase tracking-widest text-[#F5A5B4]">
        Revoke Lifetime{orgName ? ` — ${orgName}` : ""}
      </p>
      <p className="text-[11px] font-bold text-white/70 leading-snug">
        Drops this account to the <strong className="text-white/90">Free plan</strong> —
        1 kid profile, 5 stories/month, Pro modules locked. Kids&apos; progress,
        stories, and profiles are preserved.
        <br />
        <strong className="text-white/90">No refund is issued.</strong> Use the
        Refund action separately if money should be returned.
      </p>

      <label className="block">
        <span className={labelClass}>Reason (required for audit)</span>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={textareaClass}
          placeholder="e.g. Contract ended — school did not renew for 2027"
          required
        />
      </label>

      <label className="block max-w-48">
        <span className={labelClass}>Type {CONFIRM_WORD} to confirm</span>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className={inputClass}
          placeholder={CONFIRM_WORD}
          autoComplete="off"
        />
      </label>

      {err ? <p className={errText}>{err}</p> : null}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending || !confirmed}
          className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D9536C] text-white px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Ban size={13} />}
          {pending ? "Revoking…" : "Confirm revoke"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function AdjustCapForm({
  userId,
  currentCap,
  minKids,
  maxKids,
  onCancel,
}: {
  userId: string;
  currentCap: number;
  minKids: number;
  maxKids: number;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [newCap, setNewCap] = useState(String(currentCap));
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    if (!note.trim()) {
      setErr("Audit note is required.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/customers/adjust-kid-cap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, newCap: Number(newCap), note: note.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        newCap?: number;
        previousCap?: number | null;
        currentKidCount?: number;
      };
      if (!res.ok) {
        setErr(data.error ?? "Adjust failed.");
        return;
      }
      setResult(`Cap updated: ${data.previousCap ?? "—"} → ${data.newCap}.`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className={formClass}>
      <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD93D]">
        Adjust institutional kid cap (currently {currentCap})
      </p>
      <label className="block max-w-[8rem]">
        <span className={labelClass}>New cap</span>
        <input
          type="number"
          min={minKids}
          max={maxKids}
          value={newCap}
          onChange={(e) => setNewCap(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className={labelClass}>Reason (required)</span>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={textareaClass}
          placeholder="e.g. Institution expanded — added Grade 3 class"
        />
      </label>
      {err ? <p className={errText}>{err}</p> : null}
      {result ? <p className="text-xs font-bold text-emerald-300">{result}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={submitBtn("amber")}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
          {pending ? "Updating…" : "Confirm"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* --------------------------- Helpers --------------------------- */

function PlanBadge({ plan, status }: { plan: string; status: string }) {
  const styles: Record<string, string> = {
    "pro-monthly": "bg-emerald-500/15 text-emerald-200 border-emerald-400/25",
    "pro-onetime": "bg-blue-500/15 text-blue-200 border-blue-400/25",
    "pro-canceled": "bg-amber-500/15 text-amber-200 border-amber-400/25",
    lifetime: "bg-[#FFD93D]/15 text-[#FFF7D6] border-[#FFD93D]/25",
    free: "bg-white/8 text-white/60 border-white/12",
  };
  const label = plan === "pro-monthly" ? "Pro Monthly"
    : plan === "pro-onetime" ? "Pro One-Time"
    : plan === "pro-canceled" ? `Canceling ${status !== "canceled" ? `(${status})` : ""}`
    : plan === "lifetime" ? "Lifetime"
    : plan;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${styles[plan] ?? styles.free}`}>
      {label}
    </span>
  );
}

function planBadgeClasses(plan: string): string {
  if (plan === "lifetime") return "bg-[#FFD93D]/20 text-[#FFD93D] border-[#FFD93D]/30";
  if (plan === "pro-monthly" || plan === "pro-onetime") return "bg-emerald-500/20 text-emerald-300 border-emerald-400/30";
  if (plan === "pro-canceled") return "bg-amber-500/20 text-amber-300 border-amber-400/30";
  return "bg-white/10 text-white/60 border-white/15";
}

function maxKidsForPlan(row: CustomerRowData): number {
  if (row.plan === "lifetime") return row.lifetimeMaxKids ?? 20;
  if (row.plan === "free") return 1;
  return 5;
}

function formatDate(d: string | Date): string {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* --------------------------- Styles --------------------------- */

const formClass = "rounded-xl bg-white/5 border border-white/10 p-3 space-y-3";
const labelClass = "block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1";
const inputClass = "w-full bg-white/5 border border-white/15 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFD93D]/50";
const textareaClass = inputClass + " resize-y min-h-[3.5rem]";
const errText = "text-xs font-bold text-[#F87171]";
const ghostBtn = "inline-flex items-center gap-1.5 bg-white/8 hover:bg-white/15 text-white/85 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60";

function btn(tone: "emerald" | "rose" | "amber" | "blue", disabled: boolean): string {
  const tones = {
    emerald: "bg-emerald-500 hover:bg-emerald-600 text-white",
    rose: "bg-[#E96479] hover:bg-[#D9536C] text-white",
    amber: "bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740]",
    blue: "bg-blue-500 hover:bg-blue-600 text-white",
  };
  return `inline-flex items-center gap-1.5 ${tones[tone]} px-4 py-2 rounded-xl font-black text-xs transition-all whitespace-nowrap ${disabled ? "opacity-40 cursor-not-allowed" : "active:scale-95"}`;
}

function submitBtn(tone: "emerald" | "rose" | "amber" | "blue"): string {
  return btn(tone, false) + " disabled:opacity-60 disabled:cursor-not-allowed";
}
