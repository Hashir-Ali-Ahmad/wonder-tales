"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Building2,
  Mail,
  Phone,
  Users,
  Globe,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  Ban,
} from "lucide-react";

/**
 * LifetimeRequestRow — collapsible row on the /admin/billing/requests
 * queue. Handles the three admin actions inline:
 *
 *   • Approve — opens amount+kids form → POST /api/admin/lifetime/approve
 *     → returns payment link → we surface it inline so admin can copy it
 *     into an email
 *   • Deny — reason dropdown + optional note → POST /api/admin/lifetime/deny
 *   • Grant — kids + note → POST /api/admin/lifetime/grant
 *
 * All actions refresh the page on success (via router.refresh) so the
 * server-rendered queue re-loads with the new status. useTransition
 * keeps the UI responsive during the round-trip.
 */

type Status = "pending" | "approved" | "denied" | "paid" | "expired";
type OrgType = "school" | "madrasa" | "family" | "other";

interface Request {
  id: string;
  organizationName: string;
  orgType: OrgType;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  requestedKidCount: number;
  useCase: string | null;
  websiteOrSocial: string | null;
  status: Status;
  approvedAmountCents: number | null;
  approvedCurrency: string | null;
  approvedKidCount: number | null;
  paymentLinkUrl: string | null;
  paymentLinkExpiresAt: string | null;
  denialReason: string | null;
  reviewNote: string | null;
  createdAt: string;
}

type Action = "none" | "approve" | "deny" | "grant" | "revoke";

const DENIAL_REASONS = [
  { value: "unable_to_verify", label: "Unable to verify organization" },
  { value: "cannot_accommodate_scale", label: "Cannot accommodate at this scale" },
  { value: "does_not_meet_criteria", label: "Doesn't meet institutional criteria" },
  { value: "duplicate_request", label: "Duplicate of another request" },
  { value: "other", label: "Other (add note below)" },
];

