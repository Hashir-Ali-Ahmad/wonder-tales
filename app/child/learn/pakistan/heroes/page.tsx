import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import HeroesInteractive from "./HeroesInteractive";

/**
 * /child/learn/pakistan/heroes — Pro module gate.
 *
 * Same pattern as learn/math/fractions/page.tsx:
 *  • Server-component wrapper runs the entitlement gate
 *  • Locked → <UpgradeLock> with topic-specific copy
 *  • Unlocked → the interactive client component
 */
export default async function HeroesPage() {
  const gate = await gateModulePage("learn/pakistan/heroes");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? "National Heroes"}
          benefit="Meet Quaid-e-Azam, Allama Iqbal, Fatima Jinnah and every leader every Pakistani kid should know."
          emoji="🇵🇰"
          backHref="/child/learn/pakistan"
        />
      </div>
    );
  }
  return <HeroesInteractive />;
}
