"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Home,
  RefreshCcw,
  Sparkles,
  X,
  Volume2,
  Eye,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { ENGLISH_ALPHABETS } from "@/lib/constants/alphabets";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playChime, playFanfare, playBoop } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";

/**
 * Pre-defined confusable groups — letters / numbers KG kids reliably
 * mix up. Each group ships with EXAMPLE WORDS for audio (not raw
 * phonemes like "buh") because browser TTS mangles phoneme strings —
 * "muh" comes out "maa", "nuh" comes out "naa". The kid hears the
 * word ("Moon") and picks the letter it starts with — same mental
 * model as the phonics page, just narrowed to two confusable
 * candidates.
 */
const CONFUSABLE_GROUPS: Array<{ glyphs: string[]; words: string[] }> = [
  // Lowercase mirror twins
  { glyphs: ["b", "d"], words: ["ball", "dog"] },
  { glyphs: ["p", "q"], words: ["pen", "queen"] },
  // Lowercase shape twins
  { glyphs: ["m", "n"], words: ["moon", "nest"] },
  { glyphs: ["u", "n"], words: ["umbrella", "nest"] },
  { glyphs: ["a", "o"], words: ["apple", "orange"] },
  { glyphs: ["h", "n"], words: ["hat", "nest"] },
  // Cross-case look-alike (lowercase L ≈ uppercase I in most fonts)
  { glyphs: ["l", "I"], words: ["lion", "ice"] },
  // Descender shape twin
  { glyphs: ["g", "q"], words: ["goat", "queen"] },
  // Number-letter twins
  { glyphs: ["6", "9"], words: ["six", "nine"] },
  { glyphs: ["S", "5"], words: ["sun", "five"] },
];

// 10 groups, 10 questions per round — each group appears EXACTLY
// once. The previous 6-group set forced 4 questions to be repeats by
// the pigeonhole principle, and groups that shared a letter (m/n,
// u/n, h/n all containing "n") made the repetition feel worse than
// it mathematically was.
const ROUND_SIZE = 10;

const COLOR_BY_LETTER: Record<string, string> = Object.fromEntries(
  ENGLISH_ALPHABETS.map((a) => [a.letter, a.color]),
);

function colorFor(g: string): string {
  return COLOR_BY_LETTER[g.toUpperCase()] || "#3D3548";
}

interface Question {
  group: { glyphs: string[]; words: string[] };
  /** Which member of the group the kid should pick. */
  answerIdx: number;
  /** Display order (the same two glyphs but possibly flipped left/right). */
  displayOrder: [number, number];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(): Question[] {
  // 10 groups + 10 questions = single shuffle, each group appears
  // exactly ONCE per round. No repeats possible. Order varies between
  // rounds so the kid can replay without seeing identical sequences.
  const ordered = shuffle([...CONFUSABLE_GROUPS]).slice(0, ROUND_SIZE);
  return ordered.map((group) => {
    const answerIdx = Math.floor(Math.random() * group.glyphs.length);
    const displayOrder = (
      Math.random() < 0.5 ? [0, 1] : [1, 0]
    ) as [number, number];
    return { group, answerIdx, displayOrder };
  });
}

/**
 * Confusables drill — kid hears a phonetic ("buh") and picks the
 * matching glyph between two visually-similar candidates (b / d).
 * Works on the classic KG mix-ups: b/d mirror, p/q mirror, m/n shape,
 * u/n rotation, 6/9, S/5.
 */
export default function ConfusablesPage() {
  const [round, setRound] = useState<Question[]>(() => buildRound());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [eventualHits, setEventualHits] = useState(0);
  const [done, setDone] = useState(false);
  const firstAttemptRef = useRef(true);
  const loggedRef = useRef(false);

  const total = round.length;
  const q = round[idx];

  // Auto-play the prompt when each new question lands.
  useEffect(() => {
    if (done || !q) return;
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => {
      speak(q.group.words[q.answerIdx], null, "en-US");
    }, 80);
    return () => clearTimeout(t);
  }, [idx, done, q]);

  function listenAgain() {
    if (!q) return;
    speak(q.group.words[q.answerIdx], null, "en-US");
  }

  function pick(localIdx: number) {
    if (revealed || !q) return;
    setPicked(localIdx);
    const isCorrect = localIdx === q.answerIdx;
    if (isCorrect) {
      playChime();
      const wasFirst = firstAttemptRef.current;
      if (wasFirst) {
        setFirstTryHits((n) => n + 1);
        setEventualHits((n) => n + 1);
      } else {
        setEventualHits((n) => n + 1);
      }
      setRevealed(true);
      setTimeout(() => {
        if (idx + 1 >= total) setDone(true);
        else setIdx((i) => i + 1);
      }, 700);
    } else {
      playBoop();
      firstAttemptRef.current = false;
      setTimeout(() => setRevealed(true), 350);
      setTimeout(() => {
        if (idx + 1 >= total) setDone(true);
        else setIdx((i) => i + 1);
      }, 1500);
    }
  }

  const accuracy = useMemo(() => {
    return Math.round((firstTryHits / Math.max(1, total)) * 100);
  }, [firstTryHits, total]);

