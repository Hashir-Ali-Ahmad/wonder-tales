import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import { getPaymentProvider, hasStripe } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/portal
 *
 * Creates a Stripe Customer Portal session and returns its URL.
 *
 * The Portal is Stripe's hosted self-service surface — the user can:
 *   • Update payment method
 *   • Cancel subscription (subject to our configured cancel behavior)
 *   • Download invoices
 *   • View payment history
 *
 * We don't build any of that ourselves — this route just returns the
 * ephemeral Portal URL and the client redirects.
 *
 * Auth: parent-role only. Children have no billing surface.
 * Precondition: user must have a `stripeCustomerId` (i.e. has paid at
 * least once). Free-tier users get 400 with a hint.
 */
export async function POST(): Promise<Response> {
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Payments are not configured on this deployment." },
      { status: 503 },
    );
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (session.user.role === "child") {
    return NextResponse.json({ error: "Children have no billing" }, { status: 403 });
  }

  await dbConnect();
  const user = await User.findOne({ email: session.user.email }).select(
    "stripeCustomerId",
  );
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (!user.stripeCustomerId) {
    // The user has never purchased anything → no Stripe Customer to
    // manage. Point them at /pricing instead of a broken Portal link.
    return NextResponse.json(
      {
        error:
          "You don't have a paid subscription yet. Choose a plan to get started.",
        code: "no_customer",
        redirectTo: "/pricing",
      },
      { status: 400 },
    );
  }

  const returnUrl =
    (process.env.NEXTAUTH_URL || `http://localhost:${process.env.PORT || 3000}`) +
    "/parent/billing";

  try {
    const { url } = await getPaymentProvider().createPortalSession(
      user.stripeCustomerId,
      returnUrl,
    );
    return NextResponse.json({ url });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[stripe/portal] provider error:", err);
    return NextResponse.json(
      { error: "Could not open the billing portal — please try again." },
      { status: 502 },
    );
  }
}
