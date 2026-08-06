import { Circle, Sparkles, AlertTriangle } from "lucide-react";

/**
 * AdminHealthPills — compact system health strip that lives in the
 * admin TopHeader. Signals at a glance: are things healthy right now,
 * how much content moved in the last day, does anything need review?
 *
 * The three pills are:
 *   • Active — parents seen in the last 24h (or total if we don't
 *     track lastActive yet).
 *   • Stories 24h — stories generated in the last 24h.
 *   • Flags — pending moderation reviews.
 *
 * Server-rendered on every request via props passed from the admin
 * (protected) layout. No polling, no client fetch — the freshness on
 * navigation is enough for an internal ops surface and avoids adding
 * a background timer to every admin page.
 */
type Props = {
  active: number;
  stories24h: number;
  flags: number;
};

export default function AdminHealthPills({
  active,
  stories24h,
  flags,
}: Props) {
  return (
    <div
      className="hidden sm:flex items-center gap-1.5 shrink-0"
      aria-label="System health"
    >
      <HealthPill
        icon={
          <Circle
            size={8}
            fill="currentColor"
            className="text-emerald-400"
            aria-hidden
          />
        }
        label={`${active} active`}
        title={`${active} parent${active === 1 ? "" : "s"} in the last 24h`}
        tone="emerald"
      />
      <HealthPill
        icon={<Sparkles size={11} className="text-[#FFD93D]" aria-hidden />}
        label={`${stories24h} stories`}
        title={`${stories24h} stor${stories24h === 1 ? "y" : "ies"} generated in the last 24h`}
        tone="amber"
      />
      <HealthPill
        icon={
          <AlertTriangle
            size={11}
            className={flags > 0 ? "text-[#F87171]" : "text-white/50"}
            aria-hidden
          />
        }
        label={`${flags} flag${flags === 1 ? "" : "s"}`}
        title={
          flags > 0
            ? `${flags} moderation item${flags === 1 ? "" : "s"} pending review`
            : "No pending moderation"
        }
        tone={flags > 0 ? "rose" : "muted"}
      />
    </div>
  );
}

function HealthPill({
  icon,
  label,
  title,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  tone: "emerald" | "amber" | "rose" | "muted";
}) {
  const ring =
    tone === "emerald"
      ? "border-emerald-400/25 bg-emerald-500/10"
      : tone === "amber"
        ? "border-[#FFD93D]/25 bg-[#FFD93D]/10"
        : tone === "rose"
          ? "border-[#F87171]/30 bg-[#F87171]/10"
          : "border-white/10 bg-white/5";
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white/85 whitespace-nowrap ${ring}`}
    >
      {icon}
      {label}
    </span>
  );
}