export default function LifetimeRequestRow({
  request,
  minKids,
  maxKids,
}: {
  request: Request;
  /** Mirrors the server-side floor/ceiling from AppSettings so the form
      can't offer a value the API will reject. */
  minKids: number;
  maxKids: number;
}) {
  const [expanded, setExpanded] = useState(request.status === "pending");
  const [action, setAction] = useState<Action>("none");

  return (
    <div
      className="rounded-2xl border border-white/10 overflow-hidden"
      style={{ backgroundColor: "rgba(45, 39, 64, 0.7)" }}
    >
      {/* Header row (always visible) */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
      >
        <span
          className="w-9 h-9 rounded-xl bg-[#7C3AED]/20 text-[#C4B5FD] border border-[#7C3AED]/30 flex items-center justify-center shrink-0"
          aria-hidden
        >
          <Building2 size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-black text-white text-sm truncate">
              {request.organizationName}
            </p>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/50">
              {request.orgType}
            </span>
          </div>
          <p className="text-[11px] font-bold text-white/60 truncate">
            {request.contactName} · {request.contactEmail} · {request.requestedKidCount} {request.requestedKidCount === 1 ? "kid" : "kids"}
          </p>
        </div>
        <StatusBadge status={request.status} />
        <ChevronDown
          size={16}
          className={`text-white/50 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {/* Expanded body */}
      {expanded ? (
        <div className="border-t border-white/10 p-4 space-y-4">
          <RequestDetails request={request} />

          {request.status === "pending" ? (
            <ActionBar
              currentAction={action}
              onChange={setAction}
              requestId={request.id}
              contactEmail={request.contactEmail}
              requestedKidCount={request.requestedKidCount}
              minKids={minKids}
              maxKids={maxKids}
            />
          ) : null}

          {request.paymentLinkUrl ? (
            <PaymentLinkCard
              url={request.paymentLinkUrl}
              expiresAt={request.paymentLinkExpiresAt}
            />
          ) : null}

          {/* Revoke — the counterpart to approve/grant. Two distinct
              cases, both handled by /api/admin/lifetime/revoke:
                • approved (unpaid) → kill the outstanding payment link
                • paid              → strip Lifetime off the linked user */}
          {request.status === "approved" || request.status === "paid" ? (
            action === "revoke" ? (
              <RevokeForm
                requestId={request.id}
                mode={request.status === "approved" ? "link" : "lifetime"}
                onCancel={() => setAction("none")}
              />
            ) : (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setAction("revoke")}
                  className="inline-flex items-center gap-1.5 bg-white/8 border border-[#E96479]/30 text-[#F5A5B4] hover:bg-[#E96479]/15 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all"
                >
                  <Ban size={13} />
                  {request.status === "approved"
                    ? "Revoke payment link"
                    : "Revoke Lifetime access"}
                </button>
              </div>
            )
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* --------------------------- Details --------------------------- */

function RequestDetails({ request }: { request: Request }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
      <DetailRow icon={<Mail size={12} />} label="Email" value={request.contactEmail} />
      {request.contactPhone ? (
        <DetailRow icon={<Phone size={12} />} label="Phone" value={request.contactPhone} />
      ) : null}
      <DetailRow icon={<Users size={12} />} label="Requested" value={`${request.requestedKidCount} kids`} />
      {request.websiteOrSocial ? (
        <DetailRow icon={<Globe size={12} />} label="Website" value={request.websiteOrSocial} />
      ) : null}
      {request.useCase ? (
        <div className="sm:col-span-2 mt-2">
          <dt className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-1">
            Use case
          </dt>
          <dd className="text-xs font-bold text-white/85 leading-relaxed whitespace-pre-wrap">
            {request.useCase}
          </dd>
        </div>
      ) : null}
      {request.reviewNote ? (
        <div className="sm:col-span-2 mt-1">
          <dt className="text-[10px] font-black uppercase tracking-widest text-[#FFD93D] mb-1">
            Internal note
          </dt>
          <dd className="text-xs font-bold text-white/75 leading-relaxed whitespace-pre-wrap">
            {request.reviewNote}
          </dd>
        </div>
      ) : null}
      {request.denialReason ? (
        <div className="sm:col-span-2 mt-1">
          <dt className="text-[10px] font-black uppercase tracking-widest text-[#F87171] mb-1">
            Denial reason
          </dt>
          <dd className="text-xs font-bold text-white/85">{request.denialReason}</dd>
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

/* --------------------------- Action bar --------------------------- */

function ActionBar({
  currentAction,
  onChange,
  requestId,
  contactEmail,
  requestedKidCount,
  minKids,
  maxKids,
}: {
  currentAction: Action;
  onChange: (a: Action) => void;
  requestId: string;
  contactEmail: string;
  requestedKidCount: number;
  minKids: number;
  maxKids: number;
}) {
  if (currentAction === "none") {
    return (
      // Approve is the primary path — it issues a PAID link. Grant is a
      // rare exception that hands over a paid plan for free, so it must
      // not sit next to Approve wearing the same bright gold. It's
      // demoted to a quiet link past a divider, and its form requires a
      // typed confirmation before it fires.
      <div className="flex flex-wrap items-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => onChange("approve")}
          className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all"
        >
          <CheckCircle2 size={13} />
          Approve &amp; send payment link
        </button>
        <button
          type="button"
          onClick={() => onChange("deny")}
          className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all"
        >
          <XCircle size={13} />
          Deny
        </button>

        <span className="h-5 w-px bg-white/15 mx-1 hidden sm:block" aria-hidden />

        <button
          type="button"
          onClick={() => onChange("grant")}
          title="Hands over a paid plan at no charge — partners, demos, and comps only"
          className="inline-flex items-center gap-1.5 text-white/60 hover:text-[#FFD93D] underline decoration-white/25 underline-offset-4 hover:decoration-[#FFD93D] px-1 py-2 font-bold text-xs transition-colors"
        >
          <Sparkles size={12} />
          Grant free (no payment)
        </button>
      </div>
    );
  }

  if (currentAction === "approve") {
    return <ApproveForm requestId={requestId} contactEmail={contactEmail} requestedKidCount={requestedKidCount} minKids={minKids} maxKids={maxKids} onCancel={() => onChange("none")} />;
  }
  if (currentAction === "deny") {
    return <DenyForm requestId={requestId} onCancel={() => onChange("none")} />;
  }
  return <GrantForm requestId={requestId} requestedKidCount={requestedKidCount} minKids={minKids} maxKids={maxKids} onCancel={() => onChange("none")} />;
}

/* --------------------------- Approve form --------------------------- */

function ApproveForm({
  requestId,
  contactEmail,
  requestedKidCount,
  minKids,
  maxKids,
  onCancel,
}: {
  requestId: string;
  contactEmail: string;
  requestedKidCount: number;
  minKids: number;
  maxKids: number;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState("99");
  const [kids, setKids] = useState(String(Math.max(requestedKidCount, minKids)));
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const amountCents = Math.round(parseFloat(amount) * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      setErr("Enter a valid amount.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/lifetime/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          approvedAmountCents: amountCents,
          approvedKidCount: Number(kids),
          note: note || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Approve failed.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
        Approve — generates a USD payment link emailed to {contactEmail}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Amount (USD)</span>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/50 font-black text-sm">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputClass + " pl-5"}
            />
          </div>
        </label>
        <label>
          <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Kids cap</span>
          <input type="number" min={minKids} max={maxKids} value={kids} onChange={(e) => setKids(e.target.value)} className={inputClass} />
        </label>
      </div>
      <label className="block">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Internal note (optional)</span>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} placeholder="Context for the audit log…" />
      </label>
      {err ? <p className="text-xs font-bold text-[#F87171]">{err}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
          {pending ? "Creating link…" : "Approve & generate link"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}

/* --------------------------- Deny form --------------------------- */

function DenyForm({ requestId, onCancel }: { requestId: string; onCancel: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [reason, setReason] = useState(DENIAL_REASONS[0].value);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    startTransition(async () => {
      const res = await fetch("/api/admin/lifetime/deny", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, denialReason: reason, note: note || undefined }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Deny failed.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#F87171]">
        Deny this request
      </p>
      <label className="block">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Reason</span>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className={selectClass}>
          {DENIAL_REASONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Internal note (optional)</span>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={textareaClass} />
      </label>
      {err ? <p className="text-xs font-bold text-[#F87171]">{err}</p> : null}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D9536C] text-white px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60">
          {pending ? <Loader2 size={13} className="animate-spin" /> : <XCircle size={13} />}
          {pending ? "Denying…" : "Confirm deny"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}

/* --------------------------- Grant form --------------------------- */

function GrantForm({
  requestId,
  requestedKidCount,
  minKids,
  maxKids,
  onCancel,
}: {
  requestId: string;
  requestedKidCount: number;
  minKids: number;
  maxKids: number;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [kids, setKids] = useState(String(Math.max(requestedKidCount, minKids)));
  const [note, setNote] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [err, setErr] = useState<string | null>(null);

  // Typed confirmation. Granting hands over a paid plan for free and
  // there's no "undo" beyond a separate revoke, so it shouldn't be
  // reachable by two stray clicks.
  const CONFIRM_WORD = "GRANT";
  const confirmed = confirmText.trim().toUpperCase() === CONFIRM_WORD;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!note.trim()) {
      setErr("An audit note is required for a grant.");
      return;
    }
    if (!confirmed) {
      setErr(`Type ${CONFIRM_WORD} to confirm this free grant.`);
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/lifetime/grant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          approvedKidCount: Number(kids),
          note: note.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Grant failed.");
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 space-y-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">
        Grant Lifetime free — no payment collected
      </p>
      <p className="text-[11px] font-bold text-white/75 leading-snug">
        This activates Lifetime immediately at <strong className="text-white/95">no charge</strong>.
        Nothing is billed and no payment link is sent. For partner
        schools, demos, and support comps only — if this institution
        should pay, close this and use{" "}
        <strong className="text-white/95">Approve &amp; send payment link</strong> instead.
      </p>
      <label className="block max-w-32">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Kids cap</span>
        <input type="number" min={minKids} max={maxKids} value={kids} onChange={(e) => setKids(e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">
          Reason (required for audit)
        </span>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Partner madrasa — approved by CEO on 2026-08-06"
          className={textareaClass}
          required
        />
      </label>
      <label className="block max-w-48">
        <span className="block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">
          Type {CONFIRM_WORD} to confirm
        </span>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className={inputClass}
          placeholder={CONFIRM_WORD}
          autoComplete="off"
        />
      </label>
      {err ? <p className="text-xs font-bold text-[#F87171]">{err}</p> : null}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending || !confirmed}
          className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {pending ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {pending ? "Granting…" : "Confirm free grant"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}

/* --------------------------- Revoke form --------------------------- */

/**
 * Two modes, same endpoint:
 *   • "link"     — request is approved-but-unpaid. Kills the payment
 *                  link and sends the request back to pending or denied.
 *   • "lifetime" — request is paid. Strips Lifetime off the linked user.
 *
 * Never issues a refund. Money movement is a separate decision — the
 * copy says so explicitly so nobody assumes the customer got paid back.
 */
function RevokeForm({
  requestId,
  mode,
  onCancel,
}: {
  requestId: string;
  mode: "link" | "lifetime";
  onCancel: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [backTo, setBackTo] = useState<"pending" | "denied">("pending");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!note.trim()) {
      setErr("An audit note is required to revoke.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/admin/lifetime/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          backTo: mode === "link" ? backTo : undefined,
          note: note.trim(),
        }),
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
        {mode === "link"
          ? "Revoke payment link — applicant can no longer pay"
          : "Revoke Lifetime — user drops to the Free plan"}
      </p>

      {mode === "lifetime" ? (
        <p className="text-[11px] font-bold text-white/70 leading-snug">
          This removes access only. <strong className="text-white/90">No refund is issued.</strong>{" "}
          If money should be returned, use the Refund action on the
          Customers tab afterwards.
        </p>
      ) : null}

      {mode === "link" ? (
        <fieldset className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name={`backTo-${requestId}`}
              checked={backTo === "pending"}
              onChange={() => setBackTo("pending")}
              className="accent-[#FFD93D]"
            />
            <span className="text-xs font-bold text-white/85">
              Back to <strong>pending</strong> — re-review and re-approve later
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name={`backTo-${requestId}`}
              checked={backTo === "denied"}
              onChange={() => setBackTo("denied")}
              className="accent-[#FFD93D]"
            />
            <span className="text-xs font-bold text-white/85">
              Mark <strong>denied</strong> — close it out
            </span>
          </label>
        </fieldset>
      ) : null}

      <label className="block">
        <span className={labelClass}>Reason (required for audit)</span>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={textareaClass}
          placeholder={
            mode === "link"
              ? "e.g. Quote superseded — re-issuing at a new amount"
              : "e.g. Contract terminated by school, effective this term"
          }
          required
        />
      </label>

      {err ? <p className="text-xs font-bold text-[#F87171]">{err}</p> : null}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D9536C] text-white px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60"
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

const labelClass =
  "block text-[10px] font-black uppercase tracking-widest text-white/60 mb-1";

/* --------------------------- Payment link card --------------------------- */

function PaymentLinkCard({ url, expiresAt }: { url: string; expiresAt: string | null }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300 mb-1.5">
        Payment link{expiresAt ? ` · expires ${new Date(expiresAt).toLocaleDateString()}` : ""}
      </p>
      <div className="flex items-center gap-2">
        <input
          readOnly
          value={url}
          className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white/85 focus:outline-none"
        />
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-lg font-black text-[11px] shrink-0"
        >
          <Copy size={12} />
          {copied ? "Copied" : "Copy"}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-lg font-black text-[11px] shrink-0"
        >
          <ExternalLink size={12} />
          Open
        </a>
      </div>
    </div>
  );
}

/* --------------------------- Status badge + styles --------------------------- */

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    pending: "bg-amber-500/15 text-amber-200 border-amber-400/25",
    approved: "bg-emerald-500/15 text-emerald-200 border-emerald-400/25",
    paid: "bg-[#B8860B]/20 text-[#FFF7D6] border-[#FFD93D]/25",
    denied: "bg-[#E96479]/15 text-[#F5A5B4] border-[#E96479]/25",
    expired: "bg-white/8 text-white/55 border-white/12",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

const inputClass =
  "w-full bg-white/5 border border-white/15 text-white text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FFD93D]/50";
const selectClass = inputClass;
const textareaClass = inputClass + " resize-y min-h-[3.5rem]";
const primaryBtn =
  "inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60";
const ghostBtn =
  "inline-flex items-center gap-1.5 bg-white/8 hover:bg-white/15 text-white/85 px-4 py-2 rounded-xl font-black text-xs active:scale-95 transition-all disabled:opacity-60";
