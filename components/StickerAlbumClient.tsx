"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import StickerSlot from "@/components/StickerSlot";
import EntranceStagger from "@/components/premium/EntranceStagger";
import TraceLetterModal from "@/components/learn/TraceLetterModal";
import { speak } from "@/lib/speech-utils";
import { STICKER_GROUPS, isStickerGlyph, type StickerMeta } from "@/lib/stickers";
import {
  ENGLISH_UPPERCASE,
  ENGLISH_LOWERCASE,
  type LetterPath,
} from "@/lib/learn/letter-paths/english";
import { DIGITS } from "@/lib/learn/letter-paths/numbers";
import type { TraceScore } from "@/lib/learn/path-matching";

interface Props {
  /** Array of mastered glyphs in chronological order (DB stores them
   *  in mastery order via $addToSet). The Recently Earned row reads
   *  the tail of this. */
  earnedOrdered: string[];
}

/** Resolve the LetterPath for any tradable glyph (A-Z / a-z / 0-9). */
function pathFor(glyph: string): LetterPath | null {
  return (
    ENGLISH_UPPERCASE[glyph] ||
    ENGLISH_LOWERCASE[glyph] ||
    DIGITS[glyph] ||
    null
  );
}

/** Same emoji-fall keyframe as the trace celebration. Runs on the
 *  Recently Earned row when this client first mounts. */
const RECENT_LIMIT = 6;

/**
 * Client island that owns the interactive parts of the album:
 *   • Recently Earned row (newest unlocks first)
 *   • Per-group sticker grids
 *   • Tap-an-earned-sticker → relaunch trace modal for re-practice
 *
 * The page-level server component still owns the hero, overall
 * progress bar, and zero-state copy. Splitting here keeps the
 * server-rendered shell snappy while letting kids actually play
 * inside the album.
 */
export default function StickerAlbumClient({ earnedOrdered }: Props) {
  // Local mastery state — initialised from the server-rendered list
  // and kept in sync with the API in case the kid earns NEW stickers
  // by re-tracing here (rare but possible if mastery threshold ever
  // changes; harmless if not).
  const [earned, setEarned] = useState(new Set(earnedOrdered));
  const [recent, setRecent] = useState(earnedOrdered);
  const [active, setActive] = useState<LetterPath | null>(null);

  // Recent = last N unlocks (chronological → reverse for "newest first").
  // Defensive filter: drop anything that isn't an actual sticker glyph
  // (namespaced reading-ladder keys like `read_blend:24` share the
  // `progress.masteredLetters` array but aren't part of the Sticker
  // Book — they'd render as `read_blend:24` text inside the GOT IT
  // pill if we let them through).
  const recentMetas: StickerMeta[] = recent
    .filter(isStickerGlyph)
    .slice(-RECENT_LIMIT)
    .reverse()
    .map((g) => {
      for (const group of STICKER_GROUPS) {
        const m = group.items.find((s) => s.glyph === g);
        if (m) return m;
      }
      return { glyph: g } as StickerMeta;
    });

  function openSticker(sticker: StickerMeta) {
    if (!earned.has(sticker.glyph)) return;
    const path = pathFor(sticker.glyph);
    if (!path) return;
    setActive(path);
    speak(path.exampleWord || path.glyph);
  }

  // Re-tracing in the album still records (parent dashboard, badge
  // engine, learning history all benefit). Already-mastered glyphs
  // won't trigger justMastered again, so no celebration replay.
  async function recordAttempt(result: TraceScore) {
    if (!active) return;
    try {
      const res = await fetch("/api/child/learn/trace-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          glyph: active.glyph,
          stars: result.stars,
          score: result.composite,
        }),
      });
      const body = await res.json();
      if (Array.isArray(body.masteredLetters)) {
        setEarned(new Set<string>(body.masteredLetters));
        setRecent(body.masteredLetters);
      }
    } catch {
      // Best-effort — kid can keep practising offline; sync resumes later.
    }
  }

  return (
    <>
      {recentMetas.length > 0 && (
        <section className="mb-10">
          <header className="flex items-center gap-3 mb-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-md flex-shrink-0 bg-white"
              aria-hidden
            >
              <Clock size={22} className="text-[#D9536C]" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                Recently earned
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#707070]">
                Your newest {recentMetas.length === 1 ? "sticker" : "stickers"}{" "}
                — tap to practise again
              </p>
            </div>
          </header>
          <div
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-3"
            data-lenis-prevent
          >
            {recentMetas.map((sticker) => (
              <button
                key={`recent-${sticker.glyph}`}
                onClick={() => openSticker(sticker)}
                className="text-left active:scale-95 transition-transform"
                aria-label={`Practise ${sticker.glyph} again`}
              >
                <StickerSlot sticker={sticker} earned />
              </button>
            ))}
          </div>
        </section>
      )}

      {STICKER_GROUPS.map((group) => {
        const groupEarned = group.items.filter((s) =>
          earned.has(s.glyph),
        ).length;
        const groupPct = Math.round((groupEarned / group.items.length) * 100);
        return (
          <section key={group.key} className="mb-10">
            <header className="flex items-center gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-md flex-shrink-0"
                style={{ background: group.gradient }}
                aria-hidden
              >
                {group.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                  {group.title}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#707070]">
                  {group.subtitle} · {groupEarned}/{group.items.length} ·{" "}
                  {groupPct}%
                </p>
              </div>
            </header>
            <EntranceStagger
              className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-8 gap-2 sm:gap-3"
              amount={20}
              // The Urdu album reads right-to-left like a workbook —
              // ا on the top-right, ے on the bottom-left. English +
              // Numbers stay LTR.
              dir={group.key === "urdu" ? "rtl" : undefined}
            >
              {group.items.map((sticker) => {
                const isEarned = earned.has(sticker.glyph);
                return (
                  <button
                    key={sticker.glyph}
                    onClick={() => isEarned && openSticker(sticker)}
                    disabled={!isEarned}
                    className={`text-left ${
                      isEarned
                        ? "active:scale-95 transition-transform cursor-pointer"
                        : "cursor-not-allowed"
                    }`}
                    aria-label={
                      isEarned
                        ? `Practise ${sticker.glyph} again`
                        : `${sticker.glyph} — not yet earned`
                    }
                  >
                    <StickerSlot sticker={sticker} earned={isEarned} />
                  </button>
                );
              })}
            </EntranceStagger>
          </section>
        );
      })}

      <TraceLetterModal
        letter={active}
        mastered
        onClose={() => setActive(null)}
        onAttempt={recordAttempt}
        // No onNext — re-practice flow doesn't advance through the
        // alphabet; kid can pick another sticker if they want more.
        // No isLast — only matters when onNext is set.
        // No justMastered — these are already-mastered glyphs.
        noun={
          active && /^[0-9]$/.test(active.glyph) ? "number" : "letter"
        }
      />
    </>
  );
}
