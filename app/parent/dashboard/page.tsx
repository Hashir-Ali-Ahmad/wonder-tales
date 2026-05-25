import { Plus, Users, BookOpen, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LiveActivityFeed from "@/components/LiveActivityFeed";
import HealthyHabitsWidget from "@/components/HealthyHabitsWidget";
import PWAInstall from "@/components/PWAInstall";
import TodaySnapshot from "@/components/TodaySnapshot";
import type { LearningHistoryEntry } from "@/types/models";

export default async function ParentDashboard() {
  const session = await getServerSession(authOptions);
  await dbConnect();

  const children = await Child.find({ parentId: session?.user?.id! });

  // First-time parent? Send them through onboarding.
  if (children.length === 0) {
    redirect("/parent/onboard");
  }

  const childIds = children.map((c) => c._id);

  // Compute real stats
  const totalStories = childIds.length > 0
    ? await Story.countDocuments({ childId: { $in: childIds } })
    : 0;

  const avgXp = children.length > 0
    ? Math.round(children.reduce((sum, c) => sum + (c.progress?.xp || 0), 0) / children.length)
    : 0;

  const totalQuizzes = children.reduce((sum, c) => {
    const history = (c.learningHistory || []) as LearningHistoryEntry[];
    const quizEntries = history.filter((h) => h.module === "quiz");
    return sum + quizEntries.length;
  }, 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Quick Stats — 2 cols on phones, 4 cols on tablet+. Padding +
          icon sizes scale down on mobile so 4 cards still breathe. */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        {[
          {
            label: "Children",
            value: children.length,
            icon: <Users size={20} />,
            iconBg: "bg-[#FFD93D]/20",
            iconColor: "text-[#E96479]",
          },
          {
            label: "Avg. XP",
            value: avgXp.toLocaleString(),
            icon: <TrendingUp size={20} />,
            iconBg: "bg-green-100",
            iconColor: "text-green-600",
          },
          {
            label: "Stories",
            value: totalStories,
            icon: <BookOpen size={20} />,
            iconBg: "bg-purple-100",
            iconColor: "text-purple-600",
          },
          {
            label: "Quizzes",
            value: totalQuizzes,
            icon: <Star size={20} />,
            iconBg: "bg-[#FFD93D]/20",
            iconColor: "text-[#E96479]",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white p-3 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] flex items-center gap-2 sm:gap-3 md:gap-4 hover:shadow-md transition-shadow min-w-0"
          >
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.iconBg} rounded-xl sm:rounded-2xl flex items-center justify-center ${stat.iconColor} flex-shrink-0`}
            >
              {stat.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-sm font-medium text-[#707070] truncate">
                {stat.label}
              </p>
              <p className="text-lg sm:text-2xl font-bold text-[#4D455D] tabular-nums truncate">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Today snapshot — what the kids did today, glanceable. */}
      <TodaySnapshot />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        {/* Children List */}
        <div className="lg:col-span-2 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-[#4D455D]">Family Members</h2>
            <Link href="/parent/children" className="text-[#E96479] font-bold text-xs sm:text-sm hover:underline flex-shrink-0">Manage all</Link>
          </div>

          {children.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-[#E5E5E5] p-6 sm:p-12 text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-4 text-[#707070]">
                <Plus size={28} />
              </div>
              <h3 className="font-bold text-[#4D455D] text-base sm:text-lg">No kids added yet</h3>
              <p className="text-[#707070] mb-6 text-sm">Create a profile for your child to start their magical adventure!</p>
              <Link href="/parent/children" className="bg-[#E96479] text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:shadow-red-200 transition-all active:scale-95 inline-block w-full sm:w-auto">
                Add Child Profile
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {children.map((child) => (
                <div key={child._id} className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] flex items-center gap-3 sm:gap-4 hover:border-[#FFD93D] transition-all group min-w-0">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-[#FFD93D]/20 rounded-full border-2 border-[#FFD93D] flex items-center justify-center text-xl sm:text-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                    {child.avatar || "👶"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#4D455D] text-base sm:text-lg truncate">{child.name}</h3>
                    <p className="text-[10px] sm:text-xs text-[#707070] font-medium uppercase tracking-wider mb-1.5 sm:mb-2">Level {child.progress?.level || 1}</p>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#E96479]"
                        style={{ width: `${(child.progress?.xp % 100) || 20}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Family Leaderboard — This Week */}
        {children.length > 1 && (
          <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#4D455D] mb-4 flex items-center gap-2">
              🏆 This Week&apos;s Leaderboard
            </h2>
            <div className="space-y-2 sm:space-y-3">
              {[...children]
                .sort((a, b) => (b.progress?.xp || 0) - (a.progress?.xp || 0))
                .map((child, i) => (
                  <div key={child._id} className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-[#FFFDD0] rounded-xl sm:rounded-2xl min-w-0">
                    <span className="text-xl sm:text-2xl font-black text-[#E96479] w-7 sm:w-8 text-center flex-shrink-0">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </span>
                    <span className="text-lg sm:text-xl flex-shrink-0">{child.avatar || "👶"}</span>
                    <span className="font-bold text-[#4D455D] flex-1 text-sm sm:text-base truncate">{child.name}</span>
                    <span className="font-black text-[#E96479] text-sm sm:text-base whitespace-nowrap flex-shrink-0">{child.progress?.xp || 0} XP</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Healthy Habits — screen-time bar chart per child */}
        <HealthyHabitsWidget
          children={children.map((c: any) => ({
            _id: String(c._id),
            name: c.name,
            avatar: c.avatar || "👶",
          }))}
        />

        {/* Live Activity (Socket.IO) */}
        <LiveActivityFeed parentId={session?.user?.id!} />
      </div>

      {/* "Add to Home Screen" prompt — only fires on browsers that
          support beforeinstallprompt and only the first time. */}
      <PWAInstall />
    </div>
  );
}
