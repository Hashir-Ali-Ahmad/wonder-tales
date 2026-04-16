"use client";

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
  date: string;
  xp: number;
}

interface Props {
  children: ChildSummary[];
  xpTimeline: XpPoint[];
  totalStories: number;
  totalQuizzes: number;
  totalBooks: number;
}

const COLORS = ["#E96479", "#4D96FF", "#6BCB77", "#FFD93D", "#9575CD", "#FF8F56"];

const CUSTOM_TOOLTIP_STYLE = {
  backgroundColor: "#fff",
  border: "2px solid #E5E5E5",
  borderRadius: "16px",
  padding: "12px 16px",
  fontSize: "14px",
  fontWeight: 700,
  color: "#4D455D",
};

export default function AnalyticsCharts({
  children,
  xpTimeline,
  totalStories,
  totalQuizzes,
  totalBooks,
}: Props) {
  // Module completion data for bar chart.
  const moduleData = [
    { module: "English ABC", short: "EN", color: "#E96479" },
    { module: "Urdu ABC", short: "اردو", color: "#4D96FF" },
    { module: "Numbers", short: "123", color: "#6BCB77" },
    { module: "Colors", short: "Colors", color: "#9575CD" },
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
    { name: "Books", value: totalBooks, color: "#4D96FF" },
  ].filter((d) => d.value > 0);

  // Per-child XP bar chart.
  const childXpData = children.map((c, i) => ({
    name: c.name,
    xp: c.xp,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="space-y-8">
      {/* Row 1: XP Timeline + Content Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* XP Over Time — Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E5E5E5]">
          <h3 className="text-lg font-bold text-[#4D455D] mb-4">XP Earned Over Time</h3>
          {xpTimeline.length === 0 ? (
            <p className="text-[#A0A0A0] py-12 text-center">No activity data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={xpTimeline}>
                <defs>
                  <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E96479" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#E96479" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#A0A0A0", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#A0A0A0", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="xp"
                  stroke="#E96479"
                  strokeWidth={3}
                  fill="url(#xpGradient)"
                  dot={{ fill: "#E96479", r: 4, strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#E96479", stroke: "#fff", strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Content Mix — Pie Chart */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5]">
          <h3 className="text-lg font-bold text-[#4D455D] mb-4">Content Mix</h3>
          {contentMix.length === 0 ? (
            <p className="text-[#A0A0A0] py-12 text-center">No content yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={contentMix}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {contentMix.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span style={{ color: "#4D455D", fontWeight: 700, fontSize: 13 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 2: Module Activity + Child XP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module Activity — Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5]">
          <h3 className="text-lg font-bold text-[#4D455D] mb-4">Learning Activity by Module</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={moduleData} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false} />
              <XAxis
                dataKey="short"
                tick={{ fontSize: 12, fill: "#707070", fontWeight: 700 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#A0A0A0", fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
              <Bar dataKey="count" radius={[12, 12, 0, 0]}>
                {moduleData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-Child XP — Bar Chart */}
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5]">
          <h3 className="text-lg font-bold text-[#4D455D] mb-4">XP per Child</h3>
          {childXpData.length === 0 ? (
            <p className="text-[#A0A0A0] py-12 text-center">No children data.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={childXpData} layout="vertical" barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: "#A0A0A0", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 14, fill: "#4D455D", fontWeight: 700 }}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} />
                <Bar dataKey="xp" radius={[0, 12, 12, 0]}>
                  {childXpData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
