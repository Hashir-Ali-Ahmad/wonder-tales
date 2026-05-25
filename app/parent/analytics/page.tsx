import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BarChart3 } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import ReadHistory from "@/models/ReadHistory";
import AnalyticsCharts from "@/components/AnalyticsCharts";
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
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#4D455D] flex items-center gap-2">
          <BarChart3 className="text-[#E96479] flex-shrink-0" size={24} />
          Progress Analytics
        </h1>
        <p className="text-sm sm:text-base text-[#707070] mt-1">
          Visual overview of your children&apos;s learning journey.
        </p>
      </div>

      {/* Summary cards — 2 cols on phones, 4 on tablet+. Tighter padding
          and smaller value text on small screens so 4-digit totals
          don't overflow the card. */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Total XP", value: childSummaries.reduce((s, c) => s + c.xp, 0).toLocaleString(), color: "text-[#E96479]" },
          { label: "Stories", value: totalStories, color: "text-[#FFD93D]" },
          { label: "Quizzes", value: totalQuizzes, color: "text-[#6BCB77]" },
          { label: "Books Read", value: totalBooks, color: "text-[#4D96FF]" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-3 sm:p-5 rounded-2xl border border-[#E5E5E5] min-w-0">
            <p className="text-[10px] sm:text-xs font-bold text-[#A0A0A0] uppercase tracking-wider truncate">{stat.label}</p>
            <p className={`text-xl sm:text-2xl md:text-3xl font-black mt-1 ${stat.color} tabular-nums truncate`}>{stat.value}</p>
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
