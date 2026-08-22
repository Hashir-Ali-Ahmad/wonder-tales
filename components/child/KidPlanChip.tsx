import { Crown, Sparkles } from "lucide-react";

/**
 * KidPlanChip — a small "you have the good stuff" marker in the kid
 * dashboard header.
 *
 * Deliberate design constraints:
 *
 *   1. NOTHING renders on the Free plan. A 5-year-old cannot buy a
 *      subscription, so telling them "you're on the Free plan" is a
 *      downer with no action attached. Locked modules already explain
 *      themselves via <UpgradeLock> at the moment it matters, and that
 *      screen points the PARENT at /pricing.
 *
 *   2. No prices, no CTAs, no upsell copy anywhere in the kid portal.
 *      Billing is a parent concern.
 *
 *   3. Paid plans get a tiny badge that reads as a *reward*, not a
 *      receipt — same visual language as the Level and Streak chips
 *      beside it. "PRO" with a sparkle, "VIP" with a crown for
 *      institutional Lifetime (kids at a school shouldn't see the word
 *      "Lifetime", which means nothing to them).
 */
export default function KidPlanChip({
  plan,
}: {
  plan: "free" | "pro-monthly" | "pro-onetime" | "pro-canceled" | "lifetime";
}) {
  // Free (and lapsed) kids see nothing at all.
  if (plan === "free") return null;

  const isLifetime = plan === "lifetime";

  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 shadow-sm ${
        isLifetime
          ? "bg-linear-to-r from-[#B8860B] to-[#FFD93D] text-[#2D2740]"
          : "bg-linear-to-r from-[#7C3AED] to-[#A78BFA] text-white"
      }`}
      title={isLifetime ? "Your school unlocked everything!" : "You have everything unlocked!"}
    >
      {isLifetime ? (
        <Crown size={10} className="fill-current" />
      ) : (
        <Sparkles size={10} className="fill-current" />
      )}
      {isLifetime ? "VIP" : "Pro"}
    </span>
  );
}
