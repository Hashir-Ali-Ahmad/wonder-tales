import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Trophy,
  Flame,
  Star,
  Shield,
  BookOpen,
  Wand2,
  Lock,
  Printer,
} from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { BADGES, type BadgeDefinition } from "@/lib/badges";
import { WonderOwl } from "@/components/Mascot";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import { TOTAL_STICKERS, filterStickerGlyphs } from "@/lib/stickers";

const CATEGORY_META: Record<
  BadgeDefinition["category"],
  { title: string; urdu: string; accent: string; icon: React.ReactNode }
> = {
  milestone: {
    title: "Milestones",
    urdu: "بڑے کارنامے",
    accent: "#FFD93D",
    icon: <Trophy size={18} />,
  },
  stories: {
    title: "Stories",
    urdu: "کہانیاں",
    accent: "#E96479",
    icon: <BookOpen size={18} />,
  },
  learning: {
    title: "Learning",
    urdu: "سیکھنا",
    accent: "#7C3AED",
    icon: <Wand2 size={18} />,
  },
  quiz: {
    title: "Quiz Champions",
    urdu: "کوئز کے بادشاہ",
    accent: "#059669",
    icon: <Star size={18} />,
  },
};

const CATEGORY_ORDER: BadgeDefinition["category"][] = [
  "milestone",
  "stories",
  "learning",
  "quiz",
];

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id);
  if (!child) redirect("/auth/signin");

  const earned: string[] = child.progress?.badges || [];
  const earnedSet = new Set(earned);
  const pct = Math.round((earned.length / BADGES.length) * 100);

  const streak = child.progress?.streak?.current || 0;
  const longestStreak = child.progress?.streak?.longest || 0;
  const shields = child.progress?.streak?.shields || 0;

  const stickersEarned = filterStickerGlyphs(
    child.progress?.masteredLetters || [],
  ).length;
  const stickerPct = Math.min(
    100,
    Math.round((stickersEarned / TOTAL_STICKERS) * 100),
  );

  // Group badges by category, preserving the order in BADGES so
  // related entries stay clustered visually.
  const grouped: Record<BadgeDefinition["category"], BadgeDefinition[]> = {
    milestone: [],
    stories: [],
    learning: [],
    quiz: [],
  };
  for (const b of BADGES) grouped[b.category].push(b);

  // "Next up" — the first locked badge from each category, surfaced
  // at the top so the kid sees a clear "almost yours" hook.
  const nextUp: BadgeDefinition[] = CATEGORY_ORDER
    .map((cat) => grouped[cat].find((b) => !earnedSet.has(b.id)))
    .filter((b): b is BadgeDefinition => Boolean(b))
    .slice(0, 3);

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="achievements" density="medium" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <TrophyHallHero
          earnedCount={earned.length}
          totalBadges={BADGES.length}
          pct={pct}
          streak={streak}
          longestStreak={longestStreak}
          shields={shields}
        />
        <NextUpStrip badges={nextUp} earnedSet={earnedSet} />
        <StickerBookPromo
          earned={stickersEarned}
          total={TOTAL_STICKERS}
          pct={stickerPct}
        />
        {CATEGORY_ORDER.map((cat) => (
          <CategorySection
            key={cat}
            category={cat}
            badges={grouped[cat]}
            earnedSet={earnedSet}
          />
        ))}
        {earned.length === 0 && (
          <div className="mt-10 max-w-md mx-auto text-center">
            <p className="text-base sm:text-lg font-bold text-[#707070]">
              Start learning, take a quiz, or create a story to earn your first
              badge!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          BACK BAR                                  */
/* ------------------------------------------------------------------ */

function BackBar() {
  return (
    <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
      <Link
        href="/child/dashboard"
        aria-label="Back to dashboard"
        className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur border border-[#E5E5E5] px-3 py-2 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 text-[#3D3548] font-black text-xs sm:text-sm"
      >
        <ArrowLeft size={14} /> Home
      </Link>
      <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 shadow-sm">
        <Trophy size={12} className="text-[#FFD93D] fill-[#FFD93D]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Trophy Hall
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       TROPHY HALL HERO                             */
/* ------------------------------------------------------------------ */

function TrophyHallHero({
  earnedCount,
  totalBadges,
  pct,
  streak,
  longestStreak,
  shields,
}: {
  earnedCount: number;
  totalBadges: number;
  pct: number;
  streak: number;
  longestStreak: number;
  shields: number;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFD93D 0%, #FF9F66 40%, #E96479 75%, #7C3AED 100%)",
      }}
    >
      {/* Decorative depth */}
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/35 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0"
              aria-hidden
            >
              <WonderOwl size={36} mood="proud" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} /> {pct}% complete
            </p>
          </div>
          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            My Achievements
          </h1>
          <p
            className="mt-2 text-xl sm:text-3xl text-[#FFFDD0]/95"
            style={{
              fontFamily: "var(--font-nastaliq), serif",
              lineHeight: 1.8,
              paddingTop: "0.15em",
            }}
            dir="rtl"
            lang="ur"
          >
            میرے کارنامے
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            {earnedCount === 0
              ? "Your trophy hall is waiting. Earn your first badge by learning, quizzing, or writing a story."
              : `${earnedCount} of ${totalBadges} badges shining bright. Keep going — every adventure earns another.`}
          </p>

          {/* Progress meter inside the hero */}
          <div className="mt-5 sm:mt-6">
            <div
              className="relative h-3 sm:h-4 rounded-full overflow-hidden border border-white/60 bg-white/20 backdrop-blur"
              role="progressbar"
              aria-valuenow={earnedCount}
              aria-valuemax={totalBadges}
              aria-label={`${earnedCount} of ${totalBadges} badges earned`}
            >
              <div
                className="h-full transition-all duration-700"
                style={{
                  width: `${Math.max(pct, 3)}%`,
                  background:
                    "linear-gradient(90deg, #FFFDD0 0%, #FFD93D 100%)",
                  boxShadow: "0 0 12px rgba(255, 217, 61, 0.7)",
                }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/90">
              <span>
                {earnedCount} / {totalBadges} Earned
              </span>
              <span>{pct}%</span>
            </div>
          </div>
        </div>

        <StreakRing
          streak={streak}
          longestStreak={longestStreak}
          shields={shields}
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          STREAK RING                               */
/* ------------------------------------------------------------------ */

function StreakRing({
  streak,
  longestStreak,
  shields,
}: {
  streak: number;
  longestStreak: number;
  shields: number;
}) {
  const size = 168;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  // Visual cap at 30 days so a kid with a long streak still sees the
  // ring move per day in their current bracket.
  const cap = Math.max(streak, 7);
  const offset = c * (1 - Math.min(streak, cap) / cap);

  return (
    <div className="relative flex flex-col items-center self-center flex-shrink-0">
      <div
        className="absolute inset-0 -m-8 rounded-full wt-aurora opacity-50"
        aria-hidden
      />
      <div
        className="relative bg-white/15 backdrop-blur border border-white/30 rounded-[32px] p-4 sm:p-5 shadow-xl"
        style={{ width: size + 32 }}
      >
        <div className="relative" style={{ width: size, height: size }}>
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
              stroke="rgba(255,255,255,0.25)"
              strokeWidth={stroke}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="url(#wt-streak-grad)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 800ms ease" }}
            />
            <defs>
              <linearGradient
                id="wt-streak-grad"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#FFD93D" />
                <stop offset="60%" stopColor="#FF9F66" />
                <stop offset="100%" stopColor="#E96479" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <Flame
              size={28}
              className="text-[#FFD93D] drop-shadow"
              fill="#FFD93D"
              aria-hidden
            />
            <p className="mt-1 text-4xl sm:text-5xl font-black text-white tabular-nums leading-none">
              {streak}
            </p>
            <p className="mt-1 text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/85">
              Day Streak
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] sm:text-[11px] font-black uppercase tracking-[0.15em] text-white/85">
          <span className="inline-flex items-center gap-1">
            <Trophy size={11} /> Best {longestStreak}
          </span>
          <span className="inline-flex items-center gap-1">
            <Shield size={11} /> Shields {shields}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          NEXT UP STRIP                             */
/* ------------------------------------------------------------------ */

function NextUpStrip({
  badges,
  earnedSet,
}: {
  badges: BadgeDefinition[];
  earnedSet: Set<string>;
}) {
  if (badges.length === 0) return null;
  return (
    <section className="mt-6 sm:mt-8">
      <header className="flex items-center justify-between mb-3">
        <h2 className="text-base sm:text-lg font-black text-[#3D3548] flex items-center gap-2">
          <Sparkles size={16} className="text-[#E96479]" />
          Next up
        </h2>
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#707070]">
          So close!
        </span>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {badges.map((b) => {
          const meta = CATEGORY_META[b.category];
          return (
            <div
              key={b.id}
              className="relative overflow-hidden bg-white rounded-2xl border border-[#E5E5E5] p-3 sm:p-4 flex items-center gap-3 shadow-sm min-w-0"
            >
              <span
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl shrink-0 grayscale opacity-90"
                style={{ background: `${meta.accent}15` }}
                aria-hidden
              >
                {b.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className="text-[10px] font-black uppercase tracking-[0.18em] truncate"
                  style={{ color: meta.accent }}
                >
                  {meta.title}
                </p>
                <h3 className="text-sm font-black text-[#3D3548] leading-tight truncate">
                  {b.name}
                </h3>
                <p className="text-[11px] font-bold text-[#707070] mt-0.5 line-clamp-2 leading-snug">
                  {b.description}
                </p>
              </div>
              <span
                className="w-8 h-8 rounded-full bg-[#FFFDD0] border-2 flex items-center justify-center shrink-0 shadow-sm"
                style={{ borderColor: meta.accent, color: meta.accent }}
                aria-hidden
              >
                <Lock size={14} />
              </span>
            </div>
          );
        })}
      </div>
      <p className="sr-only">
        These are the badges you&apos;re closest to earning, one from each
        category.
      </p>
      <p className="text-[10px] sm:text-[11px] font-bold text-[#707070] mt-2 ml-1">
        One from every category — keep going to unlock them.
      </p>
      <span aria-hidden className="hidden">{[...earnedSet][0]}</span>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                       STICKER BOOK PROMO                           */
/* ------------------------------------------------------------------ */

function StickerBookPromo({
  earned,
  total,
  pct,
}: {
  earned: number;
  total: number;
  pct: number;
}) {
  return (
    <Link
      href="/child/achievements/stickers"
      className="group block mt-6 sm:mt-8 relative overflow-hidden rounded-3xl p-4 sm:p-6 text-white shadow-xl active:scale-[0.99] transition-transform"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
        boxShadow:
          "0 18px 36px -14px rgba(217, 83, 108, 0.45), inset 0 1px 0 rgba(255,255,255,0.55)",
      }}
    >
      <span
        className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div className="relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
        <div className="flex items-center gap-3 sm:gap-5 min-w-0 flex-1">
          <div
            className="w-14 h-14 sm:w-20 sm:h-20 bg-white rounded-2xl flex items-center justify-center text-3xl sm:text-5xl shadow-md shrink-0"
            data-calm-hide
            aria-hidden
          >
            🎟️
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-widest text-white/95 mb-0.5 flex items-center gap-1">
              <Sparkles size={10} /> Sticker Book
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-white leading-tight drop-shadow-sm tabular-nums whitespace-nowrap">
              {earned} / {total} stickers
            </h2>
            <p className="text-[11px] sm:text-sm font-bold text-white/90 mt-0.5">
              {pct}% complete
              <span className="hidden sm:inline">
                {" "}
                · trace letters and numbers to fill it
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3 sm:shrink-0">
          <div
            aria-hidden
            className="sm:hidden flex-1 h-2 rounded-full bg-white/30 overflow-hidden"
          >
            <div
              className="h-full bg-white transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white/95 text-[#D9536C] px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm shadow-md group-hover:gap-2.5 transition-all whitespace-nowrap shrink-0">
            View <ArrowRight size={14} />
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*                         CATEGORY SECTION                           */
/* ------------------------------------------------------------------ */

function CategorySection({
  category,
  badges,
  earnedSet,
}: {
  category: BadgeDefinition["category"];
  badges: BadgeDefinition[];
  earnedSet: Set<string>;
}) {
  const meta = CATEGORY_META[category];
  const earnedCount = badges.filter((b) => earnedSet.has(b.id)).length;
  return (
    <section className="mt-10 sm:mt-12 scroll-mt-24">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4 sm:mb-5">
        <div className="min-w-0 flex-1 flex items-center gap-3">
          <span
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
            style={{ backgroundColor: meta.accent }}
            aria-hidden
          >
            {meta.icon}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
              {meta.title}
            </h2>
            <p
              className="text-base sm:text-lg mt-1"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                color: meta.accent,
                lineHeight: 1.9,
                paddingTop: "0.2em",
              }}
              dir="rtl"
              lang="ur"
            >
              {meta.urdu}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-end">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest"
            style={{ backgroundColor: `${meta.accent}15`, color: meta.accent }}
          >
            <Trophy size={11} className="shrink-0" />
            {earnedCount} / {badges.length}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-5">
        {badges.map((badge) => (
          <BadgeTile
            key={badge.id}
            badge={badge}
            earned={earnedSet.has(badge.id)}
            accent={meta.accent}
          />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          BADGE TILE                                */
/* ------------------------------------------------------------------ */

function BadgeTile({
  badge,
  earned,
  accent,
}: {
  badge: BadgeDefinition;
  earned: boolean;
  accent: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-3 sm:p-5 text-center min-w-0 transition-all ${
        earned
          ? "bg-white shadow-[0_18px_44px_-16px_rgba(217,83,108,0.32),0_4px_12px_-4px_rgba(0,0,0,0.06)] hover:-translate-y-1"
          : "bg-[#FAFAFA] opacity-75"
      }`}
      style={
        earned
          ? {
              borderTop: `4px solid ${accent}`,
              borderLeft: `1px solid rgba(255,255,255,0.65)`,
              borderRight: `1px solid rgba(255,255,255,0.65)`,
              borderBottom: `1px solid rgba(255,255,255,0.65)`,
            }
          : { border: "1px dashed rgba(160,160,160,0.4)" }
      }
    >
      {earned ? (
        <span
          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center gap-1 text-white px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider shadow-sm"
          style={{ backgroundColor: accent }}
          data-calm-hide
        >
          <Sparkles size={9} /> Earned
        </span>
      ) : (
        <span
          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center gap-1 bg-[#3D3548]/10 text-[#707070] px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider"
          aria-hidden
        >
          <Lock size={9} /> Locked
        </span>
      )}

      <div className="relative mb-2 sm:mb-3 mt-2 sm:mt-3">
        <div
          className={`text-4xl sm:text-5xl lg:text-6xl drop-shadow-md ${
            earned ? "animate-bounce" : "grayscale opacity-70"
          }`}
          data-calm-hide={earned}
        >
          {badge.emoji}
        </div>
      </div>
      <h3
        className={`font-black text-xs sm:text-sm md:text-base leading-tight ${
          earned ? "text-[#3D3548]" : "text-[#707070]"
        }`}
      >
        {badge.name}
      </h3>
      <p className="text-[10px] sm:text-xs text-[#707070] mt-1 line-clamp-2 leading-snug">
        {badge.description}
      </p>

      {earned && (
        <Link
          href={`/child/certificate/${badge.id}`}
          aria-label={`Print certificate for ${badge.name}`}
          className="mt-2.5 sm:mt-3 inline-flex items-center justify-center gap-1.5 w-full px-2.5 py-1.5 rounded-xl bg-gradient-to-br from-[#FFD93D] to-[#F5B800] text-[#3D3548] font-black text-[10px] sm:text-xs shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          <Printer size={12} aria-hidden /> Print Certificate
        </Link>
      )}
    </div>
  );
}
