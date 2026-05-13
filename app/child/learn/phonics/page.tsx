"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Home, RefreshCcw, Sparkles, Volume2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { ENGLISH_ALPHABETS } from "@/lib/constants/alphabets";
import {
  UPPERCASE_LIST,
  LOWERCASE_LIST,
  type LetterPath,
} from "@/lib/learn/letter-paths/english";
import PhonemeQuestion, {
  type PhonemeQuestionData,
} from "@/components/learn/PhonemeQuestion";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playFanfare } from "@/lib/sounds";

const ROUND_SIZE = 10;

type LetterCase = "upper" | "lower";

const COLOR_BY_LETTER: Record<string, string> = Object.fromEntries(
  ENGLISH_ALPHABETS.map((a) => [a.letter, a.color]),
);

function colorFor(letter: string): string {
  return COLOR_BY_LETTER[letter.toUpperCase()] || "#3D3548";
}

/** Fisher-Yates shuffle, immutable. */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(letterCase: LetterCase): PhonemeQuestionData[] {
  const pool = letterCase === "upper" ? UPPERCASE_LIST : LOWERCASE_LIST;
  const subjects = shuffle(pool).slice(0, ROUND_SIZE);
  return subjects.map((subject) => {
    const distractorPool = pool.filter((p) => p.glyph !== subject.glyph);
    const distractors = shuffle(distractorPool).slice(0, 3);
    const options = shuffle([subject, ...distractors]).map((p) => p.glyph);
    const optionColors: Record<string, string> = {};
    for (const o of options) optionColors[o] = colorFor(o);
    return {
      answer: subject.glyph,
      exampleWord: pickWord(subject),
      options,
      optionColors,
    };
  });
}

/** Pull the noun out of "A is for Apple" for the audio prompt — TTS
 *  reads "Apple" rather than the whole sentence so the kid hears the
 *  word in isolation and focuses on the initial sound. Falls back to
 *  the full string if the regex misses, to the glyph as last resort. */
function pickWord(p: LetterPath): string {
  const m = (p.exampleWord || "").match(/is for (.+)$/i);
  return (m ? m[1] : p.exampleWord || p.glyph).trim();
}

/**
 * Phonics game — phoneme → grapheme matching.
 *
 * Each round = 10 questions. For each, we play the example word
 * ("Apple") and the kid taps the letter it starts with. Score tracks
 * first-attempt correctness so a kid who eventually finds the right
 * letter still gets graded honestly on retention.
 *
 * v1.5 ships uppercase only by default but the case toggle is wired
 * — small letters round is the same machinery with `LOWERCASE_LIST`.
 */
export default function PhonicsPage() {
  const [letterCase, setLetterCase] = useState<LetterCase>("upper");
  const [round, setRound] = useState<PhonemeQuestionData[]>(() =>
    buildRound("upper"),
  );
  const [idx, setIdx] = useState(0);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [eventualHits, setEventualHits] = useState(0);
  const [stage, setStage] = useState<"playing" | "done">("playing");
  const loggedRef = useRef(false);

  const total = round.length;
  const finished = stage === "done";

  // When the kid switches Capital ↔ Small mid-round, regenerate the
  // round and restart from question 1.
  useEffect(() => {
    setRound(buildRound(letterCase));
    setIdx(0);
    setFirstTryHits(0);
    setEventualHits(0);
    setStage("playing");
    loggedRef.current = false;
  }, [letterCase]);

  function handleAnswer(correctOnFirstTry: boolean) {
    if (correctOnFirstTry) {
      setFirstTryHits((n) => n + 1);
      setEventualHits((n) => n + 1);
    } else {
      // Wrong-then-right also counts as eventual — the kid did finish
      // landing on the right letter via the reveal.
      setEventualHits((n) => n + 1);
    }
    setIdx((i) => {
      const next = i + 1;
      if (next >= total) {
        setStage("done");
        return i;
      }
      return next;
    });
  }

  const accuracy = useMemo(() => {
    if (total === 0) return 0;
    return Math.round((firstTryHits / total) * 100);
  }, [firstTryHits, total]);

  // One-shot fanfare + write to learningHistory so the parent
  // dashboard "Today" snapshot sees the session.
  useEffect(() => {
    if (!finished || loggedRef.current) return;
    loggedRef.current = true;
    if (typeof document !== "undefined") {
      const calm = document.body.classList.contains("calm-mode");
      if (!calm) playFanfare();
    }
    // The existing /api/child/progress endpoint expects { xp, type,
    // itemId } and dedupes by (type, itemId, day) — so the kid earns
    // XP once per day per phonics-case combo. Awards XP in proportion
    // to first-try hits (1–10 → 5–50 XP) so a perfect round actually
    // matters.
    fetch("/api/child/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        xp: Math.max(5, firstTryHits * 5),
        type: "phonics",
        itemId: letterCase === "upper" ? "phonics-upper" : "phonics-lower",
      }),
    }).catch(() => {});
  }, [finished, firstTryHits, accuracy, letterCase]);

  function playAgain() {
    setRound(buildRound(letterCase));
    setIdx(0);
    setFirstTryHits(0);
    setEventualHits(0);
    setStage("playing");
    loggedRef.current = false;
  }

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-4 md:p-6">
      <div className="max-w-3xl mx-auto">
        <PageHeader
          backHref="/child/learn"
          title="Letter Sounds"
          subtitle={
            finished
              ? `Round complete · ${firstTryHits}/${total} on the first try`
              : `Listen to the word, tap the letter it starts with`
          }
          icon={<Volume2 className="text-[#D9536C]" />}
        />

        {/* Capital / Small toggle — same control language as the
            alphabet learning page, so the kid encounters one mental
            model across the curriculum. Tight margins so the question
            card has every spare px on small phones. */}
        <div
          className="mt-2 mb-3 sm:mt-4 sm:mb-5 inline-flex items-center gap-1 bg-[#F4ECDA]/70 p-1 rounded-2xl border border-[#F4ECDA] backdrop-blur-sm"
          role="tablist"
          aria-label="Letter case"
        >
          {([
            { key: "upper" as const, label: "Capital A–Z" },
            { key: "lower" as const, label: "Small a–z" },
          ]).map(({ key, label }) => {
            const isActive = letterCase === key;
            return (
              <button
                key={key}
                role="tab"
                aria-selected={isActive}
                onClick={() => letterCase !== key && setLetterCase(key)}
                className={`px-4 py-2 rounded-xl font-black text-sm tracking-wide transition-all ${
                  isActive
                    ? "bg-white text-[#3D3548] shadow-sm"
                    : "text-[#707070] hover:bg-white/60"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {!finished && round[idx] && (
          <div className="flex justify-center">
            <PhonemeQuestion
              question={round[idx]}
              index={idx + 1}
              total={total}
              onAnswer={handleAnswer}
            />
          </div>
        )}

        {finished && (
          <div className="relative max-w-xl mx-auto p-6 sm:p-8 rounded-3xl text-center" style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
            border: "1px solid rgba(255, 255, 255, 0.7)",
            boxShadow: "0 24px 60px -16px rgba(45, 67, 86, 0.25)",
          }}>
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
                  ? "Amazing ears!"
                  : accuracy >= 50
                    ? "Great listening!"
                    : "Keep going!"}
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
        )}
      </div>
    </div>
  );
}
