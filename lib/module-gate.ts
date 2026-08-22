import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getModuleMeta, type ModuleMeta } from "@/lib/modules";
import { resolveEntitlementsForActor } from "@/lib/entitlements-server";
import { isModuleUnlocked } from "@/lib/entitlements";

/**
 * Server-side module gate — pass a slug (matching the key in
 * lib/modules.ts) and get back `{ locked: true, meta }` or
 * `{ locked: false }`.
 *
 * Standard usage inside a Pro-tier learn page:
 *
 *   const gate = await gateModulePage("learn/math/fractions");
 *   if (gate.locked) {
 *     return <UpgradeLock featureName={gate.meta?.title ?? "This module"} />;
 *   }
 *   // …render the normal module page…
 *
 * The gate is authoritative — never trust the client's cached plan.
 * The same slug is defined in lib/modules.ts as the source of truth
 * for tier (free vs pro).
 */

export type ModuleGateResult =
  | { locked: false; meta: ModuleMeta }
  | { locked: true; meta: ModuleMeta | null; reason: "no-session" | "unknown" | "pro-required" };

export async function gateModulePage(slug: string): Promise<ModuleGateResult> {
  const meta = getModuleMeta(slug);

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    // Should never fire in practice — the /child layout redirects
    // unauthenticated visitors. Belt-and-braces for direct fetches.
    return { locked: true, meta, reason: "no-session" };
  }

  if (!meta) {
    // Unknown slug — fail closed. If a new page is added without a
    // catalog entry, this forces us to acknowledge it explicitly.
    return { locked: true, meta: null, reason: "unknown" };
  }

  if (meta.tier === "free") {
    return { locked: false, meta };
  }

  // Pro module → resolve entitlements via actor (walks child → parent)
  const actor = await resolveEntitlementsForActor(session);
  if (!actor) return { locked: true, meta, reason: "no-session" };

  const unlocked = isModuleUnlocked(slug, actor.parent);
  return unlocked ? { locked: false, meta } : { locked: true, meta, reason: "pro-required" };
}
