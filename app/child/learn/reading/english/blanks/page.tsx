import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import BlanksInteractive from "./BlanksInteractive";

/**
 * /child/learn/reading/english/blanks — Pro module gate.
 *
 * See lib/module-gate.ts for the gate implementation and
 * app/child/learn/math/fractions/page.tsx for the canonical pattern.
 */
export default async function Page() {
  const gate = await gateModulePage("learn/reading/english/blanks");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? "Fill in the Blanks"}
          emoji="📖"
          backHref="/child/learn/reading/english"
        />
      </div>
    );
  }
  return <BlanksInteractive />;
}
