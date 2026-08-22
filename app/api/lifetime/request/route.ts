import { NextResponse } from "next/server";
import { getSystemSettings } from "@/lib/system-settings";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/lifetime/request
 *
 * Public endpoint — anyone can submit an institutional Lifetime
 * request. Creates a `LifetimeRequest` doc with status=pending; admin
 * reviews it at /admin/billing/requests.
 *
 * Guardrails:
 *   • Rate limit by IP:    5 requests / hour
 *   • Rate limit by email: 2 requests / day  (harder — one org
 *     shouldn't spam the queue)
 *   • Server-side field validation mirrors the model constraints
 *   • Kid count clamped to 1..20 (LIFETIME_MAX_KIDS)
 *
 * Returns a compact reference ID the /institutions/thanks page shows
 * back to the user so they can quote it if they follow up.
 */

const ORG_TYPES = ["school", "madrasa", "family", "other"] as const;
type OrgType = (typeof ORG_TYPES)[number];

interface Body {
  organizationName?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  orgType?: string;
  requestedKidCount?: number;
  useCase?: string;
  websiteOrSocial?: string;
}

// Basic email shape check — cheap RFC-ish. Real validation happens
// when Stripe (or our transactional email) actually tries to send.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function bad(msg: string, status = 400): Response {
  return NextResponse.json({ error: msg }, { status });
}

function trim(s: unknown, max: number): string {
  return typeof s === "string" ? s.trim().slice(0, max) : "";
}

export async function POST(req: Request): Promise<Response> {
  // ---- Layer 1: IP rate limit (5/hour per IP) ----
  const ipKey = "lifetime-req-ip:" + getRateLimitKey(req);
  const ipRl = rateLimit(ipKey, { maxRequests: 5, windowMs: 60 * 60 * 1000 });
  if (ipRl.limited) {
    return bad(
      "You've submitted several requests recently. Please wait an hour before trying again.",
      429,
    );
  }

  // ---- Layer 2: parse + validate body ----
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return bad("Invalid JSON body.");
  }

  const organizationName = trim(body.organizationName, 200);
  const contactName = trim(body.contactName, 200);
  const contactEmail = trim(body.contactEmail, 320).toLowerCase();
  const contactPhone = trim(body.contactPhone, 40);
  const useCase = trim(body.useCase, 4000);
  const websiteOrSocial = trim(body.websiteOrSocial, 500);
  const orgType = (
    typeof body.orgType === "string" ? body.orgType.toLowerCase() : ""
  ) as OrgType;
  const requestedKidCount = Number(body.requestedKidCount);

  if (!organizationName) return bad("Organization name is required.");
  if (!contactName) return bad("Your name is required.");
  if (!contactEmail || !EMAIL_RE.test(contactEmail)) {
    return bad("A valid contact email is required.");
  }
  if (!ORG_TYPES.includes(orgType)) {
    return bad("Organization type must be one of: school, madrasa, family, other.");
  }
  // Same bounds the approve/grant routes enforce. Without this a school
  // could file a request for 3 kids that no admin is able to approve —
  // Lifetime is an institutional seat block, not a cheaper Pro.
  const settings = await getSystemSettings();
  if (
    !Number.isInteger(requestedKidCount) ||
    requestedKidCount < settings.lifetimeMinKids ||
    requestedKidCount > settings.lifetimeMaxKids
  ) {
    return bad(
      `Kid count must be a whole number between ${settings.lifetimeMinKids} and ${settings.lifetimeMaxKids}. Fewer than ${settings.lifetimeMinKids} kids? The Pro plan is a better fit.`,
    );
  }

  // ---- Layer 3: per-email rate limit (2/day) ----
  const emailKey = "lifetime-req-email:" + contactEmail;
  const emailRl = rateLimit(emailKey, {
    maxRequests: 2,
    windowMs: 24 * 60 * 60 * 1000,
  });
  if (emailRl.limited) {
    return bad(
      "This email has already submitted two requests today. If you need to update your existing request, reply to the confirmation email.",
      429,
    );
  }

  // ---- Layer 4: persist ----
  await dbConnect();
  const request = await LifetimeRequest.create({
    organizationName,
    contactName,
    contactEmail,
    contactPhone: contactPhone || undefined,
    orgType,
    requestedKidCount,
    useCase: useCase || undefined,
    websiteOrSocial: websiteOrSocial || undefined,
    status: "pending",
  });

  return NextResponse.json(
    {
      ok: true,
      reference: String(request._id),
      message:
        "Your request is in review. We'll reply to " + contactEmail + " within 2 business days.",
    },
    { status: 201 },
  );
}
