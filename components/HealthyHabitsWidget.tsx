"use client";

import { useEffect, useState } from "react";
import { Heart, Eye, Coffee, AlertCircle } from "lucide-react";
import ThemedSelect from "@/components/ThemedSelect";

interface DailyEntry {
  date: string;
  activeMinutes: number;
  breaksTaken: number;
  eyeBreaksTaken: number;
  sessionsCount: number;
}

interface ChildOption {
  _id: string;
  name: string;
  avatar: string;
  ageGroup?: "younger" | "older"; // affects AAP cap
}

/**
 * Per-day screen-time bar chart for one child.
 * Color-codes against AAP guidance:
 *   ≤ 60 min  → green (great, ages 3-5)
 *   ≤ 120 min → amber (within ages 6-8 cap)
 *   > 120 min → red (over recommended)
 *
 * Numbers come from /api/child/session-log which is upserted by the
 * SessionLimiter component on each child's portal.
 */
export default function HealthyHabitsWidget({
  children,
}: {
  children: ChildOption[];
}) {
  const [selected, setSelected] = useState<string>(children[0]?._id || "");
  const [series, setSeries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    fetch(`/api/child/session-log?childId=${selected}&days=7`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data) => setSeries(data.series || []))
      .catch(() => setSeries([]))
      .finally(() => setLoading(false));
  }, [selected]);

  if (children.length === 0) return null;

  const max = Math.max(120, ...series.map((s) => s.activeMinutes));
  const today = series[series.length - 1];
  const total = series.reduce((sum, s) => sum + s.activeMinutes, 0);
  const avg = series.length > 0 ? Math.round(total / series.length) : 0;
  const breaks = series.reduce((sum, s) => sum + s.eyeBreaksTaken, 0);

  // Three-band palette now lives entirely inside the brand:
  //   • Within limit  → golden #FFD93D — the active sidebar accent
  //                     (also reads as a "good / celebrate" tone)
  //   • At limit      → orange #FF9F66 — caution
  //   • Over limit    → coral  #E96479 — alert
  // Previously these were green/amber/red, which conflicted with the
  // dark slate panel + golden brand voice and read as washed-out.
  function bandColor(min: number) {
    if (min === 0) return "rgba(255, 255, 255, 0.18)";
    if (min <= 60) return "#FFD93D";
    if (min <= 120) return "#FF9F66";
    return "#E96479";
  }

  /** Text label for accessibility (color is not the only signal). */
  function bandLabel(min: number): string {
    if (min === 0) return "—";
    if (min <= 60) return "✓ within limit";
    if (min <= 120) return "⚠ at limit";
    return "⚠ over limit";
  }

  return (
    <div className="wt-card relative overflow-hidden p-4 sm:p-6 min-w-0">
      <span
        className="absolute top-0 left-0 right-0 h-0.5 bg-[#D9536C]"
        aria-hidden
      />
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
        <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2 min-w-0">
          <span
            className="w-9 h-9 rounded-xl bg-[#D9536C]/25 text-[#FFA0B0] flex items-center justify-center shrink-0 border border-[#D9536C]/40"
            aria-hidden
          >
            <Heart size={18} />
          </span>
          <span className="truncate">Healthy Habits</span>
        </h2>
        {children.length > 1 && (
          <ThemedSelect
            value={selected}
            onChange={setSelected}
            ariaLabel="Pick a child"
            options={children.map((c) => ({
              value: c._id,
              label: c.name,
              prefix: <span>{c.avatar}</span>,
            }))}
            className="max-w-[160px] sm:max-w-[200px] w-full"
          />
        )}
      </div>

      <p className="text-[11px] sm:text-xs font-bold text-white/55 mb-4 sm:mb-5 leading-relaxed">
        AAP guidance: ≤ 1 hour/day for ages 3-5,&nbsp;≤ 2 hours for 6-8.
      </p>

      {/* Today summary cards — 3-col stays even on phone since each
          card has tiny content (number + label); but padding + status
          line shrink to fit 320px without overflow. */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5 sm:mb-6">
        <Stat
          icon={<Coffee size={14} className="text-[#D9536C]" />}
          label="Today"
          value={`${today?.activeMinutes ?? 0}m`}
          tone={bandColor(today?.activeMinutes ?? 0)}
          status={bandLabel(today?.activeMinutes ?? 0)}
        />
        <Stat
          icon={<Eye size={14} className="text-[#D9536C]" />}
          label="Eye breaks"
          value={`${today?.eyeBreaksTaken ?? 0}`}
        />
        <Stat
          icon={<AlertCircle size={14} className="text-[#D9536C]" />}
          label="7-day avg"
          value={`${avg}m`}
          tone={bandColor(avg)}
          status={bandLabel(avg)}
        />
      </div>

      {/* 7-day bar chart wrapped in a soft inner row */}
      <div className="wt-row p-2.5 sm:p-3 space-y-1.5 sm:space-y-2">
        {loading ? (
          <p className="text-sm text-white/55 font-black py-6 text-center">
            Loading…
          </p>
        ) : (
          series.map((day) => {
            const pct = max === 0 ? 0 : (day.activeMinutes / max) * 100;
            const dateLabel = new Date(day.date + "T00:00:00").toLocaleDateString(
              "en-GB",
              { weekday: "short", day: "numeric" }
            );
            return (
              <div
                key={day.date}
                className="flex items-center gap-2 sm:gap-3 min-w-0"
              >
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-white/55 w-12 sm:w-16 shrink-0 truncate">
                  {dateLabel}
                </span>
                <div className="flex-1 min-w-0 bg-black/30 border border-white/10 rounded-full h-4 sm:h-5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(pct, day.activeMinutes > 0 ? 6 : 0)}%`,
                      background: bandColor(day.activeMinutes),
                    }}
                  />
                </div>
                <span className="text-[10px] sm:text-xs font-black text-white w-10 sm:w-12 text-right tabular-nums shrink-0">
                  {day.activeMinutes}m
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-black uppercase tracking-widest text-white/55 flex-wrap">
        <span>
          Total this week:{" "}
          <span className="text-white tabular-nums">{total}m</span>
        </span>
        <span>
          Eye breaks:{" "}
          <span className="text-white tabular-nums">{breaks}</span>
        </span>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  tone,
  status,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone?: string;
  status?: string;
}) {
  return (
    <div
      className="wt-row relative overflow-hidden p-2.5 sm:p-3 min-w-0"
      style={
        tone
          ? {
              backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.05) 0%, ${tone}20 100%)`,
              borderColor: `${tone}40`,
            }
          : undefined
      }
    >
      {tone && (
        <span
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ background: tone }}
          aria-hidden
        />
      )}
      <div className="flex items-center gap-1.5 mb-1 min-w-0">
        <span
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: tone ? `${tone}25` : "rgba(255,255,255,0.08)" }}
        >
          {icon}
        </span>
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/55 truncate">
          {label}
        </span>
      </div>
      <div
        className="text-base sm:text-xl font-black tabular-nums leading-tight"
        style={{ color: tone || "#FFFFFF" }}
      >
        {value}
      </div>
      {status && (
        <div
          className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest mt-0.5 truncate"
          style={{ color: tone || "rgba(255,255,255,0.55)" }}
          title={status}
        >
          {status}
        </div>
      )}
    </div>
  );
}
