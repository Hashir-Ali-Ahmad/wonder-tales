import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import PremiumHero from "@/components/premium/PremiumHero";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import StickerAlbumClient from "@/components/StickerAlbumClient";
import { TOTAL_STICKERS, filterStickerGlyphs } from "@/lib/stickers";

/**
 * Sticker book — every glyph the kid masters becomes a permanent
 * collectible here. The page is a thin server shell:
 *   • Hero + overall progress bar (server-rendered, no JS needed).
 *   • Empty-state copy (still server).
 *   • <StickerAlbumClient> hydrates the interactive island that owns
 *     the Recently Earned row, group grids, and tap-to-retrace modal.
 *
 * `progress.masteredLetters` is stored in chronological order via
 * MongoDB's $addToSet (new entries append) so we pass the array as-is
 * — the client slices the tail for "Recently earned".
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

  // `progress.masteredLetters` is shared storage that also holds
  // namespaced reading-ladder + Qaida + Asma mastery keys
  // (`read_blend:24`, `qaida:ا`, etc.). Filter down to actual sticker
  // glyphs so the count + grid only reflect what the Sticker Book
  // tracks — otherwise the meter shows "265 of 98 stickers · 270%
  // complete" and the Recently-Earned row renders the raw module
  // keys as if they were stickers.
  const allMastered: string[] = child.progress?.masteredLetters || [];
  const earnedOrdered = filterStickerGlyphs(allMastered);
  const earnedCount = earnedOrdered.length;
  const pct = Math.min(
    100,
    Math.round((earnedCount / TOTAL_STICKERS) * 100),
  );

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="achievements" density="medium" />

      <div className="max-w-5xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/achievements"
          eyebrow="Sticker Book"
          title="My Sticker Album"
          subtitle={`${earnedCount} of ${TOTAL_STICKERS} stickers · ${pct}% complete`}
          gradient="linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)"
          mascot="celebrating"
        />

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
                  "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                boxShadow: "0 0 12px rgba(233, 100, 121, 0.5)",
              }}
            />
          </div>
        </div>

        <StickerAlbumClient earnedOrdered={earnedOrdered} />

        {earnedCount === 0 && (
          <div className="max-w-md mx-auto mt-6 text-center">
            <p className="text-base sm:text-lg font-bold text-[#707070]">
              Trace a letter or number to earn your first sticker!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
