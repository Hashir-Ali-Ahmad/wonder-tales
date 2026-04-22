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
  function missionHref(module: string): string {
    if (module.startsWith("quiz/")) return `/child/${module}`;
    if (module === "stories") return "/child/stories/create";
    return `/child/learn/${module}`;
  }

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-8 relative overflow-hidden">
      <AmbientBackground variant="stars" density="medium" />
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
            href={missionHref(pendingAssignment.module)}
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

        <Link href="/child/learn" className="bg-white p-8 rounded-[40px] border-4 border-blue-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-blue-50 rounded-full"></div>
          <Sparkles size={48} className="text-blue-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Learning Area</h2>
          <p className="text-[#707070] font-bold">Alphabets, Numbers and Fun Games!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>

        <Link href="/child/quiz" className="bg-white p-8 rounded-[40px] border-4 border-green-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-green-50 rounded-full"></div>
          <Star size={48} className="text-green-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Mastery Quiz</h2>
          <p className="text-[#707070] font-bold">Test your knowledge and earn stars!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>

        <Link href="/child/books" className="bg-white p-8 rounded-[40px] border-4 border-orange-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-orange-50 rounded-full"></div>
          <Library size={48} className="text-orange-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Books</h2>
          <p className="text-[#707070] font-bold">Read amazing stories and learn!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>

        <Link href="/child/cartoons" className="bg-white p-8 rounded-[40px] border-4 border-purple-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-purple-50 rounded-full"></div>
          <Film size={48} className="text-purple-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Cartoons</h2>
          <p className="text-[#707070] font-bold">Watch fun educational videos!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>

        <Link href="/child/poems" className="bg-white p-8 rounded-[40px] border-4 border-pink-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-pink-50 rounded-full"></div>
          <Music size={48} className="text-pink-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Poems & Rhymes</h2>
          <p className="text-[#707070] font-bold">AI creates rhymes just for you!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>

        <Link href="/child/games" className="bg-white p-8 rounded-[40px] border-4 border-indigo-400 shadow-xl card-tilt sparkle-click cursor-pointer group relative overflow-hidden block">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-indigo-50 rounded-full"></div>
          <Gamepad2 size={48} className="text-indigo-500 mb-6" />
          <h2 className="text-3xl font-black text-[#4D455D] mb-2">Games</h2>
          <p className="text-[#707070] font-bold">Play fun arcade games!</p>
          <div className="mt-8 flex justify-end">
            <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <Play fill="currentColor" size={20} />
            </div>
          </div>
        </Link>
      </div>

      <FloatingMascot
        position="bottom-right"
        size={100}
        message={`Hi ${session.user?.name}! Ready for an adventure?`}
      />
    </div>
  );
}
