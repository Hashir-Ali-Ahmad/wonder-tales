/**
 * System settings resolver — merges the singleton AppSettings doc on
 * top of env-derived defaults and caches the result for 30 seconds.
 *
 * The env vars remain as installation-time defaults (fresh install with
 * no DB doc still works). Any field set in the doc overrides its env
 * default. Missing fields fall through to the default.
 *
 * Callers should ALWAYS use `getSystemSettings()` — never read
 * `process.env.LIFETIME_*` directly.
 */

import dbConnect from "@/lib/mongoose";
import AppSettings from "@/models/AppSettings";

export interface SystemSettings {
  freeMaxChildren: number;
  freeStoriesPerMonth: number;
  freeStoryCooldownMs: number;
  proMaxChildren: number;
  lifetimeMinPriceUsdCents: number;
  lifetimeMinKids: number;
  lifetimeMaxKids: number;
  lifetimeDefaultKids: number;
  lifetimePaymentLinkTtlDays: number;
}

/** Env-derived install defaults. */
export function getDefaultSettings(): SystemSettings {
  return {
    freeMaxChildren: 1,
    freeStoriesPerMonth: 5,
    freeStoryCooldownMs: 10 * 60 * 1000,
    proMaxChildren: 5,
    lifetimeMinPriceUsdCents: envInt("LIFETIME_MIN_PRICE_USD_CENTS", 9900),
    // Lifetime is an institutional tier — a school/madrasa seat block.
    // Below this it is just Pro at a worse price, so the floor keeps
    // admins from issuing links that undercut the subscription.
    lifetimeMinKids: envInt("LIFETIME_MIN_KIDS", 8),
    lifetimeMaxKids: envInt("LIFETIME_MAX_KIDS", 20),
    lifetimeDefaultKids: envInt("LIFETIME_MAX_KIDS", 20),
    lifetimePaymentLinkTtlDays: 14,
  };
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

// ---- 30-second in-process cache ----
// Every request would otherwise re-read the singleton row; that's fine
// at low scale but wasteful at high. 30s is small enough that admin
// edits show up within a minute without any bust logic.

interface Cache {
  data: SystemSettings;
  expiresAt: number;
}

let _cache: Cache | null = null;
const CACHE_TTL_MS = 30 * 1000;

export async function getSystemSettings(): Promise<SystemSettings> {
  if (_cache && Date.now() < _cache.expiresAt) return _cache.data;
  const defaults = getDefaultSettings();
  try {
    await dbConnect();
    const doc = await AppSettings.findOne({ key: "singleton" }).lean();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const overrides = doc ? (doc as any) : {};
    const merged: SystemSettings = { ...defaults };
    (Object.keys(defaults) as Array<keyof SystemSettings>).forEach((k) => {
      const v = overrides[k];
      if (typeof v === "number" && Number.isFinite(v)) {
        (merged[k] as number) = v;
      }
    });
    _cache = { data: merged, expiresAt: Date.now() + CACHE_TTL_MS };
    return merged;
  } catch {
    // If DB is unreachable, don't crash paid flows — fall back to env
    // defaults for this request. Cache with a short TTL so we retry soon.
    _cache = { data: defaults, expiresAt: Date.now() + 5_000 };
    return defaults;
  }
}

/** Called by the settings-update API after a successful write. */
export function invalidateSystemSettingsCache(): void {
  _cache = null;
}
