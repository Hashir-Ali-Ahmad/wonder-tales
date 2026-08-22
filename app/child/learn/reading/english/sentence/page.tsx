import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import SentenceInteractive from "./SentenceInteractive";

/**
 * /child/learn/reading/english/sentence — Pro module gate.
 *
 * See lib/module-gate.ts for the gate implementation and
 * app/child/learn/math/fractions/page.tsx for the canonical pattern.
 */
export default async function Page() {
  const gate = await gateModulePage("learn/reading/english/sentence");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? "Sentence Practice"}
          emoji="📖"
          backHref="/child/learn/reading/english"
        />
      </div>
    );
  }
  return <SentenceInteractive />;
}
