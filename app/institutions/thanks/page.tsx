import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { CheckCircle2, Mail, ArrowRight } from "lucide-react";
import ThanksReference from "./ThanksReference";

export const metadata: Metadata = {
  title: "Request received · WonderTales",
  robots: { index: false, follow: false },
};

/**
 * /institutions/thanks?ref=<mongoObjectId>
 *
 * Landing page shown after a successful /api/lifetime/request POST.
 * Displays a reference ID the applicant can quote if they follow up.
 * The `?ref=` param is Suspense-wrapped because useSearchParams()
 * needs a boundary in the app router.
 */
export default async function ThanksPage() {
  // The institutions form is public — a school admin with no account can
  // land here. Sending everyone to /parent/dashboard would bounce those
  // applicants straight into a login redirect, so the exit link follows
  // whoever is actually signed in.
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;
  const backHref =
    role === "parent"
      ? "/parent/dashboard"
      : role === "admin"
        ? "/admin/billing/requests"
        : role === "child"
          ? "/child/dashboard"
          : "/";
  const backLabel =
    role === "parent" || role === "child"
      ? "Back to dashboard"
      : role === "admin"
        ? "Back to requests"
        : "Back to WonderTales";

  return (
    <div className="min-h-screen bg-[#F4F1EC] py-16 px-4 flex items-center justify-center">
      <div className="max-w-lg text-center">
        <span
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500 text-white shadow-lg mb-5"
          aria-hidden
        >
          <CheckCircle2 size={30} />
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
          Request received.
        </h1>
        <p className="mt-3 text-sm sm:text-base font-bold text-[#3D3548]/75 leading-relaxed">
          Thanks for reaching out. Our team reviews every application
          personally — you&apos;ll hear back within{" "}
          <span className="text-[#3D3548]">2 business days</span>.
        </p>

        <div className="mt-6 rounded-2xl border border-[#3D3548]/15 bg-white p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#3D3548]/55 mb-1">
            Reference number
          </p>
          <Suspense
            fallback={
              <p className="text-xs font-mono text-[#3D3548]/40">Loading…</p>
            }
          >
            <ThanksReference />
          </Suspense>
          <p className="mt-2 text-[11px] font-bold text-[#3D3548]/55 leading-snug">
            Keep this handy if you need to follow up.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-[#3D3548]/70">
          <Mail size={13} className="text-[#7C3AED]" />
          <span>Check your inbox for a confirmation email.</span>
        </div>

        <Link
          href={backHref}
          className="mt-8 inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2D2740] text-white px-5 py-2.5 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          {backLabel} <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}
