import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import { getEntitlements } from "@/lib/entitlements";
import { getSystemSettings } from "@/lib/system-settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/me/plan
 *
 * Lightweight endpoint the /parent/billing/success page polls after
 * checkout to detect the webhook-driven plan flip. Also usable by any
 * client component that needs to render capability-aware UI.
 *
 * Returns a compact shape so it's cheap to poll every 1s:
 *   {
 *     plan: "free" | "pro-monthly" | "pro-onetime" | "pro-canceled" | "lifetime",
 *     planStatus: "active" | "canceled" | "past_due" | "expired" | "trialing",
 *     planExpiresAt: string | null,   // ISO
 *     entitlements: { maxChildren, storiesRemaining, canExportPdf, ... }
 *   }
 *
 * Auth: parent only. Children have no plan surface.
 */
export async function GET(): Promise<Response> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (session.user.role === "child") {
    return NextResponse.json({ error: "Not applicable" }, { status: 403 });
  }

  await dbConnect();
  const user = await User.findOne({ email: session.user.email }).select(
    "plan planStatus planExpiresAt storiesUsedThisMonth storiesUsageResetAt lastStoryGeneratedAt lifetimeMaxKids",
  );
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const settings = await getSystemSettings();
  const entitlements = getEntitlements(user, settings);

  return NextResponse.json(
    {
      plan: user.plan ?? "free",
      planStatus: user.planStatus ?? "active",
      planExpiresAt: user.planExpiresAt?.toISOString() ?? null,
      entitlements,
    },
    {
      // Don't cache — success page polls this expecting fresh values,
      // and downstream consumers use it as the truth on their render.
      headers: { "Cache-Control": "no-store" },
    },
  );
}
