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
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-[#E96479]">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Children</p>
            <p className="text-2xl font-bold text-[#4D455D]">{children.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Avg. XP</p>
            <p className="text-2xl font-bold text-[#4D455D]">{avgXp.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Stories</p>
            <p className="text-2xl font-bold text-[#4D455D]">{totalStories}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-[#E96479]">
            <Star size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#707070]">Quizzes done</p>
            <p className="text-2xl font-bold text-[#4D455D]">{totalQuizzes}</p>
          </div>
        </div>
      </div>

      {/* Today snapshot — what the kids did today, glanceable. */}
      <TodaySnapshot />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Children List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#4D455D]">Family Members</h2>
            <Link href="/parent/children" className="text-[#E96479] font-bold text-sm hover:underline">Manage all</Link>
          </div>
          
          {children.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-[#E5E5E5] p-12 text-center">
              <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-4 text-[#707070]">
                <Plus size={32} />
              </div>
              <h3 className="font-bold text-[#4D455D] text-lg">No kids added yet</h3>
              <p className="text-[#707070] mb-6">Create a profile for your child to start their magical adventure!</p>
              <Link href="/parent/children" className="bg-[#E96479] text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:shadow-red-200 transition-all active:scale-95 inline-block">
                Add Child Profile
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {children.map((child) => (
                <div key={child._id} className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-4 hover:border-[#FFD93D] transition-all group">
                  <div className="w-16 h-16 bg-[#FFD93D]/20 rounded-full border-2 border-[#FFD93D] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                    {child.avatar || "👶"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-[#4D455D] text-lg">{child.name}</h3>
                    <p className="text-xs text-[#707070] font-medium uppercase tracking-wider mb-2">Level {child.progress?.level || 1}</p>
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
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E5E5E5]">
            <h2 className="text-lg font-bold text-[#4D455D] mb-4 flex items-center gap-2">
              🏆 This Week&apos;s Leaderboard
            </h2>
            <div className="space-y-3">
              {[...children]
                .sort((a, b) => (b.progress?.xp || 0) - (a.progress?.xp || 0))
                .map((child, i) => (
                  <div key={child._id} className="flex items-center gap-3 p-3 bg-[#FFFDD0] rounded-2xl">
                    <span className="text-2xl font-black text-[#E96479] w-8 text-center">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </span>
                    <span className="text-xl">{child.avatar || "👶"}</span>
                    <span className="font-bold text-[#4D455D] flex-1">{child.name}</span>
                    <span className="font-black text-[#E96479]">{child.progress?.xp || 0} XP</span>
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
