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
  if (!session || session.user.role !== "parent") {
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

  // XP timeline: aggregate learningHistory dates into daily XP totals.
  const xpByDate = new Map<string, number>();
  for (const c of children) {
    for (const h of (c.learningHistory || []) as LearningHistoryEntry[]) {
      if (h.completedAt && h.score) {
        const dateKey = new Date(h.completedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        xpByDate.set(dateKey, (xpByDate.get(dateKey) || 0) + h.score);
      }
    }
  }

  // Sort by date and keep last 30 entries.
  const xpTimeline = Array.from(xpByDate.entries())
    .map(([date, xp]) => ({ date, xp }))
    .slice(-30);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#4D455D] flex items-center gap-2">
          <BarChart3 className="text-[#E96479]" size={28} />
          Progress Analytics
        </h1>
        <p className="text-[#707070] mt-1">
          Visual overview of your children&apos;s learning journey.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total XP", value: childSummaries.reduce((s, c) => s + c.xp, 0).toLocaleString(), color: "bg-red-50 text-[#E96479]" },
          { label: "Stories", value: totalStories, color: "bg-yellow-50 text-[#FFD93D]" },
          { label: "Quizzes", value: totalQuizzes, color: "bg-green-50 text-[#6BCB77]" },
          { label: "Books Read", value: totalBooks, color: "bg-blue-50 text-[#4D96FF]" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-5 rounded-2xl border border-[#E5E5E5]">
            <p className="text-xs font-bold text-[#A0A0A0] uppercase tracking-wider">{stat.label}</p>
            <p className={`text-3xl font-black mt-1 ${stat.color.split(" ")[1]}`}>{stat.value}</p>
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
