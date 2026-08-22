import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import PaymentEvent from "@/models/PaymentEvent";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin-guard";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/lifetime/revoke
 *
 * The missing counterpart to approve/grant. Two things it can undo:
 *
 *   A) An APPROVED-but-unpaid request — kills the outstanding payment
 *      link so the applicant can no longer pay. Request goes back to
 *      `pending` (re-reviewable) or straight to `denied`.
 *
 *   B) A PAID / granted Lifetime — strips `plan: "lifetime"` off the
 *      user and drops them to free. Used for chargebacks, contract
 *      termination, or an admin grant made in error.
 *
 * Body: {
 *   requestId?: string,     // path A or B (when the lifetime came from a request)
 *   userId?: string,        // path B directly (ad-hoc grants with no request)
 *   backTo?: "pending" | "denied",   // path A only. Default "pending".
 *   note: string,           // REQUIRED — audit trail
 * }
 *
 * Deliberately does NOT issue a refund. Money movement is a separate,
 * explicit decision — use /api/admin/customers/refund for that. Revoking
 * access and returning money are different actions with different
 * accounting consequences, and conflating them causes accidental refunds.
 */

interface Body {
  requestId?: string;
  userId?: string;
  backTo?: "pending" | "denied";
  note?: string;
}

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
      { error: "An audit note is required to revoke." },
      { status: 400 },
    );
  }
  if (!body.requestId && !body.userId) {
    return NextResponse.json(
      { error: "Provide requestId or userId." },
      { status: 400 },
    );
  }

  await dbConnect();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let request: any = null;
  if (body.requestId) {
    request = await LifetimeRequest.findById(body.requestId);
    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
  }

  /* ---------- Path A: kill an approved-but-unpaid payment link ---------- */
  if (request && request.status === "approved") {
    const backTo = body.backTo === "denied" ? "denied" : "pending";
    request.status = backTo;
    // Clearing the token is what actually kills the link — the pay
    // route looks the request up BY token, so the emailed URL 404s
    // immediately. No Stripe object exists yet, so nothing to clean up
    // on their side.
    request.paymentToken = undefined;
    request.paymentLinkUrl = undefined;
    request.paymentLinkExpiresAt = undefined;
    request.approvedAmountCents = undefined;
    request.approvedKidCount = undefined;
    request.reviewedByAdminId = guard.session.user.id;
    request.reviewedAt = new Date();
    request.reviewNote = note;
    if (backTo === "denied") request.denialReason = "other";
    await request.save();

    await PaymentEvent.create({
      provider: "admin",
      providerEventId: `admin.lifetime.revoke_link.${randomUUID()}`,
      type: "admin.lifetime.revoke_link",
      actingAdminId: guard.session.user.id,
      note,
      metadata: {
        requestId: String(request._id),
        contactEmail: request.contactEmail,
        movedTo: backTo,
      },
    });

    return NextResponse.json({
      ok: true,
      revoked: "payment_link",
      status: backTo,
      requestId: String(request._id),
    });
  }

  /* ---------- Path B: strip an active Lifetime off a user ---------- */
  const targetUserId = body.userId ?? request?.linkedUserId;
  if (!targetUserId) {
    return NextResponse.json(
      {
        error:
          request
            ? `Request is "${request.status}" — nothing to revoke, and no linked user.`
            : "No user to revoke.",
      },
      { status: 409 },
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = (await User.findById(targetUserId)) as any;
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (user.plan !== "lifetime") {
    return NextResponse.json(
      { error: `User is on "${user.plan}", not lifetime — nothing to revoke.` },
      { status: 409 },
    );
  }

  const previousOrg = user.lifetimeOrgName ?? null;
  const previousCap = user.lifetimeMaxKids ?? null;

  user.plan = "free";
  user.planStatus = "expired";
  user.planExpiresAt = null;
  user.lifetimeMaxKids = undefined;
  user.lifetimeOrgName = undefined;
  user.lifetimeOrgType = undefined;
  await user.save();

  if (request) {
    request.status = "denied";
    request.denialReason = "other";
    request.reviewNote = note;
    request.reviewedByAdminId = guard.session.user.id;
    request.reviewedAt = new Date();
    await request.save();
  }

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.lifetime.revoke.${randomUUID()}`,
    type: "admin.lifetime.revoke",
    userId: user._id,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      requestId: request ? String(request._id) : null,
      userEmail: user.email,
      previousOrg,
      previousCap,
      refundIssued: false, // revoke never moves money — see the doc comment
    },
  });

  return NextResponse.json({
    ok: true,
    revoked: "lifetime",
    userId: String(user._id),
    note: "Access revoked. No refund was issued — use the Refund action separately if money should be returned.",
  });
}
