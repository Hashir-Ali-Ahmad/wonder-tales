"use client";

import { useEffect, useState } from "react";
import { Heart, Eye, Coffee, AlertCircle } from "lucide-react";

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

  function bandColor(min: number) {
    if (min === 0) return "#E5E5E5";
    if (min <= 60) return "#5C8A60"; // green
    if (min <= 120) return "#F5C84B"; // amber
    return "#D9536C"; // red
  }

  /** Text label for accessibility (color is not the only signal). */
  function bandLabel(min: number): string {
    if (min === 0) return "—";
    if (min <= 60) return "✓ within limit";
    if (min <= 120) return "⚠ at limit";
    return "⚠ over limit";
  }

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
        <h2 className="text-base sm:text-lg font-bold text-[#2D4356] flex items-center gap-2 min-w-0">
          <Heart className="text-[#D9536C] flex-shrink-0" size={20} />
          <span className="truncate">Healthy Habits</span>
        </h2>
        {children.length > 1 && (
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="text-xs sm:text-sm font-bold border border-[#E5E5E5] rounded-xl px-2.5 sm:px-3 py-1.5 bg-white text-[#2D4356] outline-none focus:border-[#D9536C] max-w-[140px] sm:max-w-none truncate"
          >
            {children.map((c) => (
              <option key={c._id} value={c._id}>
                {c.avatar} {c.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <p className="text-[11px] sm:text-xs text-[#707070] mb-4 sm:mb-5">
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

      {/* 7-day bar chart. Date label width shrinks on phone so the bar
          gets more pixels to actually show movement. */}
      <div className="space-y-2">
        {loading ? (
          <p className="text-sm text-[#A0A0A0] font-bold py-6 text-center">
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
              <div key={day.date} className="flex items-center gap-2 sm:gap-3 min-w-0">
                <span className="text-[10px] sm:text-xs font-bold text-[#707070] w-12 sm:w-16 flex-shrink-0 truncate">
                  {dateLabel}
                </span>
                <div className="flex-1 min-w-0 bg-[#F4ECDA] rounded-full h-4 sm:h-5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(pct, day.activeMinutes > 0 ? 6 : 0)}%`,
                      background: bandColor(day.activeMinutes),
                    }}
                  />
                </div>
                <span className="text-[10px] sm:text-xs font-black text-[#2D4356] w-10 sm:w-12 text-right tabular-nums flex-shrink-0">
                  {day.activeMinutes}m
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-[#F0F0F0] flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[#707070] flex-wrap">
        <span>Total this week: {total}m</span>
        <span>Eye breaks: {breaks}</span>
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
    <div className="bg-[#FFFDD0] rounded-xl sm:rounded-2xl p-2 sm:p-3 border border-[#F4ECDA] min-w-0">
      <div className="flex items-center gap-1 sm:gap-1.5 mb-0.5 sm:mb-1 min-w-0">
        {icon}
        <span className="text-[10px] sm:text-xs font-bold text-[#707070] truncate">{label}</span>
      </div>
      <div
        className="text-base sm:text-xl font-black tabular-nums"
        style={{ color: tone || "#2D4356" }}
      >
        {value}
      </div>
      {status && (
        <div
          className="text-[9px] sm:text-[10px] font-bold mt-0.5 truncate"
          style={{ color: tone || "#707070" }}
          title={status}
        >
          {status}
        </div>
      )}
    </div>
  );
}
