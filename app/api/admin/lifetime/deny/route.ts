import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { sendLifetimeDeniedEmail } from "@/lib/email";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/lifetime/deny
 *
 * Body: { requestId, denialReason: string, note?: string }
 *
 * Marks a pending LifetimeRequest as denied. `denialReason` is what
 * the applicant sees in the denial email; `note` is internal.
 * Both are logged to PaymentEvent for audit.
 *
 * Emailing the applicant is left as a plug-in point — in production
 * queue a transactional email here (Resend, Postmark, etc.). For the
 * FYP demo we just record the decision.
 */

interface Body {
  requestId?: string;
  denialReason?: string;
  note?: string;
}

const REASONS = [
  "unable_to_verify",
  "cannot_accommodate_scale",
  "does_not_meet_criteria",
  "duplicate_request",
  "other",
] as const;

const REASON_LABELS: Record<(typeof REASONS)[number], string> = {
  unable_to_verify: "we were unable to verify your organization's details",
  cannot_accommodate_scale: "we can't accommodate your scale right now",
  does_not_meet_criteria: "the request doesn't meet our institutional criteria",
  duplicate_request: "this appears to be a duplicate of another request",
  other: "of specific concerns noted in our review",
};

export async function POST(req: Request): Promise<Response> {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { requestId, denialReason, note } = body;
  if (!requestId || typeof requestId !== "string") {
    return NextResponse.json({ error: "requestId is required" }, { status: 400 });
  }
  if (
    !denialReason ||
    !(REASONS as readonly string[]).includes(denialReason)
  ) {
    return NextResponse.json(
      { error: `denialReason must be one of: ${REASONS.join(", ")}` },
      { status: 400 },
    );
  }

  await dbConnect();
  const request = await LifetimeRequest.findById(requestId);
  if (!request) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (request.status !== "pending") {
    return NextResponse.json(
      { error: `Request is currently ${request.status} — cannot deny.` },
      { status: 409 },
    );
  }

  request.status = "denied";
  request.denialReason = denialReason;
  if (note) request.reviewNote = String(note).slice(0, 2000);
  request.reviewedByAdminId = guard.session.user.id;
  request.reviewedAt = new Date();
  await request.save();

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.lifetime.deny.${randomUUID()}`,
    type: "admin.lifetime.deny",
    actingAdminId: guard.session.user.id,
    note: `${denialReason}${note ? " — " + note : ""}`,
    metadata: {
      requestId: String(request._id),
      contactEmail: request.contactEmail,
      denialReason,
    },
  });

  // Notify the applicant. Fire-and-forget.
  void sendLifetimeDeniedEmail({
    to: request.contactEmail,
    contactName: request.contactName,
    organizationName: request.organizationName,
    denialReason,
    denialReasonHuman: REASON_LABELS[denialReason as (typeof REASONS)[number]],
  });

  return NextResponse.json({ ok: true, requestId: String(request._id) });
}
