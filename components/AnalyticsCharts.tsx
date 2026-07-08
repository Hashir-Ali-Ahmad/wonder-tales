"use client";

import { useMemo, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface ChildSummary {
  name: string;
  avatar: string;
  xp: number;
  level: number;
  storiesCount: number;
  quizCount: number;
  modulesCompleted: { module: string; count: number }[];
}

interface XpPoint {
  /** YYYY-MM-DD — used for time-range filtering. */
  iso: string;
  /** Display label like "May 15". */
  date: string;
  /** Event count for that day. */
  xp: number;
}

type RangeKey = "7" | "30" | "90" | "all";
const RANGE_OPTIONS: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "7", label: "7 days", days: 7 },
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
  { key: "all", label: "All time", days: null },
];

interface Props {
  children: ChildSummary[];
  xpTimeline: XpPoint[];
  totalStories: number;
  totalQuizzes: number;
  totalBooks: number;
}

// Palette tuned for readability on the dark slate parent dashboard.
// Slightly bumped lightness on the greens + purples vs. the original
// kid-portal palette so they don't muddy against the deep card bg.
const COLORS = ["#E96479", "#60A5FA", "#34D399", "#FFD93D", "#A78BFA", "#FF8F56"];

// Grid, axis, and tooltip styling reused across every chart in this
// component. Centralised so the "dark parent" look stays consistent.
const GRID_STROKE = "rgba(255, 255, 255, 0.08)";
const AXIS_TICK_MUTED = { fontSize: 11, fill: "rgba(255,255,255,0.55)", fontWeight: 600 };
// Bright + heavy so category labels (child names, module names) stay
// legible against the dark card — semi-transparent white washes out
// once the bar fill is near the axis.
const AXIS_TICK_LABEL = { fontSize: 12, fill: "#F5F3FF", fontWeight: 800 };

const CUSTOM_TOOLTIP_STYLE = {
  backgroundColor: "rgba(45, 39, 64, 0.97)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: "14px",
  padding: "10px 14px",
  fontSize: "13px",
  fontWeight: 700,
  color: "#F5F3FF",
  boxShadow: "0 12px 32px -8px rgba(0, 0, 0, 0.5)",
};

