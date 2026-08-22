"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";

/**
 * ApplyForm — client-side form that submits to POST /api/lifetime/request.
 *
 * Validation is deliberately light on the client (required attributes
 * + type=email + min/max on the number input); the API is the
 * authoritative validator so the UI is intentionally lenient. On
 * server error we surface the message; on success we push to
 * /institutions/thanks?ref=<id> so the user has something to quote.
 */

const ORG_TYPES = [
  { value: "school", label: "School" },
  { value: "madrasa", label: "Madrasa" },
  { value: "family", label: "Extended family" },
  { value: "other", label: "Other" },
];

interface FieldsState {
  organizationName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  orgType: string;
  requestedKidCount: string;
  useCase: string;
  websiteOrSocial: string;
}

const EMPTY: FieldsState = {
  organizationName: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  orgType: "school",
  requestedKidCount: "5",
  useCase: "",
  websiteOrSocial: "",
};

export default function ApplyForm({
  minKids,
  maxKids,
}: {
  /** Mirrors the server-side kid bounds so the form can't accept a
      count the admin would then be unable to approve. */
  minKids: number;
  maxKids: number;
}) {
  const router = useRouter();
  const [fields, setFields] = useState<FieldsState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FieldsState>(key: K, value: FieldsState[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/lifetime/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          requestedKidCount: Number(fields.requestedKidCount),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        reference?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong — please try again.");
        return;
      }
      // Push to the thanks page with the reference id
      router.push(
        `/institutions/thanks?ref=${encodeURIComponent(data.reference ?? "")}`,
      );
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Organization name" required>
          <input
            type="text"
            required
            maxLength={200}
            value={fields.organizationName}
            onChange={(e) => update("organizationName", e.target.value)}
            placeholder="e.g. Al-Hidayah Academy"
            className={inputClass}
          />
        </Field>

        <Field label="Organization type" required>
          <select
            required
            value={fields.orgType}
            onChange={(e) => update("orgType", e.target.value)}
            className={inputClass}
          >
            {ORG_TYPES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Your name" required>
          <input
            type="text"
            required
            maxLength={200}
            value={fields.contactName}
            onChange={(e) => update("contactName", e.target.value)}
            placeholder="e.g. Ayesha Rahman"
            className={inputClass}
          />
        </Field>

        <Field label="Contact email" required>
          <input
            type="email"
            required
            maxLength={320}
            value={fields.contactEmail}
            onChange={(e) => update("contactEmail", e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </Field>

        <Field label="Phone (optional)">
          <input
            type="tel"
            maxLength={40}
            value={fields.contactPhone}
            onChange={(e) => update("contactPhone", e.target.value)}
            placeholder="+92 300 1234567"
            className={inputClass}
          />
        </Field>

        <Field
          label="Expected kid count"
          required
          hint={`${minKids}–${maxKids} profiles`}
        >
          <input
            type="number"
            min={minKids}
            max={maxKids}
            required
            value={fields.requestedKidCount}
            onChange={(e) => update("requestedKidCount", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Website or social handle (optional)" hint="Helps us verify your organization">
        <input
          type="text"
          maxLength={500}
          value={fields.websiteOrSocial}
          onChange={(e) => update("websiteOrSocial", e.target.value)}
          placeholder="alhidayah.edu.pk / @alhidayah_academy"
          className={inputClass}
        />
      </Field>

      <Field label="How will you use WonderTales?" hint="A sentence or two is plenty">
        <textarea
          maxLength={4000}
          rows={4}
          value={fields.useCase}
          onChange={(e) => update("useCase", e.target.value)}
          placeholder="e.g. We teach ages 4–8 in classes of 12. Want to use the Islamic + Urdu tracks during our morning circle."
          className={`${inputClass} resize-y min-h-[6rem]`}
        />
      </Field>

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-[#E96479]/10 border border-[#E96479]/30 text-[#B91C4A] text-sm font-bold px-4 py-3"
        >
          {error}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 pt-2">
        <p className="text-xs font-bold text-[#3D3548]/55 leading-snug">
          By submitting, you agree we may contact you about your request.
          We&apos;ll reply within 2 business days.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2D2740] text-[#FFD93D] px-6 py-3 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send size={14} />
              Submit request
            </>
          )}
        </button>
      </div>
    </form>
  );
}

/* --------------------------- Field wrapper --------------------------- */

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-black uppercase tracking-widest text-[#3D3548] mb-1.5">
        {label}
        {required ? <span className="text-[#E96479] ml-0.5">*</span> : null}
      </span>
      {children}
      {hint ? (
        <span className="block mt-1 text-[11px] font-bold text-[#3D3548]/55">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

const inputClass =
  "w-full bg-white border border-[#3D3548]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#3D3548] font-bold placeholder:text-[#3D3548]/35 focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 transition-all";
