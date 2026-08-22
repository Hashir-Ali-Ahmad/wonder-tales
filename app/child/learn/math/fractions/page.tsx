import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import FractionsInteractive from "./FractionsInteractive";

/**
 * /child/learn/math/fractions — Pro module gate + client render.
 *
 * Server component: runs the entitlement gate authoritatively (a
 * curious kid opening DevTools can't bypass this by re-fetching the
 * raw client bundle — the server just returns UpgradeLock's HTML for
 * free-tier users).
 *
 * The heavy interactive logic lives in FractionsInteractive.tsx (still
 * a client component). This wrapper adds ~zero cost when the module
 * is unlocked.
 */
export default async function FractionsPage() {
  const gate = await gateModulePage("learn/math/fractions");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? "Fractions"}
          benefit="Master halves, thirds, quarters and more with visual roti-slice puzzles kids actually love."
          emoji="🥧"
          backHref="/child/learn/math"
        />
      </div>
    );
  }
  return <FractionsInteractive />;
}