  // Round-complete fanfare + log to learningHistory.
  useEffect(() => {
    if (!done || loggedRef.current) return;
    loggedRef.current = true;
    const calm =
      typeof document !== "undefined" &&
      document.body.classList.contains("calm-mode");
    if (!calm) playFanfare();
    fetch("/api/child/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        xp: Math.max(5, firstTryHits * 5),
        type: "confusables",
        itemId: "confusables-round",
      }),
    }).catch(() => {});
  }, [done, firstTryHits]);

  function playAgain() {
    setRound(buildRound());
    setIdx(0);
    setPicked(null);
    setRevealed(false);
    setFirstTryHits(0);
    setEventualHits(0);
    setDone(false);
    loggedRef.current = false;
  }

  return (
    // Flex-col so the question card can sit centred in the
    // remaining vertical space below the header — without it the
    // card hugged the top on phones and left a big blank gap above
    // the FinishBar shelf.
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-4 md:p-6 flex flex-col">
      <div className="max-w-2xl mx-auto w-full flex-shrink-0">
        <PageHeader
          backHref="/child/learn"
          title="Spot the Difference"
          subtitle={
            done
              ? `Round complete · ${firstTryHits}/${total} on the first try`
              : "Listen, then tap the right one"
          }
          icon={<Eye className="text-[#D9536C]" />}
        />
      </div>

      {!done && q && (
        <div className="flex-1 min-h-0 flex items-center justify-center max-w-2xl mx-auto w-full overflow-hidden">
            <div
              className="relative max-w-xl w-full p-3 sm:p-5 rounded-2xl sm:rounded-3xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
                border: "1px solid rgba(255, 255, 255, 0.7)",
                boxShadow: "0 18px 40px -14px rgba(45, 67, 86, 0.25)",
              }}
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#707070] whitespace-nowrap">
                  Q {idx + 1} of {total}
                </span>
                <div
                  className="h-1.5 flex-1 ml-3 rounded-full bg-[#F4ECDA] overflow-hidden"
                  aria-hidden
                >
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${((idx + 1) / total) * 100}%`,
                      background:
                        "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <h2 className="text-xs sm:text-base md:text-lg font-black text-[#3D3548] text-center leading-tight">
                  Tap the one you hear
                </h2>
                <button
                  onClick={listenAgain}
                  className="inline-flex items-center gap-1 sm:gap-1.5 bg-[#FFD93D] text-[#3D3548] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-sm shadow-md active:scale-95 hover:bg-[#F5C84B] transition-colors flex-shrink-0"
                  aria-label="Listen again"
                >
                  <Volume2 size={14} className="sm:w-4 sm:h-4" />
                  <span>Listen</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {q.displayOrder.map((memberIdx) => {
                  const glyph = q.group.glyphs[memberIdx];
                  const isCorrect = memberIdx === q.answerIdx;
                  const isPicked = picked === memberIdx;
                  const showCorrect = revealed && isCorrect;
                  const showWrong = revealed && isPicked && !isCorrect;
                  return (
                    <button
                      key={`${idx}-${memberIdx}`}
                      onClick={() => pick(memberIdx)}
                      disabled={revealed}
                      className={`relative aspect-square rounded-2xl border-2 bg-white flex items-center justify-center font-black text-6xl sm:text-7xl active:scale-95 transition-all ${
                        showCorrect
                          ? "border-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.18)]"
                          : showWrong
                            ? "border-[#D9536C] shadow-[0_0_0_4px_rgba(217,83,108,0.18)] sticker-shake"
                            : "border-[#E5E5E5] hover:border-[#FFD93D]"
                      } ${revealed && !isCorrect && !isPicked ? "opacity-55" : ""}`}
                      style={{ color: colorFor(glyph) }}
                      aria-label={`Letter ${glyph}`}
                    >
                      {glyph}
                      {showCorrect && (
                        <span
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white shadow"
                          aria-hidden
                        >
                          <Check size={16} />
                        </span>
                      )}
                      {showWrong && (
                        <span
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#D9536C] flex items-center justify-center text-white shadow"
                          aria-hidden
                        >
                          <X size={16} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      {done && (
        <div className="flex-1 min-h-0 flex items-center justify-center max-w-xl mx-auto w-full px-2">
          <div
            className="relative w-full p-6 sm:p-8 rounded-3xl text-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
              border: "1px solid rgba(255, 255, 255, 0.7)",
              boxShadow: "0 24px 60px -16px rgba(45, 67, 86, 0.25)",
            }}
          >
            {accuracy >= 80 && <ConfettiBurst trigger duration={3500} />}
            <div className="flex flex-col items-center gap-3">
              <div data-calm-hide>
                <WonderOwl
                  size={84}
                  mood={
                    accuracy >= 80
                      ? "celebrating"
                      : accuracy >= 50
                        ? "proud"
                        : "thinking"
                  }
                />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest">
                <Sparkles size={10} className="text-[#D9536C]" />
                Round complete
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548]">
                {accuracy >= 80
                  ? "Eagle eyes!"
                  : accuracy >= 50
                    ? "Sharp spotting!"
                    : "Keep practising!"}
              </h2>
              <p className="text-sm sm:text-base font-bold text-[#707070]">
                {firstTryHits} of {total} on the first try ·{" "}
                <span className="text-[#3D3548]">{accuracy}%</span>
              </p>
              {eventualHits > firstTryHits && (
                <p className="text-xs font-bold text-[#A0A0A0]">
                  Got {eventualHits - firstTryHits}{" "}
                  {eventualHits - firstTryHits === 1 ? "letter" : "letters"} on
                  the second try.
                </p>
              )}

              {/* Column-stacked buttons + shared pink section-escape. */}
              <div className="flex flex-col gap-2 mt-3 w-full">
                <button
                  onClick={playAgain}
                  className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all"
                  style={{
                    background:
                      "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                    boxShadow:
                      "0 10px 26px -8px rgba(217,83,108,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
                    textShadow: "0 1px 2px rgba(0,0,0,0.18)",
                  }}
                >
                  <RefreshCcw size={16} /> Play again
                </button>
                <Link
                  href="/child/learn"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-2xl font-black text-sm shadow-md active:scale-95 transition-all"
                >
                  <Home size={16} /> Back to Learn
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
