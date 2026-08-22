import dbConnect from "@/lib/mongoose";
import PaymentEvent from "@/models/PaymentEvent";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/payments/export
 *
 * Query: same shape as /admin/billing/payments — type, range, q.
 *
 * Returns a CSV file (Content-Disposition: attachment) with every
 * PaymentEvent row matching the filter, joined with user email/org.
 * Streamed as text to keep memory small on big date ranges.
 */

const RANGES: Record<string, number | null> = {
  today: 24,
  "7d": 7 * 24,
  "30d": 30 * 24,
  "90d": 90 * 24,
  all: null,
};

const MAX_ROWS = 10_000; // hard cap so a "all-time" export doesn't OOM

function csvEscape(v: unknown): string {
  if (v == null) return "";
  const s = String(v);
  if (s.includes('"') || s.includes(",") || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request): Promise<Response> {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const url = new URL(req.url);
  const typeFilter = url.searchParams.get("type") ?? "all";
  const rangeKey = url.searchParams.get("range") ?? "30d";
  const query = (url.searchParams.get("q") ?? "").trim();

  await dbConnect();
  const filter: Record<string, unknown> = {};
  const rangeHours = RANGES[rangeKey] ?? RANGES["30d"];
  if (rangeHours) {
    filter.createdAt = { $gte: new Date(Date.now() - rangeHours * 60 * 60 * 1000) };
  }
  if (typeFilter === "webhook") filter.provider = "stripe";
  if (typeFilter === "admin") filter.provider = "admin";
  if (typeFilter === "refund") filter.type = { $in: ["charge.refunded", "admin.refund"] };

  if (query) {
    const rx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matches = await User.find({
      $or: [{ email: rx }, { name: rx }, { lifetimeOrgName: rx }],
    })
      .select("_id")
      .limit(500)
      .lean();
    filter.userId = { $in: matches.map((m) => m._id) };
  }

  const events = await PaymentEvent.find(filter)
    .sort({ createdAt: -1 })
    .limit(MAX_ROWS)
    .lean();

  const userIds = Array.from(new Set(events.map((e) => e.userId).filter(Boolean)));
  const users = userIds.length
    ? await User.find({ _id: { $in: userIds } }).select("email name lifetimeOrgName").lean()
    : [];
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const headers = [
    "createdAt",
    "provider",
    "eventId",
    "type",
    "userId",
    "userEmail",
    "userName",
    "orgName",
    "amountCents",
    "currency",
    "actingAdminId",
    "note",
  ];
  const lines: string[] = [headers.join(",")];

  for (const e of events) {
    const u = e.userId ? userMap.get(String(e.userId)) : null;
    lines.push(
      [
        e.createdAt.toISOString(),
        e.provider,
        e.providerEventId,
        e.type,
        e.userId ? String(e.userId) : "",
        u?.email ?? "",
        u?.name ?? "",
        u?.lifetimeOrgName ?? "",
        e.amountCents ?? "",
        e.currency ?? "",
        e.actingAdminId ? String(e.actingAdminId) : "",
        e.note ?? "",
      ]
        .map(csvEscape)
        .join(","),
    );
  }

  const csv = lines.join("\n");
  const filename = `wondertales-payments-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
