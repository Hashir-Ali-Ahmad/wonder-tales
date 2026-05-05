import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sparkles, BookOpen, Star, Play, Trophy, Library, Film, Music, Gamepad2 } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import AvatarDisplay from "@/components/AvatarDisplay";
import FloatingMascot from "@/components/Mascot";
import AmbientBackground from "@/components/AmbientBackground";
import Link from "next/link";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import type { Assignment } from "@/types/models";
import { getTodaysChallenge } from "@/lib/daily-challenge";

export default async function ChildDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id);

  if (!child) {
    redirect("/auth/signin");
  }

  const xp = child.progress?.xp || 0;
  const level = child.progress?.level || 1;
  const xpProgress = xp % 100;
  const streak = child.progress?.streak?.current || 0;
  const assignments = (child.assignments || []) as Assignment[];
  const pendingAssignment = assignments.find((a) => a.status === "pending");
  const dailyChallenge = getTodaysChallenge(session.user.id);

  // Map assignment module token to the correct child-portal route.
  // Appends ?assignment=<id> so the FinishBar can mark the mission complete.
  function missionHref(module: string, assignmentId: string): string {
    const base =
      module.startsWith("quiz/")
        ? `/child/${module}`
        : module === "stories"
          ? "/child/stories/create"
          : `/child/learn/${module}`;
    return `${base}?assignment=${assignmentId}`;
  }

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-8 relative overflow-hidden">
      <div className="calm-hide" aria-hidden="true">
        <AmbientBackground variant="stars" density="medium" />
      </div>
      {/* Child Header */}
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
          <AvatarDisplay avatar={child.avatar || session.user.avatar} size="lg" />
          <div>
            <h1 className="text-3xl font-black text-[#E96479]">Hi, {session.user?.name}!</h1>
            <div className="flex gap-2 items-center">
              <span className="bg-[#FFD93D] text-[#E96479] text-xs font-black px-2 py-0.5 rounded-full uppercase">
                Level {level}
              </span>
              <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#E96479] transition-all"
                  style={{ width: `${xpProgress}%` }}
                ></div>
              </div>
              <span className="text-xs font-bold text-[#707070]">
                {xpProgress}/100
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          {streak > 0 && (
            <div className="bg-orange-50 p-3 rounded-2xl shadow-sm border-2 border-orange-200 flex items-center gap-2" title={`${streak}-day streak!`}>
              <span className="text-lg">🔥</span>
              <span className="font-black text-orange-500">{streak}</span>
            </div>
          )}
          <div className="bg-white p-3 rounded-2xl shadow-sm border-2 border-[#E5E5E5] flex items-center gap-2">
            <Star className="text-[#FFD93D] fill-[#FFD93D]" size={20} />
            <span className="font-black text-[#4D455D]">{xp}</span>
          </div>
          <Link
            href="/child/achievements"
            className="bg-white p-3 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#E96479] font-bold flex items-center gap-2 hover:shadow-md transition-all"
            title="My Achievements"
          >
            <Trophy size={20} />
          </Link>
          <LogoutButton
            variant="child"
            className="bg-white p-3 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#707070] font-bold"
          />
        </div>
      </header>

      {/* Daily Challenge Card */}
      <div className="mb-6 bg-gradient-to-r from-[#FFD93D] to-[#FF8F56] p-6 rounded-[30px] text-[#4D455D] flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <span className="text-5xl">{dailyChallenge.emoji}</span>
          <div>
            <p className="text-xs font-black uppercase tracking-widest opacity-70">Today&apos;s Challenge</p>
            <h3 className="text-xl font-black">{dailyChallenge.title}</h3>
            <p className="font-bold opacity-80">{dailyChallenge.description} — earn {dailyChallenge.xpReward} bonus XP!</p>
          </div>
        </div>
        <Link
          href={dailyChallenge.href}
          className="bg-white text-[#E96479] px-6 py-3 rounded-2xl font-black text-lg hover:scale-105 transition-transform active:scale-95 shadow-lg whitespace-nowrap"
        >
          Let&apos;s Go!
        </Link>
      </div>

      {/* Parent Assignment Banner — only shows when a real assignment is pending */}
      {pendingAssignment && (
        <div className="mb-10 bg-[#E96479] p-8 rounded-[40px] text-white flex items-center justify-between shadow-2xl relative overflow-hidden">
          <Sparkles className="absolute left-4 top-4 opacity-20" size={64} />
          <div>
            <p className="text-sm font-black uppercase tracking-widest mb-1 opacity-80">Parent Message</p>
            <h3 className="text-2xl font-black">You have a new mission!</h3>
            <p className="font-bold">{pendingAssignment.title || "Complete your assigned mission to earn a badge."}</p>
          </div>
          <Link
            href={missionHref(pendingAssignment.module, String(pendingAssignment._id))}
            className="bg-white text-[#E96479] px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg block"
          >
            Start Mission
          </Link>
        </div>
      )}

      {/* Main Adventure Grid — My Stories is the hero (spans 2 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Link
          href="/child/stories"
          className="md:col-span-2 bg-gradient-to-br from-[#FFD93D] to-[#E96479] p-10 rounded-[50px] border-4 border-white shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group relative overflow-hidden block min-h-[240px]"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-bl-full"></div>
          <div className="absolute -bottom-6 -right-6 text-white/20 text-[180px] font-black leading-none select-none pointer-events-none">
            ✦
          </div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl w-fit p-3 mb-6">
              <BookOpen size={40} className="text-white" />
            </div>
            <h2 className="text-5xl font-black text-white mb-3 drop-shadow-sm">My Stories</h2>
            <p className="text-white/90 font-bold text-lg max-w-md">
              Read magical tales made just for you — or create a brand new one!
            </p>
            <div className="mt-auto pt-8 flex items-center gap-3">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-[#E96479] group-hover:scale-110 transition-transform shadow-lg">
                <Play fill="currentColor" size={22} />
              </div>
              <span className="text-white font-black text-lg uppercase tracking-wider">Start Reading</span>
            </div>
          </div>
        </Link>

        {[
          {
            href: "/child/learn",
            gradient: "linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)",
            solid: "#2563EB",
            title: "Learning Area",
            desc: "Alphabets, Numbers & Fun Games!",
            emoji: "🔤",
            Icon: Sparkles,
            pattern: "dots",
            tilt: "-1",
          },
          {
            href: "/child/quiz",
            gradient: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
            solid: "#059669",
            title: "Mastery Quiz",
            desc: "Test your knowledge & earn stars!",
            emoji: "⭐",
            Icon: Star,
            pattern: "none",
            tilt: "1",
          },
          {
            href: "/child/books",
            gradient: "linear-gradient(135deg, #FDBA74 0%, #EA580C 100%)",
            solid: "#EA580C",
            title: "Books",
            desc: "Read amazing stories & learn!",
            emoji: "📚",
            Icon: Library,
            pattern: "stripes",
            tilt: "-1",
          },
          {
            href: "/child/cartoons",
            gradient: "linear-gradient(135deg, #C084FC 0%, #7C3AED 100%)",
            solid: "#7C3AED",
            title: "Cartoons",
            desc: "Watch fun educational videos!",
            emoji: "🎬",
            Icon: Film,
            pattern: "none",
            tilt: "1",
          },
          {
            href: "/child/poems",
            gradient: "linear-gradient(135deg, #F9A8D4 0%, #DB2777 100%)",
            solid: "#DB2777",
            title: "Poems & Rhymes",
            desc: "AI creates rhymes just for you!",
            emoji: "🎵",
            Icon: Music,
            pattern: "none",
            tilt: "-1",
          },
          {
            href: "/child/games",
            gradient: "linear-gradient(135deg, #818CF8 0%, #4338CA 100%)",
            solid: "#4338CA",
            title: "Games",
            desc: "Play fun arcade games!",
            emoji: "🕹️",
            Icon: Gamepad2,
            pattern: "dots",
            tilt: "1",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`group relative rounded-[40px] shadow-xl hover:-translate-y-2 ${card.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"} transition-all cursor-pointer block min-h-[220px]`}
          >
            {/* Big raised emoji sticker, half-hanging off the top-right rounded corner */}
            <div
              data-calm-hide
              style={{ top: "-20px", right: "-14px", transform: "rotate(18deg)", fontSize: "72px" }}
              className="absolute z-20 leading-none drop-shadow-[0_8px_10px_rgba(0,0,0,0.4)] group-hover:scale-110 group-hover:rotate-[25deg] transition-transform pointer-events-none select-none"
            >
              {card.emoji}
            </div>

            {/* Clipped card body carrying the gradient + pattern */}
            <div
              style={{ background: card.gradient }}
              className="relative h-full rounded-[40px] overflow-hidden p-8 text-white"
            >
              {card.pattern === "dots" && (
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)",
                    backgroundSize: "22px 22px",
                  }}
                />
              )}
              {card.pattern === "stripes" && (
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 16px)",
                  }}
                />
              )}

              <div className="relative z-10 flex flex-col h-full">
                <div className="bg-white/25 backdrop-blur-sm rounded-2xl w-fit p-3 mb-5 -rotate-6 group-hover:rotate-6 transition-transform">
                  <card.Icon size={36} className="text-white" />
                </div>
                <h2 className="text-3xl font-black mb-2 drop-shadow-sm">{card.title}</h2>
                <p className="text-white/90 font-bold">{card.desc}</p>

                <div className="mt-auto pt-6">
                  <span
                    style={{ color: card.solid }}
                    className="inline-flex items-center gap-2 bg-white px-5 py-2.5 rounded-full font-black text-sm uppercase tracking-wider shadow-lg group-hover:scale-105 transition-transform"
                  >
                    Let&apos;s Go <Play fill="currentColor" size={14} />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="calm-hide" aria-hidden="true">
        <FloatingMascot
          position="bottom-right"
          size={100}
          message={`Hi ${session.user?.name}! Ready for an adventure?`}
        />
      </div>
    </div>
  );
}
