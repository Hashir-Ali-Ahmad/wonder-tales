import type { Metadata } from "next";
import Link from "next/link";
import { Building2, ArrowLeft } from "lucide-react";
import ApplyForm from "./ApplyForm";
import { getSystemSettings } from "@/lib/system-settings";

export const metadata: Metadata = {
  title: "Institutional Lifetime · WonderTales",
  description:
    "Apply for a Lifetime plan for your school, madrasa or extended family. Custom pricing, 8 to 20 kid profiles, priority support.",
};

/**
 * /institutions/apply
 *
 * Public marketing + form page for institutional Lifetime purchases.
 * See freeVSpro.md §6 for the full flow. This is the entry point —
 * user fills the form → POST /api/lifetime/request → we take them to
 * /institutions/thanks with a reference id.
 *
 * The form itself is a client island; everything around it is
 * server-rendered static.
 */
export default async function InstitutionsApplyPage() {
  // The kid floor/ceiling are admin-editable, and the approve/grant
  // routes enforce them. Reading them here keeps the public form from
  // accepting a count no admin could ever approve.
  const settings = await getSystemSettings();
  return (
    <div className="min-h-screen bg-[#F4F1EC] py-10 px-4 sm:py-16">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#3D3548]/70 hover:text-[#3D3548] mb-6"
        >
          <ArrowLeft size={12} />
          Back to plans
        </Link>

        <div className="text-center mb-8">
          <span
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#3D3548] text-[#FFD93D] shadow-lg mb-4"
            aria-hidden
          >
            <Building2 size={26} />
          </span>
          <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#7C3AED] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" aria-hidden />
            Institutional Lifetime
          </p>
          <h1 className="text-2xl sm:text-4xl font-black text-[#3D3548] leading-tight">
            Bring WonderTales to your{" "}
            <span className="text-[#E96479]">school</span>,{" "}
            <span className="text-[#7C3AED]">madrasa</span>, or{" "}
            <span className="text-[#059669]">family</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base font-bold text-[#3D3548]/75 max-w-lg mx-auto leading-relaxed">
            Tell us a little about your setup. Our team reviews every
            request personally and gets back to you within{" "}
            <span className="text-[#3D3548]">2 business days</span>.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-[#3D3548]/10 p-6 sm:p-8">
          <ApplyForm
            minKids={settings.lifetimeMinKids}
            maxKids={settings.lifetimeMaxKids}
          />
        </div>

        <ValuesGrid />
      </div>
    </div>
  );
}

/* --------------------------- Value props --------------------------- */

function ValuesGrid() {
  return (
    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      <ValueTile
        title="8 to 20 kids"
        body="Per-institution kid cap set at approval time."
      />
      <ValueTile
        title="Never expires"
        body="One payment, permanent access. No monthly renewals."
      />
      <ValueTile
        title="Custom onboarding"
        body="24h email support + priority training for teachers."
      />
    </div>
  );
}

function ValueTile({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-white/70 border border-[#3D3548]/10 p-4">
      <p className="text-xs font-black uppercase tracking-widest text-[#7C3AED] mb-1">
        {title}
      </p>
      <p className="text-xs font-bold text-[#3D3548]/70 leading-snug">{body}</p>
    </div>
  );
}
