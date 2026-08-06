import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BarChart3, TrendingUp } from "lucide-react";
import ParentPageHero from "@/components/parent/ParentPageHero";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import ReadHistory from "@/models/ReadHistory";
import dynamic from "next/dynamic";
// Recharts is heavy (~90 KB parsed) and never contributes to the LCP
// element — the KPI cards above the fold do. `dynamic()` splits it
// into its own chunk so the shell paints without waiting on the
// chart runtime. `ssr: false` isn't allowed inside a server
// component here, so we let SSR run (it produces near-empty SVGs
// since Recharts measures on the client anyway) and rely on the
// code-split to keep the initial JS payload small.
const AnalyticsCharts = dynamic(
  () => import("@/components/AnalyticsCharts"),
  {
    loading: () => (
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="wt-card h-64 animate-pulse" aria-hidden />
        <div className="wt-card h-64 animate-pulse" aria-hidden />
        <div className="wt-card h-64 animate-pulse" aria-hidden />
        <div className="wt-card h-64 animate-pulse" aria-hidden />
      </div>
    ),
  },
);
import type { LearningHistoryEntry } from "@/types/models";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  await dbConnect();

  const children = await Child.find({ parentId: session.user.id }).lean();
  const childIds = children.map((c) => c._id);

  // Stories + books completed counts.
  const totalStories = childIds.length > 0
    ? await Story.countDocuments({ childId: { $in: childIds } })
    : 0;

  const totalBooks = childIds.length > 0
    ? await ReadHistory.countDocuments({ childId: { $in: childIds }, completed: true })
    : 0;

  // Build per-child summaries.
  const childSummaries = children.map((c) => {
    const history = (c.learningHistory || []) as LearningHistoryEntry[];

    // Count unique modules.
    const moduleMap = new Map<string, number>();
    for (const h of history) {
      if (h.module) {
        moduleMap.set(h.module, (moduleMap.get(h.module) || 0) + 1);
      }
    }

    return {
      name: c.name as string,
      avatar: (c.avatar as string) || "👶",
      xp: (c.progress as { xp?: number })?.xp || 0,
      level: (c.progress as { level?: number })?.level || 1,
      storiesCount: 0, // filled below
      quizCount: history.filter((h) => h.module === "quiz").length,
      modulesCompleted: Array.from(moduleMap.entries()).map(([module, count]) => ({
        module,
        count,
      })),
    };
  });

  // Total quizzes across all children.
  const totalQuizzes = childSummaries.reduce((s, c) => s + c.quizCount, 0);

  // Daily activity timeline: count learning-history entries per day.
  // We intentionally do NOT sum `h.score` here — that field is mixed-
  // signal (the `/api/child/progress` path stores XP awarded ~5, but
  // `/api/child/learn/trace-attempt` stores the 0-100 accuracy score).
  // Summing them produced wildly inflated "XP" numbers that didn't
  // match the actual TOTAL XP card. Counting entries gives the parent
  // a clean engagement-per-day view that matches reality.
  // First pass: bucket by ISO date so chronological sort is correct.
  const activityByIso = new Map<string, number>();
  for (const c of children) {
    for (const h of (c.learningHistory || []) as LearningHistoryEntry[]) {
      if (!h.completedAt) continue;
      const d = new Date(h.completedAt);
      // YYYY-MM-DD key — sortable as a plain string.
      const isoKey = d.toISOString().slice(0, 10);
      activityByIso.set(isoKey, (activityByIso.get(isoKey) || 0) + 1);
    }
  }

  // Sort by ISO date ascending. We deliberately send the FULL series
  // to the client (no slice here) so the time-range selector in the
  // chart UI can filter live without a re-fetch. Each point carries
  // both the ISO key (for filtering) and the display label.
  const xpTimeline = Array.from(activityByIso.entries())
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([iso, count]) => ({
      iso,
      date: new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      xp: count,
    }));

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <ParentPageHero
        eyebrow={
          <>
            <TrendingUp size={11} /> {children.length}{" "}
            {children.length === 1 ? "child" : "children"}
          </>
        }
        title="Progress"
        accent="Analytics"
        urdu="پیش رفت کا جائزہ"
        description="Charts and totals across every kid in your family. See what's clicking, what's quiet, and which days they show up."
        gradient="linear-gradient(135deg, #3D5A55 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-white">
            <span className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center shrink-0">
              <BarChart3 size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                Family XP
              </p>
              <p className="font-black text-base sm:text-lg tabular-nums leading-tight">
                {childSummaries
                  .reduce((s, c) => s + c.xp, 0)
                  .toLocaleString()}
              </p>
            </div>
          </div>
        }
      />

      {/* Summary cards — each gets its own accent stripe + tinted bg */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: "Total XP",
            value: childSummaries
              .reduce((s, c) => s + c.xp, 0)
              .toLocaleString(),
            accent: "#E96479",
          },
          {
            label: "Stories",
            value: totalStories,
            accent: "#F59E0B",
          },
          {
            label: "Quizzes",
            value: totalQuizzes,
            accent: "#059669",
          },
          {
            label: "Books Read",
            value: totalBooks,
            accent: "#4D96FF",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="wt-card relative overflow-hidden p-3 sm:p-5 min-w-0 hover:-translate-y-0.5 transition-transform"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(77,69,93,0.55) 0%, ${stat.accent}25 100%)`,
            }}
          >
            <span
              className="absolute top-0 left-0 right-0 h-0.5"
              style={{ background: stat.accent, opacity: 0.8 }}
              aria-hidden
            />
            <div
              className="absolute -top-8 -right-8 w-24 h-24 rounded-full pointer-events-none opacity-12"
              style={{ background: stat.accent }}
              aria-hidden
            />
            <p
              className="relative text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] truncate"
              style={{ color: stat.accent }}
            >
              {stat.label}
            </p>
            <p className="relative text-xl sm:text-2xl md:text-3xl font-black mt-1 text-white tabular-nums truncate">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <AnalyticsCharts
        children={childSummaries}
        xpTimeline={xpTimeline}
        totalStories={totalStories}
        totalQuizzes={totalQuizzes}
        totalBooks={totalBooks}
      />
    </div>
  );
}
