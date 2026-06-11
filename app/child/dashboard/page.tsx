import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sparkles, BookOpen, Play, Library, Film, Music, Gamepad2, Star, Palette } from "lucide-react";
import AvatarDisplay from "@/components/AvatarDisplay";
import AmbientBackground from "@/components/AmbientBackground";
import ShopThemeBackdrop from "@/components/shop/ShopThemeBackdrop";
import InlineStarChip from "@/components/shop/InlineStarChip";
import InlineStreakChip from "@/components/InlineStreakChip";
import BirthdayTakeover from "@/components/BirthdayTakeover";
import DashboardMenu from "@/components/screen-safety/DashboardMenu";
import BadgeCelebration from "@/components/BadgeCelebration";
import StreakCelebration from "@/components/StreakCelebration";
import KidsTour from "@/components/KidsTour";
import { BADGES } from "@/lib/badges";
import Link from "next/link";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import type { Assignment } from "@/types/models";
import { getTodaysChallenge } from "@/lib/daily-challenge";
import { updateStreak } from "@/lib/streak";
import mongoose from "mongoose";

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

  // Read birthday fields via the raw MongoDB driver. The Mongoose
  // model can be cached against an older schema in dev (hot-reload
  // quirk) and silently filter out `dob` / `lastBirthdayCelebrated`
  // even when they exist in the DB. The raw driver returns whatever's
  // on the document.
  const birthdayDoc = (await Child.collection.findOne(
    { _id: new mongoose.Types.ObjectId(session.user.id) },
    { projection: { dob: 1, lastBirthdayCelebrated: 1 } },
  )) as { dob?: string; lastBirthdayCelebrated?: number } | null;
  const dob = birthdayDoc?.dob ?? "";
  const lastBirthdayCelebrated = birthdayDoc?.lastBirthdayCelebrated ?? 0;

  // Daily-presence streak: bump on every dashboard load. updateStreak is
  // idempotent — same-day visits don't double-count, consecutive days
  // increment, gaps of 2+ days reset to 1. This way the streak reflects
  // "days the child showed up" rather than only days they earned XP.
  const presenceStreak = await updateStreak(session.user.id);

  const xp = child.progress?.xp || 0;
  const level = child.progress?.level || 1;
  const xpProgress = xp % 100;
  const streak = presenceStreak.current;
  const shields = presenceStreak.shields;
  const earnedBadges: string[] = child.progress?.badges || [];
  const badgeCatalog = Object.fromEntries(
    BADGES.map((b) => [b.id, { title: b.name, emoji: b.emoji, description: b.description }])
  );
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
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 md:p-5 flex flex-col gap-3 relative">
      <BadgeCelebration earned={earnedBadges} catalog={badgeCatalog} />
      <StreakCelebration streak={streak} />
      <BirthdayTakeover
        dob={dob}
        lastBirthdayCelebrated={lastBirthdayCelebrated}
        name={session.user?.name || "friend"}
      />
      <KidsTour />
      <div className="calm-hide" aria-hidden="true">
        <AmbientBackground variant="stars" density="medium" />
      </div>
      {/* v6.7 — paint the kid's equipped shop theme behind the cards
          as a full illustrated scene (Truck Art, Jungle, Space, Mosque
          of Lights). Opacity 0.5 was 0.85 — at the higher value, dark
          themes (Jungle's emerald bottom + Space's midnight navy) bled
          through the cards strongly enough that parents read it as
          "a dark overlay is covering the screen". 0.5 keeps the scene
          recognisable but lets the warm cream page bg breathe through. */}
      <ShopThemeBackdrop opacity={0.5} />

      {/* Slim Header — avatar + name + level only. Everything else lives
          inside the hamburger menu so the dashboard cards have room. */}
      <header className="flex-shrink-0 flex justify-between items-center gap-3 relative z-10">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <AvatarDisplay avatar={child.avatar || session.user.avatar} size="md" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-[#E96479] truncate leading-tight">
              Hi, {session.user?.name}!
            </h1>
            {/* Meta row. On mobile we hide the decorative XP bar — the
                Lvl pill already conveys the level, and dropping the bar
                gives the star chip room to sit beside Lvl without
                squashing anything. On sm+ all three (Lvl + XP + Star)
                appear together. The star chip stays here (not on the
                right of the avatar row) so the kid's name keeps the
                full row width — long names like "Hashir Ali Ahmed"
                truncate as late as possible. */}
            <div className="flex gap-2 items-center mt-0.5">
              <span className="bg-[#FFD93D] text-[#E96479] text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex-shrink-0">
                Lvl {level}
              </span>
              <div className="hidden sm:block flex-1 max-w-[140px] h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#E96479] transition-all" style={{ width: `${xpProgress}%` }} />
              </div>
              <span className="text-[10px] font-bold text-[#707070] hidden sm:inline">{xpProgress}/100</span>
              <InlineStarChip />
              <InlineStreakChip streak={streak} shields={shields} />
            </div>
          </div>
        </div>

        <DashboardMenu xp={xp} streak={streak} />
      </header>

      {/* Slim banners row — Daily challenge + (optional) Parent mission.
          When a mission is assigned, both banners share the row at sm+; on
          small phones they stack into two slim rows so neither gets squashed. */}
      <div className={`flex-shrink-0 grid gap-2 sm:gap-3 relative z-10 ${pendingAssignment ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
        <Link
          href={dailyChallenge.href}
          className="bg-gradient-to-r from-[#FFD93D] to-[#FF8F56] px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-[#4D455D] flex items-center justify-between shadow-md hover:shadow-lg transition-shadow min-w-0"
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="text-2xl sm:text-3xl flex-shrink-0">{dailyChallenge.emoji}</span>
            <div className="min-w-0">
              <p className="text-[9px] font-black uppercase tracking-widest opacity-70 truncate">Today&apos;s Challenge</p>
              <h3 className="text-xs sm:text-sm font-black truncate">
                {dailyChallenge.title}
                <span className="opacity-70 font-bold"> · +{dailyChallenge.xpReward} XP</span>
              </h3>
            </div>
          </div>
          <span className="bg-white text-[#E96479] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap flex-shrink-0">
            Go!
          </span>
        </Link>

        {pendingAssignment && (
          <Link
            href={missionHref(pendingAssignment.module, String(pendingAssignment._id))}
            className="bg-[#E96479] px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-white flex items-center justify-between shadow-md hover:shadow-lg transition-shadow min-w-0"
          >
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Sparkles className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6" />
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-80 truncate">Parent Mission</p>
                <h3 className="text-xs sm:text-sm font-black truncate">{pendingAssignment.title || "New mission!"}</h3>
              </div>
            </div>
            <span className="bg-white text-[#E96479] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap flex-shrink-0">
              Start
            </span>
          </Link>
        )}
      </div>

      {/* Adventure grid — fills remaining viewport height. Always 3 cols × 3 rows
          (even on tablet portrait at 580px) so the dashboard fits 100vh on
          every kid-target device. Hero "My Stories" spans 2 cols on row 1. */}
      <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-3 gap-2 sm:gap-3 relative z-10">
        <Link
          href="/child/stories"
          className="col-span-2 bg-gradient-to-br from-[#E96479] to-[#FFD93D] rounded-2xl lg:rounded-3xl border-2 border-white shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden block min-h-0"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-bl-full pointer-events-none"></div>
          <div className="absolute -bottom-6 -right-6 text-white/20 text-[120px] lg:text-[150px] font-black leading-none select-none pointer-events-none">
            ✦
          </div>
          <div className="relative z-10 flex flex-col h-full p-3 sm:p-4 lg:p-5">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg sm:rounded-xl w-fit p-1.5 sm:p-2">
              <BookOpen className="text-white w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
            </div>
            <h2
              className="text-xl sm:text-2xl lg:text-4xl font-black text-white leading-tight mt-1.5 sm:mt-2"
              style={{ textShadow: "0 2px 4px rgba(0,0,0,0.25)" }}
            >
              My Stories
            </h2>
            <p
              className="text-white font-bold text-[11px] sm:text-sm lg:text-base mt-1 max-w-md hidden sm:block"
              style={{ textShadow: "0 1px 2px rgba(0,0,0,0.25)" }}
            >
              Read magical tales made just for you — or create a brand new one!
            </p>
            <div className="mt-auto pt-2 flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-white rounded-full flex items-center justify-center text-[#E96479] group-hover:scale-110 transition-transform shadow-lg flex-shrink-0">
                <Play fill="currentColor" className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
              </div>
              <span className="text-white font-black text-[11px] sm:text-sm lg:text-base uppercase tracking-wider">
                Start Reading
              </span>
            </div>
          </div>
        </Link>

        {[
          {
            href: "/child/favorites",
            gradient: "linear-gradient(135deg, #D9536C 0%, #FFB347 50%, #FFD93D 100%)",
            solid: "#D9536C",
            title: "Favorites",
            desc: "Your starred adventures!",
            emoji: "⭐",
            Icon: Star,
            pattern: "stripes",
            tilt: "-1",
          },
          {
            href: "/child/learn",
            gradient: "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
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
            gradient: "linear-gradient(135deg, #059669 0%, #34D399 100%)",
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
            gradient: "linear-gradient(135deg, #EA580C 0%, #FDBA74 100%)",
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
            gradient: "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
            solid: "#7C3AED",
            title: "Cartoons",
            desc: "Watch fun educational videos!",
            emoji: "🎬",
            Icon: Film,
            pattern: "none",
            tilt: "1",
          },
          // TEMP: Poems & Rhymes tile hidden from the kid dashboard
          // until the Hinglish-leak fix in /api/child/poems/generate is
          // verified across more topics. Uncomment to restore.
          // {
          //   href: "/child/poems",
          //   gradient: "linear-gradient(135deg, #DB2777 0%, #F9A8D4 100%)",
          //   solid: "#DB2777",
          //   title: "Poems & Rhymes",
          //   desc: "AI creates rhymes just for you!",
          //   emoji: "🎵",
          //   Icon: Music,
          //   pattern: "none",
          //   tilt: "-1",
          // },
          {
            href: "/child/draw",
            gradient: "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FACC15 100%)",
            solid: "#E11D48",
            title: "Drawing Studio",
            desc: "Paint, colour-in and create!",
            emoji: "🎨",
            Icon: Palette,
            pattern: "stripes",
            tilt: "-1",
          },
          {
            href: "/child/games",
            gradient: "linear-gradient(135deg, #4338CA 0%, #818CF8 100%)",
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
            className={`group relative rounded-2xl lg:rounded-3xl shadow-lg hover:-translate-y-1 ${card.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"} transition-all cursor-pointer block min-h-0`}
          >
            <div
              data-calm-hide
              className="absolute z-20 leading-none drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)] group-hover:scale-110 transition-transform pointer-events-none select-none text-[34px] sm:text-[44px] lg:text-[60px]"
              style={{ top: "-12px", right: "-8px", transform: "rotate(18deg)" }}
            >
              {card.emoji}
            </div>

            <div
              style={{ background: card.gradient }}
              className="relative h-full rounded-2xl lg:rounded-3xl overflow-hidden p-3 sm:p-4 lg:p-5 text-white flex flex-col"
            >
              {card.pattern === "dots" && (
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
              )}
              {card.pattern === "stripes" && (
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
                  }}
                />
              )}

              <div className="relative z-10 flex flex-col h-full">
                <div className="bg-white/25 backdrop-blur-sm rounded-lg sm:rounded-xl w-fit p-1.5 sm:p-2 -rotate-6 group-hover:rotate-6 transition-transform">
                  <card.Icon className="text-white w-4 h-4 sm:w-5 sm:h-5 lg:w-7 lg:h-7" />
                </div>
                <h2
                  className="text-sm sm:text-lg lg:text-2xl font-black leading-tight mt-1.5 sm:mt-2.5"
                  style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
                >
                  {card.title}
                </h2>
                <p
                  className="text-white font-bold text-[11px] lg:text-sm mt-0.5 sm:mt-1 hidden sm:block"
                  style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                >
                  {card.desc}
                </p>

                <div className="mt-auto pt-1.5 sm:pt-3">
                  <span
                    style={{ color: card.solid }}
                    className="inline-flex items-center gap-1 sm:gap-1.5 bg-white px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full font-black text-[10px] sm:text-xs lg:text-sm uppercase tracking-wider shadow group-hover:scale-105 transition-transform whitespace-nowrap"
                  >
                    Let&apos;s Go <Play fill="currentColor" className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

    </div>
  );
}
