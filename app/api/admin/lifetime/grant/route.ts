import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import PaymentEvent from "@/models/PaymentEvent";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin-guard";
import { getSystemSettings } from "@/lib/system-settings";
import { retireSubscriptionForLifetime } from "@/lib/payments/lifetime-upgrade";
import { randomUUID } from "crypto";

// Loose Mongoose doc shape for the fields we touch. The project's
// models don't use typed generics (matches the existing Child/User
// pattern), so we accept `any`-shaped values from Mongoose and only
// type-narrow at the places we care about.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MutableLifetimeRequest = any;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/lifetime/grant
 *
 * "Grant Lifetime without payment" — for partner schools, demo
 * licenses, support gestures. Two entry paths:
 *
 *   1. From an existing request: { requestId, note, approvedKidCount? }
 *      — links to the LifetimeRequest, sets it to `status: paid`
 *      — creates/updates the user identified by request.contactEmail
 *
 *   2. Ad-hoc grant for an existing user:
 *      { userEmail, orgName, orgType, approvedKidCount, note }
 *      — no LifetimeRequest involved
 *      — creates a User row if the email isn't registered yet
 *
 * REQUIRES an admin note (audit trail) — freeform up to 2000 chars.
 * Every grant lands in PaymentEvent with `type: admin.lifetime.grant`.
 */

interface Body {
  // Path 1
  requestId?: string;
  // Path 2
  userEmail?: string;
  orgName?: string;
  orgType?: "school" | "madrasa" | "family" | "other";
  // Both paths
  approvedKidCount?: number;
  note?: string;
}

const ORG_TYPES = ["school", "madrasa", "family", "other"] as const;

export async function POST(req: Request): Promise<Response> {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (!note) {
    return NextResponse.json(
      { error: "A note explaining the grant is required (audit trail)." },
      { status: 400 },
    );
  }

  await dbConnect();
  const settings = await getSystemSettings();

  // ---- Resolve the target: existing request OR ad-hoc email ----
  let request: MutableLifetimeRequest | null = null;
  let userEmail: string;
  let orgName: string;
  let orgType: (typeof ORG_TYPES)[number];
  let approvedKidCount: number;

  if (body.requestId) {
    request = (await LifetimeRequest.findById(body.requestId)) as MutableLifetimeRequest | null;
    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    if (request.status === "paid") {
      return NextResponse.json(
        { error: "Request is already paid — user is already on Lifetime." },
        { status: 409 },
      );
    }
    userEmail = request.contactEmail;
    orgName = request.organizationName;
    orgType = request.orgType;
    approvedKidCount =
      typeof body.approvedKidCount === "number"
        ? body.approvedKidCount
        : request.requestedKidCount;
  } else {
    // Ad-hoc path — all fields required
    userEmail = typeof body.userEmail === "string" ? body.userEmail.trim().toLowerCase() : "";
    if (!userEmail) {
      return NextResponse.json(
        { error: "Either requestId or userEmail must be provided." },
        { status: 400 },
      );
    }
    orgName = typeof body.orgName === "string" ? body.orgName.trim() : "";
    if (!orgName) {
      return NextResponse.json({ error: "orgName is required for ad-hoc grants." }, { status: 400 });
    }
    const rawOrgType = typeof body.orgType === "string" ? body.orgType.toLowerCase() : "";
    if (!(ORG_TYPES as readonly string[]).includes(rawOrgType)) {
      return NextResponse.json(
        { error: `orgType must be one of: ${ORG_TYPES.join(", ")}` },
        { status: 400 },
      );
    }
    orgType = rawOrgType as (typeof ORG_TYPES)[number];
    approvedKidCount = Number(body.approvedKidCount);
  }

  if (
    !Number.isInteger(approvedKidCount) ||
    approvedKidCount < settings.lifetimeMinKids ||
    approvedKidCount > settings.lifetimeMaxKids
  ) {
    return NextResponse.json(
      {
        error: `approvedKidCount must be between ${settings.lifetimeMinKids} and ${settings.lifetimeMaxKids}.`,
      },
      { status: 400 },
    );
  }

  // ---- Upsert the user + flip to Lifetime ----
  let user = await User.findOne({ email: userEmail });
  if (!user) {
    user = await User.create({
      email: userEmail,
      name: orgName,
      role: "parent",
    });
  }
  // Stop any live Pro subscription first. Without this the customer is
  // charged monthly forever for something they now own outright, and the
  // renewal webhooks keep writing Pro state onto a Lifetime row.
  // Mutates user.stripeSubscriptionId; persisted by the save below.
  const retired = await retireSubscriptionForLifetime(user);

  user.plan = "lifetime";
  user.planStatus = "active";
  user.planStartedAt = new Date();
  user.planExpiresAt = null;
  user.lifetimeMaxKids = approvedKidCount;
  user.lifetimeOrgName = orgName;
  user.lifetimeOrgType = orgType;
  await user.save();

  // ---- Update the request row (if from path 1) ----
  if (request) {
    request.status = "paid";
    request.approvedKidCount = approvedKidCount;
    request.linkedUserId = user._id;
    request.reviewedByAdminId = guard.session.user.id;
    request.reviewedAt = new Date();
    request.reviewNote = note;
    await request.save();
  }

  // ---- Audit ----
  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.lifetime.grant.${randomUUID()}`,
    type: "admin.lifetime.grant",
    userId: user._id,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      requestId: request ? String(request._id) : null,
      userEmail,
      orgName,
      orgType,
      approvedKidCount,
      // Subscription unwind, recorded so an admin can see whether the
      // customer had prepaid time left and decide on a goodwill refund.
      retiredSubscriptionId: retired.subscriptionId,
      retiredSubscriptionCancelled: retired.cancelled,
      retiredUnusedDays: retired.unusedDays,
      retiredError: retired.error,
      refundId: retired.refundId,
      refundedAmountCents: retired.refundedAmountCents,
      refundedChargeId: retired.refundedChargeId,
      refundSkippedReason: retired.refundSkippedReason,
      refundError: retired.refundError,
    },
  });

  return NextResponse.json({
    ok: true,
    userId: String(user._id),
    requestId: request ? String(request._id) : null,
    // Surfaced so the admin UI can warn instead of silently succeeding
    // when Stripe refused the cancellation.
    subscriptionRetired: retired.subscriptionId
      ? {
          subscriptionId: retired.subscriptionId,
          cancelled: retired.cancelled,
          unusedDays: retired.unusedDays,
          error: retired.error,
          refundedAmountCents: retired.refundedAmountCents,
          refundSkippedReason: retired.refundSkippedReason,
          refundError: retired.refundError,
        }
      : null,
  });
}
