import type { ReactNode } from "react";

interface Props {
  /** Eyebrow chip content, usually icon + short label. */
  eyebrow?: ReactNode;
  /** Main title. Plain text — gradient + bold styling applied here. */
  title: ReactNode;
  /** Optional accent word inside the title rendered in yellow. */
  accent?: string;
  /** Urdu / Nastaliq subtitle. Rendered with proper line-height + pad
   *  so ascenders aren't clipped (same fix as the child-side heroes). */
  urdu?: string;
  /** Plain body copy under the title. */
  description?: ReactNode;
  /** Right-aligned action area (CTAs, filters, etc.). */
  actions?: ReactNode;
  /** Optional custom gradient. Defaults to the brand coral→purple. */
  gradient?: string;
}

/**
 * Brand-voice hero used at the top of every parent dashboard page.
 * Matches the kid-side trophy / scrapbook / academy heroes so the
 * two surfaces feel like the same product, not two different apps.
 */
export default function ParentPageHero({
  eyebrow,
  title,
  accent,
  urdu,
  description,
  actions,
  gradient,
}: Props) {
  return (
    <section
      className="relative overflow-hidden rounded-[24px] sm:rounded-[32px] p-5 sm:p-7 lg:p-9 text-white shadow-2xl border border-white/10"
      style={{
        backgroundImage:
          gradient ||
          "linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/22 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#E96479]/22 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-8">
        <div className="min-w-0 flex-1">
          {eyebrow && (
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="font-black tracking-tight leading-[1.05] text-2xl sm:text-3xl lg:text-4xl">
            {title}
            {accent && (
              <>
                {" "}
                <span className="text-[#FFD93D]">{accent}</span>
              </>
            )}
          </h1>
          {urdu && (
            <p
              className="mt-2 text-lg sm:text-xl lg:text-2xl text-[#FFD93D]"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                lineHeight: 1.8,
                paddingTop: "0.15em",
              }}
              dir="rtl"
              lang="ur"
            >
              {urdu}
            </p>
          )}
          {description && (
            <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/90 leading-relaxed max-w-2xl">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}
