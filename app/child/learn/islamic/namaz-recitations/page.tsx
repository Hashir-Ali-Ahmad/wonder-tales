import { gateModulePage } from "@/lib/module-gate";
import UpgradeLock from "@/components/billing/UpgradeLock";
import NamazRecitationsInteractive from "./NamazRecitationsInteractive";

/**
 * /child/learn/islamic/namaz-recitations — Pro module gate.
 *
 * See lib/module-gate.ts for the gate implementation and
 * app/child/learn/math/fractions/page.tsx for the canonical pattern.
 */
export default async function Page() {
  const gate = await gateModulePage("learn/islamic/namaz-recitations");
  if (gate.locked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
        <UpgradeLock
          featureName={gate.meta?.title ?? "Namaz Recitations"}
          emoji="🕌"
          backHref="/child/learn/islamic"
        />
      </div>
    );
  }
  return <NamazRecitationsInteractive />;
}
