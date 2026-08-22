import Link from "next/link";
import { Lock, Sparkles, ArrowRight } from "lucide-react";

/**
 * UpgradeLock — the "this feature needs Pro" wall.
 *
 * Rendered server-side by Pro module pages when the current user's
 * entitlements say the module is locked. Also usable as a modal body
 * or inline banner anywhere a paid feature has been requested.
 *
 * Deliberately pure server component with only next/link + lucide
 * icons — zero client JS, zero hydration cost. The kid can't click
 * their way past this on a locked page since the "start" CTA is a
 * plain link to /pricing.
 *
 * Copy stays friendly, not scarce (see freeVSpro.md §2 for the tone).
 */

interface Props {
  /** Human-readable name of the locked feature ("Fractions", "Prophets"). */
  featureName: string;
  /** Optional line explaining what unlocking gets them. */
  benefit?: string;
  /** Emoji or icon-hint shown as decoration. Default sparkles. */
  emoji?: string;
  /** Where the upgrade CTA sends them. Defaults to /pricing. */
  upgradeHref?: string;
  /** Where the "not now" link goes back to. Defaults to browser back. */
  backHref?: string;
  /** Compact variant for use inside modal bodies. */
  compact?: boolean;
}

export default function UpgradeLock({
  featureName,
  benefit,
  emoji,
  upgradeHref = "/pricing",
  backHref,
  compact = false,
}: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl ${
        compact ? "p-5" : "p-8 sm:p-12"
      }`}
      style={{
        backgroundImage:
          "linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)",
      }}
    >
      {/* Soft accent glows */}
      <div
        className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#FFD93D]/20 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none"
        aria-hidden
      />

      <div className="relative text-center max-w-md mx-auto">
        {/* Lock badge */}
        <div className="relative inline-flex mb-4">
          <span
            className={`inline-flex items-center justify-center rounded-2xl bg-[#FFD93D] text-[#2D2740] shadow-lg ${
              compact ? "w-12 h-12" : "w-16 h-16"
            }`}
            aria-hidden
          >
            <Lock size={compact ? 22 : 28} />
          </span>
          {emoji ? (
            <span
              className="absolute -bottom-1 -right-1 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-lg shadow-md"
              aria-hidden
            >
              {emoji}
            </span>
          ) : (
            <span
              className="absolute -bottom-1 -right-1 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-[#E96479] shadow-md"
              aria-hidden
            >
              <Sparkles size={16} className="fill-current" />
            </span>
          )}
        </div>

        {/* Copy */}
        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFD93D]" aria-hidden />
          Pro feature
        </p>
        <h1
          className={`font-black text-white leading-tight ${
            compact ? "text-xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {featureName}{" "}
          <span className="text-[#FFD93D]">is unlocked with Pro</span>
        </h1>
        {benefit ? (
          <p
            className={`font-bold text-white/80 leading-relaxed mx-auto ${
              compact ? "mt-2 text-sm" : "mt-3 text-sm sm:text-base"
            }`}
          >
            {benefit}
          </p>
        ) : (
          <p
            className={`font-bold text-white/80 leading-relaxed ${
              compact ? "mt-2 text-sm" : "mt-3 text-sm sm:text-base"
            }`}
          >
            Upgrade to Pro to unlock all learning modules, unlimited AI
            stories, PDF reports, and up to 5 kid profiles.
          </p>
        )}

        {/* CTAs */}
        <div
          className={`flex flex-wrap items-center justify-center gap-2 ${
            compact ? "mt-4" : "mt-6"
          }`}
        >
          <Link
            href={upgradeHref}
            className="inline-flex items-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-2.5 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            See plans <ArrowRight size={14} />
          </Link>
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-5 py-2.5 rounded-2xl font-black text-sm active:scale-95 transition-all"
            >
              Not now
            </Link>
          ) : null}
        </div>

        {/* Reassurance */}
        <p
          className={`text-[10px] sm:text-xs font-bold text-white/50 uppercase tracking-widest ${
            compact ? "mt-3" : "mt-5"
          }`}
        >
          Cancel anytime · From $4.99 / month
        </p>
      </div>
    </div>
  );
}
