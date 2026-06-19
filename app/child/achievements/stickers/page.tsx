import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Heart } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import StickerAlbumClient from "@/components/StickerAlbumClient";
import {
  TOTAL_STICKERS,
  STICKER_GROUPS,
  filterStickerGlyphs,
} from "@/lib/stickers";
import { WonderOwl } from "@/components/Mascot";

/**
 * Sticker book — scrapbook spread. The page is a server shell that
 * renders the trophy-hall hero + per-group progress strip, and hands
 * the interactive grids to <StickerAlbumClient>.
 *
 * `progress.masteredLetters` is stored in chronological order via
 * MongoDB's $addToSet so the client slices the tail for "Recently
 * earned".
 */
export default async function StickerBookPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id)
    .select("progress.masteredLetters")
    .lean<{ progress?: { masteredLetters?: string[] } }>();
  if (!child) redirect("/auth/signin");

  const allMastered: string[] = child.progress?.masteredLetters || [];
  const earnedOrdered = filterStickerGlyphs(allMastered);
  const earnedSet = new Set(earnedOrdered);
  const earnedCount = earnedOrdered.length;
  const pct = Math.min(
    100,
    Math.round((earnedCount / TOTAL_STICKERS) * 100),
  );

  // Per-group earned counts so the strip can show real progress
  // numbers without doing the work twice in the client.
  const groupCounts = STICKER_GROUPS.map((g) => {
    const earned = g.items.filter((s) => earnedSet.has(s.glyph)).length;
    return {
      key: g.key,
      title: g.title,
      subtitle: g.subtitle,
      gradient: g.gradient,
      emoji: g.emoji,
      total: g.items.length,
      earned,
      pct: Math.round((earned / g.items.length) * 100),
    };
  });

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="achievements" density="medium" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <ScrapbookHero
          earnedCount={earnedCount}
          totalStickers={TOTAL_STICKERS}
          pct={pct}
        />
        <GroupProgressStrip groups={groupCounts} />
        <StickerAlbumClient earnedOrdered={earnedOrdered} />

        {earnedCount === 0 && (
          <div className="max-w-md mx-auto mt-8 text-center">
            <p className="text-base sm:text-lg font-bold text-[#707070]">
              Trace a letter or number to earn your first sticker!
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
        href="/child/achievements"
        aria-label="Back to achievements"
        className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur border border-[#E5E5E5] px-3 py-2 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 text-[#3D3548] font-black text-xs sm:text-sm"
      >
        <ArrowLeft size={14} /> Trophies
      </Link>
      <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 shadow-sm">
        <Heart
          size={12}
          className="text-[#E96479] fill-[#E96479]"
          aria-hidden
        />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Sticker Book
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       SCRAPBOOK HERO                               */
/* ------------------------------------------------------------------ */

function ScrapbookHero({
  earnedCount,
  totalStickers,
  pct,
}: {
  earnedCount: number;
  totalStickers: number;
  pct: number;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFD93D 0%, #FF9F66 45%, #D9536C 80%, #7C3AED 100%)",
      }}
    >
      {/* Wax-paper glow + starfield */}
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
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      {/* Floating "sticker corners" — purely decorative pieces of
          stickers that have peeled off, scattered around the hero. */}
      <span
        className="hidden sm:block absolute top-6 right-10 w-12 h-12 rounded-2xl bg-white/30 backdrop-blur border-2 border-white/60 rotate-12 shadow-md flex items-center justify-center wt-float-y"
        aria-hidden
      >
        <span className="text-2xl">🌟</span>
      </span>
      <span
        className="hidden sm:block absolute bottom-6 right-24 w-10 h-10 rounded-2xl bg-white/30 backdrop-blur border-2 border-white/60 -rotate-6 shadow-md flex items-center justify-center wt-float-y-slow"
        aria-hidden
      >
        <span className="text-xl">🦋</span>
      </span>
      <span
        className="hidden lg:block absolute top-1/2 right-6 w-11 h-11 rounded-2xl bg-white/30 backdrop-blur border-2 border-white/60 rotate-6 shadow-md flex items-center justify-center wt-float-y"
        style={{ animationDelay: "0.8s" }}
        aria-hidden
      >
        <span className="text-2xl">🍎</span>
      </span>

      <div className="relative flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0"
              aria-hidden
            >
              <WonderOwl size={36} mood="celebrating" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} /> {pct}% complete
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,6vw,4rem)]">
            My Sticker Album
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
            میری اسٹیکر البم
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            {earnedCount === 0
              ? "Every sticker is a glyph you mastered. Trace any letter or number to peel your first sticker into the book."
              : `${earnedCount} stickers peeled into your album. Keep tracing to fill the rest.`}
          </p>

          <div className="mt-5 sm:mt-6">
            <div
              className="relative h-3 sm:h-4 rounded-full overflow-hidden border border-white/60 bg-white/20 backdrop-blur"
              role="progressbar"
              aria-valuenow={earnedCount}
              aria-valuemax={totalStickers}
              aria-label={`${earnedCount} of ${totalStickers} stickers earned`}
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
                {earnedCount} / {totalStickers} earned
              </span>
              <span>{pct}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                     GROUP PROGRESS STRIP                           */
