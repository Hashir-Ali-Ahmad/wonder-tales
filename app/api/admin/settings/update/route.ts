import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import AppSettings from "@/models/AppSettings";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { getDefaultSettings, invalidateSystemSettingsCache, type SystemSettings } from "@/lib/system-settings";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/settings/update
 *
 * Body: partial<SystemSettings> — only the fields the admin actually
 * changed. Any field NOT in the body is left untouched (or reset to
 * default if `reset: true`).
 *
 * On success, updates the singleton AppSettings row, invalidates the
 * in-process settings cache, and audits the change.
 *
 * Guardrails: each numeric field has a min/max range enforced here,
 * mirroring the schema. Nothing crazy makes it in even if the client
 * bypasses the UI.
 */

interface Body extends Partial<SystemSettings> {
  reset?: boolean;
  note?: string;
}

// Sensible ranges — narrower than the schema's per-field min/max where
// business logic requires. Kept here (not in the schema) so the schema
// stays generic and this route enforces the product rules.
const RANGES: Record<keyof SystemSettings, { min: number; max: number }> = {
  freeMaxChildren: { min: 1, max: 10 },
  freeStoriesPerMonth: { min: 0, max: 100 },
  freeStoryCooldownMs: { min: 0, max: 24 * 60 * 60 * 1000 },
  proMaxChildren: { min: 1, max: 20 },
  lifetimeMinPriceUsdCents: { min: 100, max: 500_000 }, // $1 – $5000
  lifetimeMinKids: { min: 1, max: 200 },
  lifetimeMaxKids: { min: 1, max: 200 },
  lifetimeDefaultKids: { min: 1, max: 200 },
  lifetimePaymentLinkTtlDays: { min: 1, max: 90 },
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

  await dbConnect();

  // Reset short-circuit — wipe the whole singleton, fall back to env
  // defaults everywhere.
  if (body.reset) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = (await AppSettings.findOne({ key: "singleton" })) as any;
    if (existing) await AppSettings.deleteOne({ key: "singleton" });
    invalidateSystemSettingsCache();
    await PaymentEvent.create({
      provider: "admin",
      providerEventId: `admin.settings.reset.${randomUUID()}`,
      type: "admin.settings_reset",
      actingAdminId: guard.session.user.id,
      note: (body.note ?? "").slice(0, 2000) || undefined,
      metadata: { previous: existing ?? null },
    });
    return NextResponse.json({ ok: true, reset: true, settings: getDefaultSettings() });
  }

  // Validate each provided field against its range
  const patch: Partial<SystemSettings> = {};
  const errors: string[] = [];
  for (const key of Object.keys(RANGES) as Array<keyof SystemSettings>) {
    if (body[key] === undefined) continue;
    const value = Number(body[key]);
    const { min, max } = RANGES[key];
    if (!Number.isFinite(value) || !Number.isInteger(value) || value < min || value > max) {
      errors.push(`${key} must be an integer in [${min}, ${max}] — got ${body[key]}`);
      continue;
    }
    (patch[key] as number) = value;
  }
  if (errors.length > 0) {
    return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No valid fields provided." }, { status: 400 });
  }

  // Cross-field sanity — lifetimeDefaultKids cannot exceed lifetimeMaxKids
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existing = (await AppSettings.findOne({ key: "singleton" })) as any;
  const previous: Partial<SystemSettings> = existing?.toObject?.() ?? {};
  const effectiveMax =
    (patch.lifetimeMaxKids ?? previous.lifetimeMaxKids ?? getDefaultSettings().lifetimeMaxKids) as number;
  const effectiveDefault =
    (patch.lifetimeDefaultKids ?? previous.lifetimeDefaultKids ?? getDefaultSettings().lifetimeDefaultKids) as number;
  if (effectiveDefault > effectiveMax) {
    return NextResponse.json(
      { error: `lifetimeDefaultKids (${effectiveDefault}) cannot exceed lifetimeMaxKids (${effectiveMax}).` },
      { status: 400 },
    );
  }

  const updated = await AppSettings.findOneAndUpdate(
    { key: "singleton" },
    {
      $set: {
        ...patch,
        lastEditedByAdminId: guard.session.user.id,
        lastEditedAt: new Date(),
      },
      $setOnInsert: { key: "singleton" },
    },
    { new: true, upsert: true },
  );

  invalidateSystemSettingsCache();

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.settings.update.${randomUUID()}`,
    type: "admin.settings_update",
    actingAdminId: guard.session.user.id,
    note: (body.note ?? "").slice(0, 2000) || undefined,
    metadata: {
      changed: patch,
      previous,
    },
  });

  // Return the fully-merged current settings (defaults + doc) so the
  // client UI reflects the true state without another round-trip.
  const settings = { ...getDefaultSettings() };
  for (const key of Object.keys(settings) as Array<keyof SystemSettings>) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const v = (updated as any)[key];
    if (typeof v === "number" && Number.isFinite(v)) {
      (settings[key] as number) = v;
    }
  }

  return NextResponse.json({ ok: true, settings });
}
