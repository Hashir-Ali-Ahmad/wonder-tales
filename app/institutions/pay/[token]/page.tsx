import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import { getPaymentProvider, hasStripe } from "@/lib/payments";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Complete your Lifetime payment · WonderTales",
  robots: { index: false, follow: false },
};

/**
 * /institutions/pay/[token]
 *
 * The link an approved institution receives by email. It exists because
 * Stripe caps Checkout Session `expires_at` at 24 hours — far too short
 * to mail out as a quote and wait for a finance department.
 *
 * So the emailed URL points here instead. On click we:
 *   1. Look the token up
 *   2. Re-validate status + our own expiry window (14 days by default)
 *   3. Mint a FRESH Stripe Checkout Session (24h is plenty now)
 *   4. Redirect straight to Stripe
 *
 * Every failure mode gets a real explanation rather than a dead link.
 * Revoking is a pure DB flip — no orphaned Stripe objects to clean up.
 */
export default async function InstitutionPayPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  if (!hasStripe()) {
    return (
      <Problem
        icon={<AlertTriangle size={28} />}
        title="Payments are unavailable"
        body="This deployment isn't configured to take payments yet. Please contact us and we'll sort it out."
      />
    );
  }

  await dbConnect();

  // Primary lookup by token. The fallback matches the token inside
  // `paymentLinkUrl` and self-heals the row.
  //
  // Why the fallback exists: Mongoose caches a compiled model across
  // Next.js hot reloads. When `paymentToken` was added to the schema,
  // already-running dev servers kept the OLD schema and silently
  // dropped the field on save — the URL persisted (it's built in JS)
  // but the queryable token didn't, so every emailed link 404'd. The
  // same hazard is documented in app/api/child/route.ts.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let request = (await LifetimeRequest.findOne({ paymentToken: token })) as any;

  if (!request) {
    // Raw driver read — bypasses any stale cached schema entirely.
    const raw = await LifetimeRequest.collection.findOne({
      paymentLinkUrl: { $regex: `${token}$` },
    });
    if (raw) {
      // Backfill so the fast path works from here on.
      await LifetimeRequest.collection.updateOne(
        { _id: raw._id },
        { $set: { paymentToken: token } },
      );
      request = raw;
    }
  }

  if (!request) {
    return (
      <Problem
        icon={<AlertTriangle size={28} />}
        title="This link isn't valid"
        body="We couldn't find a quote for this link. It may have been revoked, or the URL may be incomplete — try copying it from your email again."
      />
    );
  }

  if (request.status === "paid") {
    return (
      <Problem
        tone="ok"
        icon={<CheckCircle2 size={28} />}
        title="Already paid"
        body={`${request.organizationName} is already on the Lifetime plan. Sign in to start adding kid profiles.`}
        cta={{ href: "/auth/signin", label: "Sign in" }}
      />
    );
  }

  if (request.status !== "approved") {
    return (
      <Problem
        icon={<AlertTriangle size={28} />}
        title="This quote is no longer active"
        body="The approval attached to this link was withdrawn or replaced. Reply to our email and we'll re-issue it."
      />
    );
  }

  // Our own expiry window — the whole reason this route exists.
  if (
    request.paymentLinkExpiresAt &&
    request.paymentLinkExpiresAt.getTime() < Date.now()
  ) {
    return (
      <Problem
        icon={<Clock size={28} />}
        title="This quote has expired"
        body={`Quotes stay open until ${request.paymentLinkExpiresAt.toDateString()}. Reply to our approval email and we'll issue a fresh link — the agreed terms still stand.`}
      />
    );
  }

  if (!request.approvedAmountCents || !request.approvedKidCount) {
    return (
      <Problem
        icon={<AlertTriangle size={28} />}
        title="This quote is incomplete"
        body="Something's missing from the approved terms on our side. Please contact us so we can re-issue the link."
      />
    );
  }

  const origin =
    process.env.NEXTAUTH_URL || `http://localhost:${process.env.PORT || 3000}`;

  // Mint the session NOW — Stripe's 24h ceiling is irrelevant because
  // the applicant is standing right here about to pay.
  let checkoutUrl: string;
  try {
    const { url } = await getPaymentProvider(
      (request.approvedCurrency ?? "USD") as "USD",
    ).createCheckoutSession({
      sku: "pro-onetime-usd", // interface requirement; unused when amountCents is set
      amountCents: request.approvedAmountCents,
      currency: (request.approvedCurrency ?? "USD") as "USD",
      mode: "payment",
      successUrl: `${origin}/parent/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/institutions/pay/${token}`,
      customerEmail: request.contactEmail,
      metadata: {
        lifetimeRequestId: String(request._id),
        approvedKidCount: String(request.approvedKidCount),
        orgName: request.organizationName,
        orgType: request.orgType,
        productName: `WonderTales Lifetime — ${request.organizationName}`,
      },
    });
    checkoutUrl = url;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[institutions/pay] Stripe error:", err);
    return (
      <Problem
        icon={<AlertTriangle size={28} />}
        title="Couldn't open checkout"
        body="Stripe didn't accept the request. This is on us — please try again in a minute, or reply to our email and we'll help."
      />
    );
  }

  redirect(checkoutUrl);
}

/* --------------------------- Problem screen --------------------------- */

function Problem({
  icon,
  title,
  body,
  tone = "warn",
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  tone?: "warn" | "ok";
  cta?: { href: string; label: string };
}) {
  return (
    <div className="min-h-screen bg-[#F4F1EC] flex items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <span
          className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl shadow-lg mb-5 ${
            tone === "ok"
              ? "bg-emerald-500 text-white"
              : "bg-[#3D3548] text-[#FFD93D]"
          }`}
          aria-hidden
        >
          {icon}
        </span>
        <h1 className="text-2xl font-black text-[#3D3548] leading-tight">
          {title}
        </h1>
        <p className="mt-3 text-sm font-bold text-[#3D3548]/75 leading-relaxed">
          {body}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {cta ? (
            <Link
              href={cta.href}
              className="inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2D2740] text-white px-5 py-2.5 rounded-2xl font-black text-sm active:scale-95 transition-all"
            >
              {cta.label} <ArrowRight size={13} />
            </Link>
          ) : null}
          <Link
            href="/institutions/apply"
            className="inline-flex items-center gap-2 bg-white border border-[#3D3548]/20 text-[#3D3548] hover:bg-[#3D3548]/5 px-5 py-2.5 rounded-2xl font-black text-sm active:scale-95 transition-all"
          >
            Institutions
          </Link>
        </div>
      </div>
    </div>
  );
}