/* ------------------------------------------------------------------ */

function GroupProgressStrip({
  groups,
}: {
  groups: {
    key: string;
    title: string;
    subtitle: string;
    gradient: string;
    emoji: string;
    total: number;
    earned: number;
    pct: number;
  }[];
}) {
  return (
    <section className="mt-6 sm:mt-8">
      <header className="flex items-center justify-between mb-3">
        <h2 className="text-base sm:text-lg font-black text-[#3D3548] flex items-center gap-2">
          <Sparkles size={16} className="text-[#E96479]" />
          Your collections
        </h2>
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#707070]">
          {groups.length} books
        </span>
      </header>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {groups.map((g) => (
          <div
            key={g.key}
            className="relative overflow-hidden bg-white rounded-2xl border border-[#E5E5E5] shadow-sm p-3 sm:p-4 hover:shadow-md transition-shadow min-w-0"
            style={{
              borderTopWidth: "4px",
              borderTopStyle: "solid",
              borderTopColor: "transparent",
              backgroundImage: `linear-gradient(white, white), ${g.gradient}`,
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex items-center gap-2.5 mb-2 min-w-0">
              <span
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 text-white shadow-md"
                style={{ backgroundImage: g.gradient }}
                aria-hidden
              >
                {g.emoji}
              </span>
              <div className="min-w-0">
                {/* Nastaliq titles need more line-height + a tiny top
                    pad so ascenders aren't clipped by `truncate`'s
                    overflow-hidden. */}
                <p
                  className={`font-black text-[#3D3548] text-sm truncate ${
                    g.title.match(/[؀-ۿ]/) ? "" : "leading-tight"
                  }`}
                  style={
                    g.title.match(/[؀-ۿ]/)
                      ? {
                          fontFamily: "var(--font-nastaliq), serif",
                          lineHeight: 1.9,
                          paddingTop: "0.15em",
                          overflow: "visible",
                        }
                      : undefined
                  }
                  dir={g.title.match(/[؀-ۿ]/) ? "rtl" : undefined}
                >
                  {g.title}
                </p>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#707070] uppercase tracking-widest truncate">
                  {g.subtitle}
                </p>
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-1 mb-1.5">
              <p className="text-xl sm:text-2xl font-black text-[#3D3548] tabular-nums leading-none">
                {g.earned}
                <span className="text-sm sm:text-base text-[#707070] font-bold">
                  {" "}
                  / {g.total}
                </span>
              </p>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#707070] tabular-nums">
                {g.pct}%
              </span>
            </div>
            <div className="h-1.5 bg-[#F4ECDA] rounded-full overflow-hidden">
              <div
                className="h-full transition-all"
                style={{
                  width: `${Math.max(g.pct, 3)}%`,
                  backgroundImage: g.gradient,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
