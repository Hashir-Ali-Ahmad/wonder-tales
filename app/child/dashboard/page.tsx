import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Sparkles,
  BookOpen,
  Play,
  Library,
  Film,
  Gamepad2,
  Star,
  Palette,
  ArrowRight,
} from "lucide-react";
import AvatarDisplay from "@/components/AvatarDisplay";
import InlineStarChip from "@/components/shop/InlineStarChip";
import InlineStreakChip from "@/components/InlineStreakChip";
import KidPlanChip from "@/components/child/KidPlanChip";
import { resolveEntitlementsForActor } from "@/lib/entitlements-server";
import DashboardMenu from "@/components/screen-safety/DashboardMenu";
// The four celebration overlays (Badge/Streak/Birthday/KidsTour) are
// bundled inside DashboardOverlays as ssr:false dynamic imports, so
// they don't ship, parse, or hydrate as part of the dashboard's
// initial client chunk. Saves ~120ms of TBT on Moto G Power emulation.
import DashboardOverlays from "@/components/child/DashboardOverlays";
import { BADGES } from "@/lib/badges";
import Link from "next/link";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import type { Assignment, LearningHistoryEntry } from "@/types/models";
import { getTodaysChallenge } from "@/lib/daily-challenge";
import { updateStreak } from "@/lib/streak";
import mongoose from "mongoose";

