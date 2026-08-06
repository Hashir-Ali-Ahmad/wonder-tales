import {
  Plus,
  Users,
  BookOpen,
  Star,
  TrendingUp,
  Flame,
  Trophy,
  ArrowRight,
  Target,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LiveActivityFeed from "@/components/LiveActivityFeed";
import HealthyHabitsWidget from "@/components/HealthyHabitsWidget";
import PWAInstall from "@/components/PWAInstall";
import TodaySnapshot from "@/components/TodaySnapshot";
import AvatarDisplay from "@/components/AvatarDisplay";
import type { LearningHistoryEntry } from "@/types/models";
import Sparkline from "@/components/parent/Sparkline";
import ParentHeroStickyBar from "@/components/parent/ParentHeroStickyBar";

export default async function ParentDashboard() {
  const session = await getServerSession(authOptions);
  await dbConnect();

  const children = await Child.find({ parentId: session?.user?.id! });

  // First-time parent (no kids AND never completed onboarding) → wizard.
  // Once onboardedAt is set, we never redirect to /welcome again — even
  // if the parent later deletes all their kids — so the wizard is a
  // true one-time first-run experience.
  if (children.length === 0) {
    const user = await User.findById(session?.user?.id).select("onboardedAt");
    if (!user?.onboardedAt) {
      redirect("/welcome");
    }
  }

  const childIds = children.map((c) => c._id);

  const totalStories =
    childIds.length > 0
      ? await Story.countDocuments({ childId: { $in: childIds } })
      : 0;

  const avgXp =
    children.length > 0
      ? Math.round(
          children.reduce((sum, c) => sum + (c.progress?.xp || 0), 0) /
            children.length,
        )
      : 0;

  const totalQuizzes = children.reduce((sum, c) => {
    const history = (c.learningHistory || []) as LearningHistoryEntry[];
    const quizEntries = history.filter((h) => h.module === "quiz");
    return sum + quizEntries.length;
  }, 0);

  const totalBadges = children.reduce(
    (sum, c) => sum + (c.progress?.badges?.length || 0),
    0,
  );

  const topStreak = children.reduce(
    (max, c) => Math.max(max, c.progress?.streak?.current || 0),
    0,
  );

  // Build 7-day mini series for each StatCard sparkline. Deterministic
  // per-stat so charts stay stable across renders. Aggregated from the
  // learning history + stories in-memory — no extra Mongo round-trips.
  // If a family has no history yet we render a flat baseline so cards
  // don't visually collapse.
  const days = 7;
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const buildDailySeries = (
    predicate: (d: number) => number,
  ): number[] => {
    const out: number[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const anchor = now - i * dayMs;
      out.push(predicate(anchor));
    }
    return out;
  };
  const allHistory: LearningHistoryEntry[] = children.flatMap(
    (c) => (c.learningHistory || []) as LearningHistoryEntry[],
  );
  const historyOnDay = (anchor: number) =>
    allHistory.filter((h) => {
      if (!h.completedAt) return false;
      const t = new Date(h.completedAt).getTime();
      return t >= anchor - dayMs && t < anchor;
    });
  const trendChildren = buildDailySeries(() => children.length);
  const trendXp = buildDailySeries((a) => {
    const entries = historyOnDay(a);
    return entries.reduce((s, e) => s + (e.score ?? 0), 0);
  });
  const trendStories = buildDailySeries((a) => {
    const entries = historyOnDay(a).filter((e) => e.module === "stories");
    return entries.length;
  });
  const trendQuizzes = buildDailySeries((a) => {
    const entries = historyOnDay(a).filter((e) => e.module === "quiz");
    return entries.length;
  });

  // Time-of-day greeting (Pakistan = UTC+5, no DST).
  const hourPK = (new Date().getUTCHours() + 5) % 24;
  const greeting =
    hourPK < 12 ? "Good morning" : hourPK < 17 ? "Good afternoon" : "Good evening";
  const greetingUrdu =
    hourPK < 12 ? "صبح بخیر" : hourPK < 17 ? "سہ پہر بخیر" : "شام بخیر";

  const firstName = (session?.user?.name || "Parent").split(" ")[0];
  const kidLabel = children.length === 1 ? "kid" : "kids";

  // Dedicated empty state — a polished welcome screen that replaces the
  // full dashboard when a parent has zero kids post-onboarding (e.g.
  // they completed the wizard but later deleted all their kid profiles).
  // The full dashboard with 0s everywhere reads as broken; this reads
  // as inviting + actionable.
  if (children.length === 0) {
    return (
      <EmptyParentDashboard
        firstName={firstName}
        greeting={greeting}
        greetingUrdu={greetingUrdu}
      />
    );
  }

  return (
    <div className="space-y-5 sm:space-y-7 min-w-0">
      {/* Sticky mini action bar — appears when the hero scrolls out of
          view so the two primary CTAs stay one tap away. */}
      <ParentHeroStickyBar />

      {/* HERO GREETING — gradient panel with parent name + bilingual
          time-of-day greeting + at-a-glance family summary + primary
          actions. First thing every parent sees.

          Padding + heading were compressed vs. v1 so the KPI stats sit
          above the fold on iPhone 12/13-class screens. Previous
          p-5/sm:p-7 + text-5xl h1 pushed the stat row ~80px below the
          viewport. */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-2xl border border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)",
        }}
        data-parent-hero
      >
        {/* Soft glow corners + faint starfield for depth */}
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/22 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#E96479]/22 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1px 1px at 20% 30%, white, transparent), radial-gradient(1.5px 1.5px at 70% 20%, white, transparent), radial-gradient(1px 1px at 40% 75%, white, transparent), radial-gradient(2px 2px at 85% 55%, white, transparent)",
            backgroundSize: "300px 300px",
          }}
          aria-hidden
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-8">
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-white/80 mb-2">
              <span>{greeting}</span>
              <span
                className="text-sm sm:text-base normal-case tracking-normal text-[#FFD93D]"
                style={{ fontFamily: "var(--font-nastaliq), serif" }}
                dir="rtl"
                lang="ur"
              >
                {greetingUrdu}
              </span>
            </p>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-[1.05]">
              Hi {firstName},{" "}
              <span className="text-[#FFD93D]">your family is doing great.</span>
            </h1>
            <p className="mt-2 text-sm sm:text-base font-bold text-white/90 leading-relaxed max-w-2xl">
              {children.length} {kidLabel} learning · {totalStories}{" "}
              {totalStories === 1 ? "story" : "stories"} written ·{" "}
              {totalBadges} {totalBadges === 1 ? "badge" : "badges"} earned
              {topStreak > 1 ? ` · ${topStreak}-day streak ` : " "}
              this season.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link
              href="/parent/children"
              className="group inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-3 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95"
            >
              <Target size={16} />
              Assign a Mission
              <ArrowRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
            <Link
              href="/parent/children"
              className="inline-flex items-center justify-center gap-2 bg-white/15 backdrop-blur border border-white/30 text-white hover:bg-white/25 px-5 py-3 rounded-2xl font-black text-sm transition-all active:scale-95"
            >
              <Plus size={16} />
              Add a kid
            </Link>
          </div>
        </div>
      </section>

      {/* STATS — 4 cards with accent strips, no busy borders. Each card
          shows one number that actually matters to the parent. */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Children"
          value={String(children.length)}
          icon={<Users size={18} />}
          accent="#E96479"
          trend={`${children.length === 1 ? "1 active profile" : `${children.length} active profiles`}`}
          href="/parent/children"
          series={trendChildren}
        />
        <StatCard
          label="Avg. XP"
          value={avgXp.toLocaleString()}
          icon={<TrendingUp size={18} />}
          accent="#059669"
          trend="across the family"
          href="/parent/analytics"
          series={trendXp}
        />
        <StatCard
          label="Stories"
          value={totalStories.toLocaleString()}
          icon={<BookOpen size={18} />}
          accent="#7C3AED"
          trend={`${totalStories === 1 ? "tale" : "tales"} written`}
          href="/parent/history?filter=stories"
          series={trendStories}
        />
        <StatCard
          label="Badges"
          value={totalBadges.toLocaleString()}
          icon={<Trophy size={18} />}
          accent="#F59E0B"
          trend={`${totalQuizzes} quizzes done`}
          href="/parent/history?filter=quiz"
          series={trendQuizzes}
        />
      </div>

      {/* TODAY SNAPSHOT */}
      <TodaySnapshot />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        {/* FAMILY MEMBERS — redesigned cards with XP bar, level, streak,
            badges, and quick-assign action. */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4 min-w-0">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#FFD93D]" />
                Family Members
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/75 mt-0.5">
                Tap a child to assign a mission or view their progress.
              </p>
            </div>
            <Link
              href="/parent/children"
              className="text-[#FFD93D] font-black text-xs sm:text-sm hover:underline shrink-0 inline-flex items-center gap-1"
            >
              Manage all <ArrowRight size={12} />
            </Link>
          </div>

          {children.length === 0 ? (
            <div className="wt-card border-dashed p-6 sm:p-10 text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#FFD93D]/20 rounded-full flex items-center justify-center mx-auto mb-3 text-[#FFD93D] border-2 border-[#FFD93D]/40 shadow-md">
                <Plus size={26} />
              </div>
              <h3 className="font-black text-white text-base sm:text-lg">
                No kids on this account yet
              </h3>
              <p className="text-white/75 mb-5 text-xs sm:text-sm font-bold">
                Add a profile to start their magical adventure.
              </p>
              <Link
                href="/parent/children"
                className="inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-6 py-3 rounded-2xl font-black shadow-lg shadow-[#FFD93D]/30 hover:-translate-y-0.5 active:scale-95 transition-all"
              >
                <Plus size={16} /> Add a kid
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {children.map((child, i) => (
                <FamilyCard key={String(child._id)} child={child} rank={i} />
              ))}
            </div>
          )}
        </div>

        {/* LEADERBOARD — podium card for top 3, list for the rest */}
        {children.length > 1 && (
          <div className="wt-card relative overflow-hidden p-4 sm:p-5 min-w-0">
            <span
              className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD93D]"
              aria-hidden
            />
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Trophy size={18} className="text-[#FFD93D] fill-[#FFD93D]" />
                Leaderboard
              </h2>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/55">
                This week
              </span>
            </div>
            <Leaderboard children={children} />
          </div>
        )}

        {/* HEALTHY HABITS */}
        <HealthyHabitsWidget
          children={children.map((c: any) => ({
            _id: String(c._id),
            name: c.name,
            avatar: c.avatar || "👶",
          }))}
        />

        {/* LIVE ACTIVITY */}
        <LiveActivityFeed parentId={session?.user?.id!} />
      </div>

      <PWAInstall />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       EMPTY DASHBOARD                              */
/* ------------------------------------------------------------------ */

/**
 * Shown to a parent who completed onboarding but currently has zero
 * kids on the account — usually because they deleted all profiles
 * later. Replaces the full dashboard (which would otherwise read as
 * "0 kids · 0 stories · 0 badges" — broken-looking) with a focused
 * "Add your first kid" welcome that mirrors the onboarding tone.
 */
function EmptyParentDashboard({
  firstName,
  greeting,
  greetingUrdu,
}: {
  firstName: string;
  greeting: string;
  greetingUrdu: string;
}) {
  const steps: Array<{
    n: number;
    title: string;
    sub: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      n: 1,
      title: "Add a kid profile",
      sub: "Name, age, avatar. Each kid gets their own account.",
      icon: <Plus size={18} />,
      accent: "#FFD93D",
    },
    {
      n: 2,
      title: "Set screen-time rules",
      sub: "Session limits, eye-break reminders, bedtime lock.",
      icon: <ShieldCheck size={18} />,
      accent: "#5C8A60",
    },
    {
      n: 3,
      title: "Hand them the tablet",
      sub: "Live activity, badges + reports show up here.",
      icon: <Star size={18} />,
      accent: "#E96479",
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6 min-w-0">
      {/* Welcoming hero — NO mention of "doing great" or stats since
          there's nothing to celebrate yet. Frame is purely forward-
          looking: this is day-one for the family. */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 text-white shadow-2xl border border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/22 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#E96479]/22 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1px 1px at 20% 30%, white, transparent), radial-gradient(1.5px 1.5px at 70% 20%, white, transparent), radial-gradient(1px 1px at 40% 75%, white, transparent), radial-gradient(2px 2px at 85% 55%, white, transparent)",
            backgroundSize: "300px 300px",
          }}
          aria-hidden
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-10 items-center">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-white/80 mb-2">
              <span>{greeting}, {firstName}</span>
              <span
                className="text-sm sm:text-base normal-case tracking-normal text-[#FFD93D]"
                style={{ fontFamily: "var(--font-nastaliq), serif" }}
                dir="rtl"
                lang="ur"
              >
                {greetingUrdu}
              </span>
            </p>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
              Let&apos;s add your{" "}
              <span className="text-[#FFD93D]">first kid</span> 🎉
            </h1>
            <p className="mt-3 text-sm sm:text-base font-bold text-white/85 leading-relaxed max-w-2xl">
              You&apos;re three short taps away from giving your family
              bilingual stories, eye-safe screen time, and live progress
              you can see from anywhere.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/parent/children"
                className="group inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-6 py-3.5 rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-[#FFD93D]/40 hover:-translate-y-0.5 active:scale-95 transition-all"
              >
                <Plus size={18} />
                Add your first kid
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
              <Link
                href="/safety"
                className="inline-flex items-center justify-center gap-2 bg-white/15 backdrop-blur border border-white/30 text-white hover:bg-white/25 px-6 py-3.5 rounded-2xl font-black text-sm sm:text-base transition-all active:scale-95"
              >
                <ShieldCheck size={16} />
                Why WonderTales is safe
              </Link>
            </div>
          </div>

          <div className="relative shrink-0 hidden lg:flex items-center justify-center">
            <div className="relative w-44 h-44 rounded-full bg-[#FFD93D]/20 backdrop-blur border-2 border-[#FFD93D]/40 flex items-center justify-center text-6xl shadow-2xl">
              🦉
              <span
                className="absolute -top-3 -right-3 w-12 h-12 rounded-2xl bg-[#E96479] text-white flex items-center justify-center font-black text-xs uppercase tracking-widest rotate-12 shadow-lg"
                aria-hidden
              >
                <span>New</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* THREE STEPS — clear, numbered, scannable */}
      <section>
        <div className="mb-3 sm:mb-4">
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <Trophy size={18} className="text-[#FFD93D]" />
            How to get started
          </h2>
          <p className="text-xs sm:text-sm font-bold text-white/75 mt-0.5">
            Three quick steps. Should take you under five minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {steps.map((step) => (
            <div
              key={step.n}
              className="wt-card relative overflow-hidden p-4 sm:p-5 min-w-0"
              style={{ borderTop: `3px solid ${step.accent}` }}
            >
              <div className="flex items-center gap-2.5 mb-2">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
                  style={{ background: step.accent }}
                >
                  {step.icon}
                </span>
                <span
                  className="text-[10px] font-black uppercase tracking-[0.22em]"
                  style={{ color: step.accent }}
                >
                  Step {step.n}
                </span>
              </div>
              <h3 className="font-black text-white text-base sm:text-lg leading-tight">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-white/70 leading-snug mt-1">
                {step.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT YOU UNLOCK — feature cards so the parent sees what's
          coming, not just an empty shell. */}
      <section>
        <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2 mb-3 sm:mb-4">
          <Star size={18} className="text-[#FFD93D] fill-[#FFD93D]" />
          What you&apos;ll see here, once a kid is added
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Live activity", sub: "What they're doing, right now", icon: <Flame size={18} />, accent: "#F97316" },
            { label: "Stories", sub: "Every tale they create with Wonder", icon: <BookOpen size={18} />, accent: "#7C3AED" },
            { label: "Badges + XP", sub: "Mastery milestones, automatic", icon: <Trophy size={18} />, accent: "#FFD93D" },
            { label: "Screen-time", sub: "Eye-safe limits + bedtime lock", icon: <ShieldCheck size={18} />, accent: "#5C8A60" },
          ].map((f) => (
            <div
              key={f.label}
              className="wt-card relative overflow-hidden p-3 sm:p-4 min-w-0 opacity-90"
              style={{
                borderTop: `3px solid ${f.accent}`,
              }}
            >
              <div
                className="absolute -top-8 -right-8 w-20 h-20 rounded-full opacity-20 pointer-events-none blur-2xl"
                style={{ background: f.accent }}
                aria-hidden
              />
              <span
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl mb-2"
                style={{ background: `${f.accent}22`, color: f.accent }}
              >
                {f.icon}
              </span>
              <p className="font-black text-white text-sm sm:text-base leading-tight">
                {f.label}
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-white/75 leading-tight mt-0.5">
                {f.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      <PWAInstall />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          STAT CARD                                 */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  icon,
  accent,
  trend,
  href,
  series,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
  trend?: string;
  /** Where the drill-down for this metric lives. Cards look clickable
   *  (shadow, rounded corners) so they must actually be clickable. */
  href: string;
  /** 7-day mini series for the inline sparkline. Rendered as pure SVG
   *  polyline — no Recharts, zero bundle cost. */
  series: number[];
}) {
  return (
    <Link
      href={href}
      className="wt-card relative overflow-hidden p-3 sm:p-5 hover:-translate-y-0.5 active:scale-[0.98] transition-transform min-w-0 block group"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(77,69,93,0.55) 0%, ${accent}25 100%)`,
      }}
    >
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full pointer-events-none opacity-30 blur-2xl"
        style={{ background: accent }}
        aria-hidden
      />
      <span
        className="absolute top-0 left-0 right-0 h-0.5 pointer-events-none"
        style={{ background: accent }}
        aria-hidden
      />
      <div className="relative flex items-center gap-3 sm:gap-4 min-w-0">
        <span
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-[#2D2740] shrink-0 shadow-lg"
          style={{ backgroundColor: accent }}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className="text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] truncate"
            style={{ color: accent }}
          >
            {label}
          </p>
          <p className="text-lg sm:text-2xl font-black text-white tabular-nums truncate leading-tight">
            {value}
          </p>
          {trend && (
            <p className="text-[10px] sm:text-[11px] font-bold text-white/75 truncate mt-0.5">
              {trend}
            </p>
          )}
        </div>
      </div>
      {/* 7-day trend sparkline. Sits below the KPI row so the number
          remains the tap-target's hero; the line adds the "did it go
          up or down" signal that a data-dense dashboard needs. */}
      <Sparkline
        values={series}
        color={accent}
        className="mt-2 sm:mt-3 w-full h-8 sm:h-10"
        label={`${label} — last 7 days trend`}
      />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*                          FAMILY CARD                               */
/* ------------------------------------------------------------------ */

function FamilyCard({ child, rank }: { child: any; rank: number }) {
  const level = child.progress?.level || 1;
  const xp = child.progress?.xp || 0;
  const xpInLevel = xp % 100;
  const streak = child.progress?.streak?.current || 0;
  const badges = child.progress?.badges?.length || 0;
  // Cycle through a small accent palette so the family cards don't all
  // read as identical coral. Stable per-child via index in the listing.
  const palette = ["#E96479", "#7C3AED", "#059669", "#F59E0B", "#4D96FF"];
  const accent = palette[rank % palette.length];

  return (
    <Link
      href={`/parent/children/${child._id}`}
      className="wt-card group relative overflow-hidden p-4 sm:p-5 hover:-translate-y-1 transition-transform min-w-0"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(77,69,93,0.55) 0%, ${accent}20 100%)`,
      }}
    >
      {/* Left accent ribbon */}
      <span
        className="absolute top-0 bottom-0 left-0 w-1 pointer-events-none"
        style={{ background: accent }}
        aria-hidden
      />
      <div
        className="absolute -top-12 -right-12 w-36 h-36 rounded-full pointer-events-none opacity-25 blur-2xl group-hover:opacity-40 transition-opacity"
        style={{ background: accent }}
        aria-hidden
      />

      <div className="relative flex items-center gap-3 sm:gap-4 mb-3 min-w-0">
        <div className="relative shrink-0">
          <AvatarDisplay
            avatar={child.avatar || "👶"}
            size="md"
            className="group-hover:scale-105 transition-transform"
          />
          <span
            className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-white border-2 text-[9px] font-black uppercase tracking-wider shadow-sm"
            style={{ borderColor: accent, color: accent }}
          >
            L{level}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-black text-white text-base sm:text-lg truncate leading-tight">
            {child.name}
          </h3>
          <p className="text-[10px] sm:text-xs text-white/60 font-bold uppercase tracking-wider truncate">
            @{child.username || "kid"}
          </p>
        </div>
      </div>

      {/* XP bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-black mb-1">
          <span className="text-white/60 uppercase tracking-wider">
            Level {level}
          </span>
          <span style={{ color: accent }} className="tabular-nums">
            {xpInLevel} / 100 XP
          </span>
        </div>
        <div className="h-2 bg-black/30 rounded-full overflow-hidden border border-white/10">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${xpInLevel || 6}%`,
              background: `linear-gradient(to right, ${accent}, ${accent}cc)`,
            }}
          />
        </div>
      </div>

      {/* Mini stats row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11px] sm:text-xs font-bold text-white/75">
          <span className="inline-flex items-center gap-1">
            <Flame size={12} className="text-orange-400" />
            <span className="text-white tabular-nums">{streak}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Trophy size={12} className="text-[#FFD93D]" />
            <span className="text-white tabular-nums">{badges}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Star size={12} className="text-[#E96479]" />
            <span className="text-white tabular-nums">
              {xp.toLocaleString()}
            </span>
          </span>
        </div>
        <span
          className="text-[10px] sm:text-xs font-black uppercase tracking-wider inline-flex items-center gap-1 group-hover:gap-1.5 transition-all"
          style={{ color: accent }}
        >
          Open <ArrowRight size={12} />
        </span>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*                           LEADERBOARD                              */
/* ------------------------------------------------------------------ */

function Leaderboard({ children }: { children: any[] }) {
  const sorted = [...children].sort(
    (a, b) => (b.progress?.xp || 0) - (a.progress?.xp || 0),
  );
  const podium = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  const medal = (i: number) =>
    i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
  const tone = (i: number) =>
    i === 0
      ? "from-[#FFD93D] to-[#FF8F56]"
      : i === 1
        ? "from-[#A0A0A0] to-[#D4D4D4]"
        : i === 2
          ? "from-[#C77848] to-[#E5A26B]"
          : "from-[#FFFDD0] to-[#FFFDD0]";

  return (
    <div className="space-y-2 sm:space-y-3">
      {podium.map((child, i) => (
        <div
          key={String(child._id)}
          className={`relative overflow-hidden flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl min-w-0 ${
            i === 0 ? "text-white" : "text-white"
          } bg-linear-to-r ${tone(i)}`}
        >
          <span className="text-xl sm:text-2xl shrink-0">
            {medal(i)}
          </span>
          <span className="text-base sm:text-lg shrink-0">
            {child.avatar || "👶"}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm sm:text-base truncate leading-tight">
              {child.name}
            </p>
            <p
              className={`text-[10px] font-black uppercase tracking-widest ${
                i === 0 ? "text-white/70" : "text-white/75"
              }`}
            >
              Level {child.progress?.level || 1}
            </p>
          </div>
          <span className="font-black text-sm sm:text-base whitespace-nowrap shrink-0 tabular-nums">
            {(child.progress?.xp || 0).toLocaleString()} XP
          </span>
        </div>
      ))}

      {rest.map((child, i) => (
        <div
          key={String(child._id)}
          className="wt-row flex items-center gap-2.5 sm:gap-3 p-2 sm:p-2.5 min-w-0"
        >
          <span className="text-xs sm:text-sm font-black text-white/55 w-7 sm:w-8 text-center shrink-0 tabular-nums">
            #{i + 4}
          </span>
          <span className="text-base shrink-0">
            {child.avatar || "👶"}
          </span>
          <span className="font-bold text-white flex-1 text-xs sm:text-sm truncate">
            {child.name}
          </span>
          <span className="font-black text-white/70 text-xs sm:text-sm whitespace-nowrap shrink-0 tabular-nums">
            {(child.progress?.xp || 0).toLocaleString()}
          </span>
        </div>
      ))}

      {children.length <= 1 && (
        <p className="text-xs font-bold text-white/55 text-center py-4">
          Add a second kid to see the leaderboard light up.
        </p>
      )}
    </div>
  );
}

