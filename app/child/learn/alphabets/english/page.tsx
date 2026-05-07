"use client";

import { useEffect, useRef, useState } from "react";
import { ENGLISH_ALPHABETS } from "@/lib/constants/alphabets";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { Sparkles, Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import TraceLetterModal from "@/components/learn/TraceLetterModal";
import { ENGLISH_UPPERCASE, type LetterPath } from "@/lib/learn/letter-paths/english";
import type { TraceScore } from "@/lib/learn/path-matching";

export default function EnglishAlphabetPage() {
  const { data: session } = useSession();
  const [active, setActive] = useState<LetterPath | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  // Hydrate the kid's existing mastery state on mount.
  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setMastered(new Set<string>(data.masteredLetters || []));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Card entrance animation — only on first mount after mastery loads.
  // Re-running this on every mastery update was causing the grid to flash
  // (cards opacity-zero'd then snapped back), which read as a "vibrating
  // line" against the cream background.
  const animatedRef = useRef(false);
  useEffect(() => {
    if (loading || animatedRef.current || !gridRef.current) return;
    animatedRef.current = true;
    gsap.fromTo(
      gridRef.current.children,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        stagger: 0.03,
        ease: "back.out(1.4)",
        clearProps: "transform,opacity",
      }
    );
  }, [loading]);

  function openLetter(letterChar: string, word?: string) {
    const path = ENGLISH_UPPERCASE[letterChar];
    if (!path) return;
    setActive(path);
    speak(word ? `${letterChar} for ${word}` : letterChar);
    if (session?.user) {
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is tracing the alphabet",
        `Letter ${letterChar}${word ? ` for ${word}` : ""}`
      );
    }
  }

  // Persist each tracing attempt + reflect mastery in the grid the
  // moment the threshold is crossed.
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
      if (body.masteredLetters) {
        setMastered(new Set<string>(body.masteredLetters));
      }
    } catch {
      // Mastery sync is best-effort — failed network shouldn't block the kid.
    }
  }

  function jumpToNext() {
    if (!active) return;
    const idx = ENGLISH_ALPHABETS.findIndex((a) => a.letter === active.glyph);
    // Linear advance — always go to the next letter in the alphabet,
    // regardless of mastery. The kid wants A → B → C → … → Z, not "next
    // un-mastered" (which would skip letters and, once everything was
    // mastered, fall through to closing the modal — exactly what we
    // were getting reports about). The last letter (Z) is intercepted
    // by the page swapping onNext for a close-handler when isLast=true,
    // so the only way this function can hit the end is if `active` was
    // somehow not in the list.
    const next = ENGLISH_ALPHABETS[idx + 1];
    if (!next) return;
    const path = ENGLISH_UPPERCASE[next.letter];
    if (!path) return;
    setActive(path);
    speak(`${next.letter} for ${next.word}`);
  }

  // Count ONLY alphabet entries that are mastered. The `mastered` Set is
  // shared across every glyph the kid has ever traced (numbers, lowercase,
  // Urdu, …) — using `mastered.size` here would inflate the alphabet
  // progress bar with unrelated practice from the numbers page. Filter
  // to A-Z so the count reflects this page's grid 1:1.
  const masteredCount = ENGLISH_ALPHABETS.filter((a) =>
    mastered.has(a.letter)
  ).length;
  const total = ENGLISH_ALPHABETS.length;
  const progress = Math.round((masteredCount / total) * 100);
  // Position-based "last": when the kid is tracing Z, the modal CTA
  // should read "Finish" (closure on the last letter) instead of "Next"
  // and looping back to A. If earlier letters are still un-mastered the
  // kid sees them on the grid afterwards and can tap any to retry.
  const isLast = active
    ? ENGLISH_ALPHABETS[ENGLISH_ALPHABETS.length - 1].letter === active.glyph
    : false;

  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/learn"
          title="English Alphabets"
          subtitle={`${masteredCount}/${total} mastered · ${progress}%${
            progress === 100 ? " · All done!" : ""
          }`}
          icon={<Sparkles className="text-[#FFD93D]" />}
        />

        {/* Progress bar */}
        <div className="mt-4 mb-6 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
            }}
          />
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3 sm:gap-4"
        >
          {ENGLISH_ALPHABETS.map((item) => {
            const isMastered = mastered.has(item.letter);
            return (
              <button
                key={item.letter}
                onClick={() => openLetter(item.letter, item.word)}
                className={`relative aspect-square bg-white rounded-2xl shadow-sm flex flex-col items-center justify-center gap-1 transition-all hover:-translate-y-1 active:scale-95 ${
                  isMastered
                    ? "border-2 border-green-400"
                    : "border-2 border-transparent hover:border-[#FFD93D]"
                }`}
              >
                {isMastered && (
                  <div
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-sm"
                    aria-label="Mastered"
                  >
                    <Check size={14} className="text-white" />
                  </div>
                )}
                <span
                  className="text-3xl sm:text-4xl md:text-5xl font-black"
                  style={{ color: item.color }}
                >
                  {item.letter}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-[#707070] truncate max-w-[90%]">
                  {item.word}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <TraceLetterModal
        letter={active}
        mastered={active ? mastered.has(active.glyph) : false}
        onClose={() => setActive(null)}
        onNext={isLast ? () => setActive(null) : jumpToNext}
        onAttempt={recordAttempt}
        noun="letter"
        isLast={isLast}
      />
    </div>
  );
}