export default async function ChildDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();

  // Fire the Mongo reads in parallel — they don't depend on each other.
  // Previously they ran sequentially and added ~150ms to TTFB on cold
  // connections. Promise.all halves the DB critical path.
  // `actor` walks child → parent to resolve the account's plan (the
  // plan lives on the parent User, never on the Child doc).
  const [child, birthdayDoc, presenceStreak, actor] = await Promise.all([
    Child.findById(session.user.id),
    Child.collection.findOne(
      { _id: new mongoose.Types.ObjectId(session.user.id) },
      { projection: { dob: 1, lastBirthdayCelebrated: 1 } },
    ) as Promise<{
      dob?: string;
      lastBirthdayCelebrated?: number;
    } | null>,
    updateStreak(session.user.id),
    resolveEntitlementsForActor(session),
  ]);

  if (!child) {
    redirect("/auth/signin");
  }

  const kidPlan = actor?.entitlements.plan ?? "free";

  const dob = birthdayDoc?.dob ?? "";
  const lastBirthdayCelebrated = birthdayDoc?.lastBirthdayCelebrated ?? 0;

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

  // Continue-where-you-left-off: pick the most recent learningHistory
  // entry. Kids don't want to re-navigate a 3-level menu just to
  // resume the reading blend they closed 2 minutes ago. Only surface
  // if the entry is fresh (< 7 days) — a month-old prompt is noise.
  const history = (child.learningHistory || []) as LearningHistoryEntry[];
  const lastEntry = [...history]
    .filter((h) => h.module && h.completedAt)
    .sort((a, b) => {
      const ta = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const tb = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return tb - ta;
    })[0];
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const continueEntry =
    lastEntry &&
    lastEntry.completedAt &&
    Date.now() - new Date(lastEntry.completedAt).getTime() < SEVEN_DAYS_MS
      ? lastEntry
      : null;
  const continueLabel = continueEntry
    ? (() => {
        const parts = (continueEntry.module ?? "").split("/");
        return parts[parts.length - 1]?.replace(/-/g, " ") ?? "activity";
      })()
    : null;
  const continueHref = continueEntry
    ? continueEntry.module?.startsWith("quiz/")
      ? `/child/${continueEntry.module}`
      : `/child/learn/${continueEntry.module}`
    : null;

  // Time-of-day greeting. Pakistan is UTC+5 (no DST) so the server
  // hour offset is the kid's local hour for any deployment region —
  // we add the offset rather than trust the host clock.
  const hourPK = (new Date().getUTCHours() + 5) % 24;
  const greeting =
    hourPK < 12 ? "Good morning" : hourPK < 17 ? "Good afternoon" : "Good evening";
  const greetingUrdu =
    hourPK < 12 ? "صبح بخیر" : hourPK < 17 ? "سہ پہر بخیر" : "شام بخیر";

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
      {/* Overlays are code-split + hydration-deferred. See the
          comment on DashboardOverlays for the full story. */}
      <DashboardOverlays
        earnedBadges={earnedBadges}
        badgeCatalog={badgeCatalog}
        streak={streak}
        dob={dob}
        lastBirthdayCelebrated={lastBirthdayCelebrated}
        name={session.user?.name || "friend"}
      />
      {/* AmbientBackground + ShopThemeBackdrop both now live inside
          DashboardOverlays with defer-hydrate policy. */}

      {/* Premium header: avatar with circular XP ring + bilingual greeting +
          tidy stats chip row. The menu button is fixed-positioned by
          DashboardMenu itself (top-right of viewport) so we reserve a
          pr-14 gutter here to keep content from sliding under it. */}
      <header className="flex-shrink-0 flex items-center gap-3 relative z-10 pr-14 md:pr-16">
        <AvatarWithRing
          avatar={child.avatar || session.user.avatar}
          xpProgress={xpProgress}
          level={level}
        />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#707070] truncate flex items-center gap-2 leading-none">
            <span>{greeting}</span>
            <span
              className="text-sm sm:text-base normal-case tracking-normal text-[#7C3AED] -translate-y-px"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              {greetingUrdu}
            </span>
          </p>
          <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-[#3D3548] truncate leading-tight mt-1">
            Hi, <span className="text-[#E96479]">{session.user?.name}</span>
            <span className="text-[#FFD93D] ml-1">!</span>
          </h1>
          <div className="flex gap-1.5 items-center mt-2 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-[#3D3548] text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">
              <Sparkles size={10} className="text-[#FFD93D]" /> Lvl {level}
            </span>
            <InlineStarChip />
            <InlineStreakChip streak={streak} shields={shields} />
            {/* Renders nothing on Free — kids get no billing messaging. */}
            <KidPlanChip plan={kidPlan} />
          </div>
        </div>
      </header>

      {/* Fixed top-right menu button — rendered outside the header so its
          position is anchored to the viewport corner, never to the
          header's vertical center. The close X in the open panel uses
          the same coordinates so the buttons swap in place. */}
      <DashboardMenu xp={xp} streak={streak} />

      {/* Continue-where-you-left-off chip — only when we have a fresh
          history entry (< 7 days). Sits above the mission strip so the
          resume tap is the very first interactive on the screen. */}
      {continueHref && continueLabel && (
        <Link
          href={continueHref}
          className="flex-shrink-0 relative z-10 inline-flex items-center gap-2 self-start bg-white/95 border border-[#7C3AED]/25 shadow-sm rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#3D3548] hover:bg-white hover:-translate-y-0.5 active:scale-95 transition-all"
          aria-label={`Continue ${continueLabel}`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-pulse"
            aria-hidden
          />
          <span className="text-[#7C3AED] normal-case tracking-normal font-bold">
            Pick up where you left off:
          </span>
          <span className="truncate max-w-[8rem] sm:max-w-[12rem] capitalize">
            {continueLabel}
          </span>
          <ArrowRight size={11} className="text-[#7C3AED]" aria-hidden />
        </Link>
      )}

      {/* Mission strip — slim premium cards. Daily challenge always on;
          parent mission slides in beside on sm+, stacks on phones. */}
      <div className={`flex-shrink-0 grid gap-2 sm:gap-3 relative z-10 ${pendingAssignment ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
        <MissionCard
          href={dailyChallenge.href}
          variant="daily"
          eyebrow="Today's Challenge"
          title={dailyChallenge.title}
          xpReward={dailyChallenge.xpReward}
          emoji={dailyChallenge.emoji}
          cta="Go!"
        />

        {pendingAssignment && (
          <MissionCard
            href={missionHref(pendingAssignment.module, String(pendingAssignment._id))}
            variant="mission"
            eyebrow="Parent Mission"
            title={pendingAssignment.title || "New mission!"}
            cta="Start"
          />
        )}
      </div>

      {/* Adventure grid — fills remaining viewport height. Always 3 cols × 3 rows
          so the dashboard fits 100vh on every kid-target device. Hero "My
          Stories" spans 2 cols on row 1. */}
      <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-3 gap-2 sm:gap-3 relative z-10">
        <HeroStoriesCard />

        {MODULES.map((card) => (
          <ModuleTile key={card.href} card={card} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       AVATAR + XP RING                             */
/* ------------------------------------------------------------------ */

function AvatarWithRing({
  avatar,
  xpProgress,
  level,
}: {
  avatar?: string;
  xpProgress: number;
  level: number;
}) {
  const size = 64;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - xpProgress / 100);
  return (
    <div
      className="relative flex-shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Level ${level}, ${xpProgress} of 100 XP`}
    >
      <svg
        className="absolute inset-0 -rotate-90"
        width={size}
        height={size}
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#FFFDD0"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E96479"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-[6px] flex items-center justify-center">
        <AvatarDisplay avatar={avatar} size="md" className="border-0 shadow-none" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         MISSION CARDS                              */
/* ------------------------------------------------------------------ */

function MissionCard({
  href,
  variant,
  eyebrow,
  title,
  xpReward,
  emoji,
  cta,
}: {
  href: string;
  variant: "daily" | "mission";
  eyebrow: string;
  title: string;
  xpReward?: number;
  emoji?: string;
  cta: string;
}) {
  const isDaily = variant === "daily";
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 shadow-md hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all min-w-0 ${
        isDaily
          ? "bg-gradient-to-r from-[#FFD93D] via-[#FFB347] to-[#FF8F56] text-[#3D3548]"
          : "bg-gradient-to-r from-[#E96479] to-[#D9536C] text-white"
      }`}
    >
      {/* Static gloss overlay — replaces the previous JS-driven
          skew+translate shimmer. Lighthouse flagged the moving version
          as a non-composited animation (10 offenders on this page).
          A pure CSS linear-gradient sits on the GPU compositor layer,
          costs zero main-thread work, and reads as the same "premium
          card" texture at rest. */}
      <span
        className="absolute inset-0 opacity-70 pointer-events-none rounded-2xl"
        style={{
          backgroundImage:
            "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.18) 45%, transparent 60%)",
        }}
        aria-hidden
      />
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 relative z-10">
        {isDaily ? (
          <span className="text-2xl sm:text-3xl flex-shrink-0 drop-shadow">
            {emoji}
          </span>
        ) : (
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
        )}
        <div className="min-w-0">
          <p
            className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest truncate ${
              isDaily ? "text-[#3D3548]/70" : "text-white/80"
            }`}
          >
            {eyebrow}
          </p>
          {/* h2 — this assignment card is the top-level content chunk
              beneath the greeting h1, so the semantic level is 2 (not
              3). Skipping levels breaks screen-reader "next heading"
              nav — Lighthouse flags it. */}
          <h2 className="text-xs sm:text-sm font-black truncate leading-tight">
            {title}
            {xpReward !== undefined && (
              <span className="opacity-70 font-bold"> · +{xpReward} XP</span>
            )}
          </h2>
        </div>
      </div>
      <span
        className={`relative z-10 inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap flex-shrink-0 ${
          isDaily ? "bg-white text-[#E96479]" : "bg-white text-[#E96479]"
        }`}
      >
        {cta}
        <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*                       HERO STORIES CARD                            */
/* ------------------------------------------------------------------ */

function HeroStoriesCard() {
  return (
    <Link
      href="/child/stories"
      className="col-span-2 group relative block min-h-0 rounded-2xl lg:rounded-3xl overflow-hidden shadow-xl hover:-translate-y-1 active:scale-[0.98] transition-all border-2 border-white"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #E96479 0%, #FF8F56 45%, #FFD93D 100%)",
      }}
    >
      {/* Glow corner */}
      <div
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/25 blur-2xl pointer-events-none"
        aria-hidden
      />
      {/* Floating decorative sparkles */}
      <span
        className="absolute top-3 right-4 wt-twinkle pointer-events-none"
        aria-hidden
      >
        <Sparkles size={16} className="text-white drop-shadow" />
      </span>
      <span
        className="absolute bottom-3 right-12 wt-twinkle pointer-events-none"
        style={{ animationDelay: "0.8s" }}
        aria-hidden
      >
        <Sparkles size={12} className="text-[#FFFDD0] drop-shadow" />
      </span>
      {/* The oversized decorative ✦ that used to live here was being
          picked up by the browser as the LCP element — a 170px text
          glyph with only two Sparkles above it. Lighthouse literally
          attributed LCP delay to it. Decoration was aria-hidden, so
          dropping it changes nothing for kids or a11y and gives LCP
          back to the card title above. */}

      {/* Faint diagonal stripes for depth */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 18px)",
        }}
        aria-hidden
      />

      <div className="relative z-10 flex flex-col h-full p-3 sm:p-4 lg:p-4 min-h-0">
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="bg-white/25 backdrop-blur rounded-xl w-fit p-1.5">
            <BookOpen className="text-white w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-white/90 bg-white/20 backdrop-blur px-2 py-0.5 rounded-full">
            Featured
          </span>
        </div>

        <h2
          className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-[0.95] mt-1.5 sm:mt-2 tracking-tight"
          style={{ textShadow: "0 2px 4px rgba(0,0,0,0.2)" }}
        >
          My Stories
        </h2>
        <p
          className="text-white/95 font-bold text-[11px] sm:text-xs lg:text-sm mt-0.5 sm:mt-1 max-w-md hidden sm:block leading-snug"
          style={{ textShadow: "0 1px 2px rgba(0,0,0,0.18)" }}
        >
          Magical tales made just for you.
        </p>

        <div className="mt-auto pt-2 flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center text-[#E96479] group-hover:scale-110 group-hover:rotate-12 transition-transform shadow-lg flex-shrink-0">
            <Play fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4 translate-x-0.5" />
          </div>
          <span className="text-white font-black text-xs sm:text-sm uppercase tracking-[0.15em]">
            Start Reading
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*                         MODULE TILES                               */
/* ------------------------------------------------------------------ */

