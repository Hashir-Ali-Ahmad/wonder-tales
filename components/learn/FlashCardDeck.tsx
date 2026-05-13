"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Volume2, Sparkles } from "lucide-react";
import { speak } from "@/lib/speech-utils";
import { playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import type { VocabItem } from "@/lib/learn/vocab/types";

interface Props {
  items: VocabItem[];
  /** Solid theme colour — matches the topic gradient. Used for the
   *  CTA pill text + progress bar fill. */
  themeColor: string;
  /** Optional callback fired the first time the kid sees each item.
   *  We log "seen" not "mastered" because flashcards are exposure mode,
   *  not assessment — actual mastery comes from the matching game. */
  onItemSeen?: (item: VocabItem) => void;
  /** Fires when the kid taps "I'm Done" on the final card. The page
   *  uses this to swap into matching mode (the assessment phase). */
  onFinish?: () => void;
  /** Copy for the finish CTA — defaults to "Play Match Game" so the
   *  kid knows what's coming next. */
  finishLabel?: string;
}

/**
 * Flashcard deck — exposure phase of the §3.2 vocabulary loop.
 *
 * UX:
 *   • Big emoji + word + sentence
 *   • Auto-plays TTS on mount, has a Listen button to replay
 *   • Prev / Next pills navigate the deck
 *   • Progress dots above the card
 *   • Final card swaps Next → "Play Match Game" CTA
 *
 * Why no flip animation: kids consistently tapped to flip-then-tap-to-
 * advance, doubling the interaction cost. Each card already shows
 * everything (emoji, word, sentence) so flipping was decorative. We
 * keep a subtle scale-in entrance instead.
 */
export default function FlashCardDeck({
  items,
  themeColor,
  onItemSeen,
  onFinish,
  finishLabel = "Play Match Game",
}: Props) {
  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [showConfetti, setShowConfetti] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());

  const item = items[idx];
  const isLast = idx === items.length - 1;
  const isFirst = idx === 0;

  // Auto-play word audio + log "seen" the first time each card appears.
  // The 80ms delay mirrors the PhonemeQuestion pattern — gives the
  // browser one tick to commit layout before TTS fires, otherwise the
  // first speak() after a card change drops on iOS PWAs.
  useEffect(() => {
    if (!item) return;
    const t = setTimeout(() => speak(item.en, null, "en-US"), 80);
    if (!seenRef.current.has(item.id)) {
      seenRef.current.add(item.id);
      onItemSeen?.(item);
    }
    return () => clearTimeout(t);
  }, [item, onItemSeen]);

  function listenAgain() {
    if (!item) return;
    speak(item.en, null, "en-US");
  }

  function listenSentence() {
    if (!item?.sentence) return;
    speak(item.sentence, null, "en-US");
  }

  // Urdu context audio — used by the Family deck so a Pakistani kid
  // hears the relationship in their parents' language ("khala" →
  // "ammi ki behn"). Routes through the server-side Urdu TTS proxy
  // via `lang="ur"`; browser SpeechSynthesis can't pronounce Urdu
  // script reliably on most platforms.
  function listenUrdu() {
    if (!item?.ur?.sentence) return;
    speak(item.ur.sentence, null, "ur");
  }

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= items.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
      onFinish?.();
    }, 1100);
  }

  if (!item) return null;

  return (
    // Whole deck claims the full height of its parent's flex-1 slot.
    // Inner sections (dots, card, nav) use flex-shrink so the card
    // (the only flex-1 child) absorbs every spare px. The emoji + word
    // sizes use clamp-style Tailwind ladders that shrink on phones so
    // the deck fits 100vh between PageHeader and FinishBar without
    // ever introducing a scroll.
    <div className="flex flex-col items-center w-full h-full max-w-md mx-auto py-1 sm:py-2">
      {/* Progress dots — one per card, filled = seen, hollow = unseen.
          Caps at 12 dots so the row never wraps; falls back to a thin
          progress bar above 12 cards (we don't ship any topic >12 in
          v2 but the guard keeps future topics from breaking layout). */}
      {items.length <= 12 ? (
        <div className="flex-shrink-0 flex items-center gap-1 sm:gap-1.5 mb-1.5 sm:mb-2">
          {items.map((_, i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all"
              style={{
                background: i <= idx ? themeColor : "rgba(0,0,0,0.12)",
                transform: i === idx ? "scale(1.4)" : "scale(1)",
              }}
              aria-hidden
            />
          ))}
        </div>
      ) : (
        <div className="flex-shrink-0 w-40 h-1.5 rounded-full bg-black/10 overflow-hidden mb-2">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${((idx + 1) / items.length) * 100}%`,
              background: themeColor,
            }}
          />
        </div>
      )}

      <span className="flex-shrink-0 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070] mb-1.5 sm:mb-2">
        Card {idx + 1} of {items.length}
      </span>

      {/* Card — flex-1 absorbs leftover height; min-h-0 lets the card
          shrink under cramped viewports. Key on inner div forces React
          to remount each card so the slide-in keyframe replays. */}
      <div
        key={item.id}
        className="flex-1 min-h-0 w-full relative rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
        style={{
          animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      >
        {/* Coloured top strip so each card feels visually tied to the
            topic without overpowering the emoji. */}
        <div
          className="flex-shrink-0 h-2 sm:h-3 w-full"
          style={{ background: themeColor }}
          aria-hidden
        />

        {/* Inner content uses viewport-height-aware sizes via clamp() so
            the emoji + word + sentence + Listen button always fit
            inside the card no matter how short the viewport is. The
            tailwind ladder alone (text-6xl..text-8xl) breaks on
            short-but-wide screens (~700 px tall laptops) — the card
            shrinks to ~340 px but content still wants ~380 px, so
            overflow-hidden was clipping the emoji at the top and the
            Listen button at the bottom. clamp() ties font-size to vh
            so the whole stack contracts together. */}
        <div className="flex-1 min-h-0 p-2 sm:p-4 md:p-5 flex flex-col items-center text-center justify-center gap-1.5 sm:gap-2">
          <div
            className="leading-none select-none flex-shrink"
            style={{
              fontSize: "clamp(2.5rem, 11vh, 5rem)",
              filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))",
            }}
            aria-hidden
          >
            {item.emoji}
          </div>

          <h2
            className="font-black leading-none flex-shrink-0"
            style={{
              color: item.color,
              fontSize: "clamp(1.5rem, 5vh, 2.75rem)",
            }}
          >
            {item.en}
          </h2>

          {item.sentence && (
            <button
              onClick={listenSentence}
              className="text-[#4D455D] font-bold leading-snug px-2 active:opacity-70 transition-opacity flex-shrink-0"
              style={{ fontSize: "clamp(0.7rem, 1.8vh, 0.95rem)" }}
              aria-label={`Listen to sentence — ${item.sentence}`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#A0A0A0] flex-shrink-0" />
                <span>{item.sentence}</span>
              </span>
            </button>
          )}

          {/* Listen buttons row — English is always present, Urdu only
              appears when the item carries a `ur.sentence`. Family deck
              gets both ("Khala" / "ammi ki behn"); other decks stay
              English-only. Both buttons share the same pill shape but
              use the topic-vs-teal split so the kid learns to associate
              the green tile with the Urdu side of their world. */}
          <div className="flex items-center justify-center gap-2 flex-shrink-0 flex-wrap">
            <button
              onClick={listenAgain}
              className="inline-flex items-center gap-2 bg-[#FFD93D] text-[#3D3548] px-4 sm:px-5 py-1.5 sm:py-2 rounded-full font-black text-xs sm:text-sm shadow-md active:scale-95 hover:bg-[#F5C84B] transition-colors"
              aria-label={`Listen — ${item.en}`}
            >
              <Volume2 size={14} />
              Listen
            </button>
            {item.ur?.sentence && (
              <button
                onClick={listenUrdu}
                className="inline-flex items-center gap-2 bg-[#E96479] text-white px-4 sm:px-5 py-1.5 sm:py-2 rounded-full font-black text-xs sm:text-sm shadow-md active:scale-95 hover:bg-[#D85368] transition-colors"
                aria-label={`اردو میں سنیں — ${item.ur.sentence}`}
              >
                <Volume2 size={14} />
                <span
                  className="font-urdu text-base"
                  style={{ lineHeight: 1.6, display: "inline-block" }}
                >
                  اردو
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Nav row — Prev / Next OR Finish on the last card. Big tap
          targets, centred for mobile. */}
      <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full">
        <button
          onClick={() => go(-1)}
          disabled={isFirst}
          className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 hover:shadow-lg transition-all flex items-center justify-center"
          aria-label="Previous card"
        >
          <ArrowLeft size={22} />
        </button>

        {isLast ? (
          <button
            onClick={finish}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-4 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 transition-all text-white uppercase tracking-wider"
            style={{ background: themeColor }}
          >
            <Sparkles size={16} />
            {finishLabel}
          </button>
        ) : (
          <button
            onClick={() => go(1)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-4 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 transition-all text-white uppercase tracking-wider"
            style={{ background: themeColor }}
          >
            Next
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      <ConfettiBurst trigger={showConfetti} />
    </div>
  );
}
