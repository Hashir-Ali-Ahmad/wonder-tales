import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import BadgeGrid from "@/components/BadgeGrid";
import { BADGES } from "@/lib/badges";
import PremiumHero from "@/components/premium/PremiumHero";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import { TOTAL_STICKERS, filterStickerGlyphs } from "@/lib/stickers";

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id);
  if (!child) redirect("/auth/signin");

  const earned: string[] = child.progress?.badges || [];
  const pct = Math.round((earned.length / BADGES.length) * 100);
  // Filter to actual sticker glyphs — `progress.masteredLetters` also
  // contains namespaced reading-ladder + Qaida + Asma module keys
  // which would otherwise inflate the count past 100%.
  const stickersEarned = filterStickerGlyphs(
    child.progress?.masteredLetters || [],
  ).length;
  const stickerPct = Math.min(
    100,
    Math.round((stickersEarned / TOTAL_STICKERS) * 100),
  );

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="achievements" density="medium" />

      <div className="max-w-5xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Trophy Hall"
          title="My Achievements"
          subtitle={`${earned.length} of ${BADGES.length} badges earned · ${pct}% complete`}
          gradient="linear-gradient(135deg, #FFD93D 0%, #FFB347 50%, #E96479 100%)"
          mascot="proud"
        />

        {/* Progress meter */}
        <div className="mt-6 mb-8">
          <div
            className="h-3 sm:h-4 rounded-full relative overflow-hidden border border-white/60"
            style={{
              background: "rgba(244, 236, 218, 0.5)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
            }}
          >
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #E96479 100%)",
                boxShadow: "0 0 12px rgba(233, 100, 121, 0.5)",
              }}
            />
          </div>
        </div>

        {/* Sticker Book promo — surfaces the collection right above the
            badge grid so the kid sees both rewards as one "Trophy Hall".
            Layout: row on tablet+, but on phone the right-aligned View
            button used to crush the count text into "265 of 98
            stickers" wrapping over 4 lines. We now use a 3-row stack
            on phones (icon+meta row, count headline, View pill) so each
            piece has its own line and reads cleanly. */}
        <Link
          href="/child/achievements/stickers"
          className="block mb-6 sm:mb-8 rounded-3xl p-4 sm:p-6 relative overflow-hidden group active:scale-[0.99] transition-transform"
          style={{
            background:
              "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
            boxShadow:
              "0 18px 36px -14px rgba(217, 83, 108, 0.45), inset 0 1px 0 rgba(255,255,255,0.55)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 relative z-10">
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              <div
                className="w-14 h-14 sm:w-20 sm:h-20 bg-white rounded-2xl flex items-center justify-center text-3xl sm:text-5xl shadow-md flex-shrink-0"
                data-calm-hide
                aria-hidden
              >
                🎟️
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black uppercase tracking-widest text-white/95 mb-0.5 flex items-center gap-1">
                  <Sparkles size={10} /> Sticker Book
                </div>
                <h2 className="text-lg sm:text-2xl font-black text-white leading-tight drop-shadow-sm tabular-nums whitespace-nowrap">
                  {stickersEarned} / {TOTAL_STICKERS} stickers
                </h2>
                <p className="text-[11px] sm:text-sm font-bold text-white/90 mt-0.5">
                  {stickerPct}% complete
                  <span className="hidden sm:inline">
                    {" "}
                    · trace letters and numbers to fill it
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 sm:flex-shrink-0">
              {/* Tiny progress bar — visible on phones so the card
                  has a satisfying "filling up" visual without needing
                  the long subtitle copy. */}
              <div
                aria-hidden
                className="sm:hidden flex-1 h-2 rounded-full bg-white/30 overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-all"
                  style={{ width: `${stickerPct}%` }}
                />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-white/95 text-[#D9536C] px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm shadow-md group-hover:gap-2 transition-all whitespace-nowrap flex-shrink-0">
                View <ArrowRight size={14} />
              </div>
            </div>
          </div>
        </Link>

        <BadgeGrid earned={earned} />

        {earned.length === 0 && (
          <div className="max-w-md mx-auto mt-10 text-center">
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