export default function AnalyticsCharts({
  children,
  xpTimeline,
  totalStories,
  totalQuizzes,
  totalBooks,
}: Props) {
  // Time-range selector for the activity chart. Default to 30 days —
  // matches the previous chart's window. State lives here so changing
  // the range never re-renders the rest of the dashboard.
  const [range, setRange] = useState<RangeKey>("30");

  const filteredTimeline = useMemo(() => {
    const cfg = RANGE_OPTIONS.find((r) => r.key === range);
    if (!cfg || cfg.days === null) return xpTimeline;
    // Cut off relative to TODAY (not the latest data point) so empty
    // recent days are still represented as the "last N days" — the
    // chart shows zero-activity stretches honestly.
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (cfg.days - 1));
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return xpTimeline.filter((p) => p.iso >= cutoffIso);
  }, [range, xpTimeline]);
  // Module completion data for bar chart.
  const moduleData = [
    { module: "English ABC", short: "EN", color: "#E96479" },
    { module: "Urdu ABC", short: "اردو", color: "#60A5FA" },
    { module: "Numbers", short: "123", color: "#34D399" },
    { module: "Colors", short: "Colors", color: "#A78BFA" },
    { module: "Quiz", short: "Quiz", color: "#FFD93D" },
    { module: "Books", short: "Books", color: "#FF8F56" },
  ].map((m) => {
    let total = 0;
    for (const child of children) {
      const match = child.modulesCompleted.find((mc) =>
        mc.module.toLowerCase().includes(m.module.toLowerCase().split(" ")[0])
      );
      if (match) total += match.count;
    }
    return { ...m, count: total };
  });

  // Pie chart data for content mix.
  const contentMix = [
    { name: "Stories", value: totalStories, color: "#E96479" },
    { name: "Quizzes", value: totalQuizzes, color: "#FFD93D" },
    { name: "Books", value: totalBooks, color: "#60A5FA" },
  ].filter((d) => d.value > 0);

  // Per-child XP bar chart.
  const childXpData = children.map((c, i) => ({
    name: c.name,
    xp: c.xp,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      {/* Row 1: XP Timeline + Content Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Daily Activity — Area Chart.
            Renamed from "XP Earned Over Time" because the underlying
            data is a count of learning events per day, not XP. The
            `learningHistory.score` field is mixed-signal across API
            routes (XP from /progress, accuracy from /trace-attempt)
            so summing it produced numbers that didn't match the Total
            XP card. Counting events is the honest read. */}
        <div className="wt-card lg:col-span-2 p-4 sm:p-5 md:p-6 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
            <div className="min-w-0">
              <h3 className="text-lg font-black text-white">
                Daily Learning Activity
              </h3>
              <p className="text-xs text-white/60 mt-0.5">
                How many learning events your kid completed each day.
              </p>
            </div>
            {/* Time-range pill selector */}
            <div
              role="group"
              aria-label="Activity time range"
              className="inline-flex rounded-full bg-white/8 border border-white/15 p-0.5 flex-shrink-0"
            >
              {RANGE_OPTIONS.map((opt) => {
                const active = opt.key === range;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setRange(opt.key)}
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-black transition-colors ${
                      active
                        ? "bg-[#E96479] text-white shadow"
                        : "text-white/65 hover:text-white"
                    }`}
                    aria-pressed={active}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
          {filteredTimeline.length === 0 ? (
            <p className="text-white/50 py-12 text-center font-bold">
              No activity in this range.
            </p>
          ) : (
            <div style={{ height: "clamp(200px, 32vh, 280px)" }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredTimeline}>
                <defs>
                  <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E96479" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E96479" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis
                  dataKey="date"
                  tick={AXIS_TICK_MUTED}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={AXIS_TICK_MUTED}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={CUSTOM_TOOLTIP_STYLE}
                  cursor={{ stroke: "rgba(255,255,255,0.15)", strokeWidth: 1 }}
                  formatter={(value) => [`${value} events`, "Activity"]}
                />
                <Area
                  type="monotone"
                  dataKey="xp"
                  name="Activity"
                  stroke="#E96479"
                  strokeWidth={3}
                  fill="url(#xpGradient)"
                  dot={{ fill: "#E96479", r: 3, strokeWidth: 2, stroke: "#2D2740" }}
                  activeDot={{ r: 6, fill: "#FFD93D", stroke: "#2D2740", strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Content Mix — Pie Chart */}
        <div className="wt-card p-4 sm:p-5 md:p-6 min-w-0">
          <h3 className="text-base sm:text-lg font-black text-white mb-3 sm:mb-4">Content Mix</h3>
          {contentMix.length === 0 ? (
            <p className="text-white/50 py-12 text-center font-bold">No content yet.</p>
          ) : (
            <div style={{ height: "clamp(220px, 32vh, 280px)" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={contentMix}
                  cx="50%"
                  cy="45%"
                  innerRadius="38%"
                  outerRadius="68%"
                  paddingAngle={4}
                  dataKey="value"
                  // Thin dark-slate stroke separates slices without
                  // washing them out on the dark card background.
                  stroke="#2D2740"
                  strokeWidth={2}
                >
                  {contentMix.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span style={{ color: "rgba(255,255,255,0.85)", fontWeight: 700, fontSize: 13 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Module Activity + Child XP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Module Activity — Bar Chart */}
        <div className="wt-card p-4 sm:p-5 md:p-6 min-w-0">
          <h3 className="text-base sm:text-lg font-black text-white mb-3 sm:mb-4">Learning Activity by Module</h3>
          <div style={{ height: "clamp(220px, 32vh, 280px)" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={moduleData} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis
                dataKey="short"
                tick={AXIS_TICK_LABEL}
                tickLine={false}
                axisLine={false}
                interval={0}
              />
              <YAxis
                allowDecimals={false}
                tick={AXIS_TICK_MUTED}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip
                contentStyle={CUSTOM_TOOLTIP_STYLE}
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
              />
              <Bar dataKey="count" radius={[12, 12, 0, 0]}>
                {moduleData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          </div>
        </div>

        {/* Per-Child XP — Bar Chart */}
        <div className="wt-card p-4 sm:p-5 md:p-6 min-w-0">
          <h3 className="text-base sm:text-lg font-black text-white mb-3 sm:mb-4">XP per Child</h3>
          {childXpData.length === 0 ? (
            <p className="text-white/50 py-12 text-center font-bold">No children data.</p>
          ) : (
            <div style={{ height: `clamp(${Math.max(180, childXpData.length * 56)}px, 36vh, ${Math.max(280, childXpData.length * 64)}px)` }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={childXpData} layout="vertical" barCategoryGap="25%" margin={{ left: 8, right: 12, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                <XAxis
                  type="number"
                  tick={AXIS_TICK_MUTED}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={AXIS_TICK_LABEL}
                  tickLine={false}
                  axisLine={false}
                  // Wider lane so 10+ char names (hashurali, muhammad,
                  // aisha khan, etc.) stay fully readable and have a
                  // clear gap between the label and the pink bar fill.
                  width={92}
                />
                <Tooltip
                  contentStyle={CUSTOM_TOOLTIP_STYLE}
                  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                />
                <Bar dataKey="xp" radius={[0, 12, 12, 0]}>
                  {childXpData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