interface ModuleCard {
  href: string;
  gradient: string;
  solid: string;
  title: string;
  desc: string;
  emoji: string;
  Icon: React.ComponentType<{ className?: string }>;
  pattern: "stripes" | "dots" | "none";
  tilt: "1" | "-1";
}

const MODULES: ModuleCard[] = [
  {
    href: "/child/favorites",
    gradient: "linear-gradient(135deg, #D9536C 0%, #FFB347 50%, #FFD93D 100%)",
    // Pill text renders on white — this darker rose ≈ 5.5:1 vs white
    // (was #D9536C at 3.4:1, WCAG AA fail). Card gradient stays vivid.
    solid: "#B91C4A",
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
    // Emerald-700 for pill text on white — 5.66:1 vs the previous
    // #059669 which measured 3.53:1 and failed WCAG AA.
    solid: "#047857",
    title: "Mastery Quiz",
    desc: "Test your knowledge & earn stars!",
    emoji: "🧠",
    Icon: Star,
    pattern: "none",
    tilt: "1",
  },
  {
    href: "/child/books",
    gradient: "linear-gradient(135deg, #EA580C 0%, #FDBA74 100%)",
    // Darker orange for pill text vs white — 5.53:1. #EA580C was
    // 3.06:1 which failed WCAG AA. Card gradient unchanged.
    solid: "#B3450C",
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
];

function ModuleTile({ card }: { card: ModuleCard }) {
  return (
    <Link
      href={card.href}
      // Touch devices never fire :hover — the entire pop-and-rotate
      // effect goes unseen on tablets (our primary target). :active
      // fires on tap-down so kids get a satisfying press feedback on
      // real devices, mirroring the hover polish on desktop.
      className={`group relative rounded-2xl lg:rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-1.5 ${card.tilt === "-1" ? "hover:-rotate-1 active:-rotate-1" : "hover:rotate-1 active:rotate-1"} active:scale-95 transition-all cursor-pointer block min-h-0`}
    >
      {/* Floating sticker emoji — smaller and more controlled than v1.
          Wrapped in a glassy chip with a thin coloured ring so it reads
          as a "badge" rather than a sticker stuck to the corner. */}
      <div
        data-calm-hide
        className="absolute z-20 top-1.5 right-1.5 sm:top-2 sm:right-2 w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-2xl bg-white/85 backdrop-blur shadow-md border-2 border-white flex items-center justify-center text-base sm:text-lg lg:text-xl group-hover:scale-110 group-hover:rotate-12 transition-transform pointer-events-none select-none"
        aria-hidden
      >
        {card.emoji}
      </div>

      <div
        style={{ background: card.gradient }}
        className="relative h-full rounded-2xl lg:rounded-3xl overflow-hidden p-3 sm:p-4 lg:p-5 text-white flex flex-col"
      >
        {card.pattern === "dots" && (
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            aria-hidden
          />
        )}
        {card.pattern === "stripes" && (
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
            }}
            aria-hidden
          />
        )}
        {/* Soft glow corner — gives the tile depth without raising its
            saturation. */}
        <div
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col h-full">
          <div className="bg-white/30 backdrop-blur rounded-xl w-fit p-1.5 sm:p-2 -rotate-6 group-hover:rotate-0 transition-transform">
            <card.Icon className="text-white w-4 h-4 sm:w-5 sm:h-5 lg:w-7 lg:h-7" />
          </div>
          <h2
            className="text-sm sm:text-lg lg:text-2xl font-black leading-tight mt-1.5 sm:mt-2.5 tracking-tight"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.22)" }}
          >
            {card.title}
          </h2>
          <p
            className="text-white/95 font-bold text-[11px] lg:text-sm mt-0.5 sm:mt-1 hidden sm:block leading-snug"
            style={{ textShadow: "0 1px 1px rgba(0,0,0,0.18)" }}
          >
            {card.desc}
          </p>

          <div className="mt-auto pt-1.5 sm:pt-3">
            <span
              style={{ color: card.solid }}
              className="inline-flex items-center gap-1 sm:gap-1.5 bg-white px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full font-black text-[10px] sm:text-xs lg:text-sm uppercase tracking-wider shadow group-hover:scale-105 transition-transform whitespace-nowrap"
            >
              Let&apos;s Go{" "}
              <Play
                fill="currentColor"
                className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5"
              />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

