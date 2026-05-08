"use client";

import { useEffect, useRef, useState } from "react";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { Hash, Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import TraceLetterModal from "@/components/learn/TraceLetterModal";
import RowCompleteCelebration from "@/components/learn/RowCompleteCelebration";
import { DIGITS } from "@/lib/learn/letter-paths/numbers";
import type { LetterPath } from "@/lib/learn/letter-paths/english";
import type { TraceScore } from "@/lib/learn/path-matching";

// Tuned for ≥3:1 contrast on white. 4 / 7 / 9 used to be pale yellow,
// mint, and light teal respectively (1.1–1.6:1) — barely visible.
// Replacements are deeper but stay in the same colour family.
const NUMBERS = [
  { val: "0", word: "Zero", color: "#A0A0A0", items: "" },
  { val: "1", word: "One", color: "#FF6B6B", items: "🍎" },
  { val: "2", word: "Two", color: "#4D96FF", items: "⚽⚽" },
  { val: "3", word: "Three", color: "#6BCB77", items: "🐱🐱🐱" },
  { val: "4", word: "Four", color: "#DAA520", items: "🚗🚗🚗🚗" },
  { val: "5", word: "Five", color: "#6C5CE7", items: "🤚🤚🤚🤚🤚" },
  { val: "6", word: "Six", color: "#FD72AF", items: "🍦🍦🍦🍦🍦🍦" },
  { val: "7", word: "Seven", color: "#16A34A", items: "🌈🌈🌈🌈🌈🌈🌈" },
  { val: "8", word: "Eight", color: "#FF8C94", items: "🦋🦋🦋🦋🦋🦋🦋🦋" },
  { val: "9", word: "Nine", color: "#0EA5E9", items: "⭐⭐⭐⭐⭐⭐⭐⭐⭐" },
];

export default function NumbersPage() {
  const { data: session } = useSession();
  const [active, setActive] = useState<LetterPath | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [justMastered, setJustMastered] = useState<string | null>(null);
  const [rowComplete, setRowComplete] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setMastered(new Set<string>(data.masteredLetters || []));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // First-mount entrance only — re-running on every mastery update was
  // flashing the grid back to opacity:0 and reading as a vibrating bar.
  const animatedRef = useRef(false);
  useEffect(() => {
    if (loading || animatedRef.current || !gridRef.current) return;
    animatedRef.current = true;
    gsap.fromTo(
      gridRef.current.children,
      { y: 30, opacity: 0, scale: 0.85 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.5,
        stagger: 0.05,
        ease: "back.out(1.5)",
        clearProps: "transform,opacity",
      }
    );
  }, [loading]);

  // 10/10 row-complete celebration. Fires once when the just-mastered
  // glyph is a digit AND every digit is now mastered.
  useEffect(() => {
    if (!justMastered) return;
    if (!NUMBERS.some((n) => n.val === justMastered)) return;
    const allDone = NUMBERS.every((n) => mastered.has(n.val));
    if (allDone) setRowComplete(true);
  }, [justMastered, mastered]);

  function openNumber(val: string, word: string) {
    const path = DIGITS[val];
    if (!path) return;
    setActive(path);
    speak(word);
    if (session?.user) {
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is tracing numbers",
        `Number ${val} — ${word}`
      );
    }
  }

  async function recordAttempt(result: TraceScore) {
    if (!active) return;
    setJustMastered(null);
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
      if (body.justMastered && body.glyph) {
        setJustMastered(String(body.glyph));
      }
    } catch {}
  }

  function jumpToNext() {
    if (!active) return;
    const idx = NUMBERS.findIndex((n) => n.val === active.glyph);
    // Linear advance — 0 → 1 → 2 → … → 9, regardless of mastery. The
    // last digit (9) is intercepted by the page swapping onNext for a
    // close-handler when isLast=true, so the Finish button is the only
    // way to "end" the journey. Skipping mastered digits used to fall
    // through to closing the modal once the kid had a few greens, which
    // surprised them — they expected linear stepping.
    const next = NUMBERS[idx + 1];
    if (!next) return;
    const path = DIGITS[next.val];
    if (!path) return;
    setActive(path);
    speak(next.word);
  }

  const masteredCount = NUMBERS.filter((n) => mastered.has(n.val)).length;
  const total = NUMBERS.length;
  const progress = Math.round((masteredCount / total) * 100);
  // Position-based "last", not mastery-based — when the kid is on 9
  // they should always see "Finish" (closure), even if 5 is still
  // un-mastered. They can tap any unfinished card afterwards.
  const isLast = active ? NUMBERS[NUMBERS.length - 1].val === active.glyph : false;

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/learn"
          title="Magic Numbers"
          subtitle={`${masteredCount}/${total} mastered · ${progress}%${
            progress === 100 ? " · All done!" : ""
          }`}
          icon={<Hash className="text-green-500" />}
        />

        <div className="mt-4 mb-6 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #34D399 0%, #10B981 50%, #059669 100%)",
            }}
          />
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 sm:gap-5"
        >
          {NUMBERS.map((n) => {
            const isMastered = mastered.has(n.val);
            return (
              <button
                key={n.val}
                onClick={() => openNumber(n.val, n.word)}
                className={`relative aspect-square bg-white rounded-3xl shadow-sm flex flex-col items-center justify-center transition-all hover:-translate-y-1 active:scale-95 ${
                  isMastered
                    ? "border-2 border-green-400"
                    : "border-2 border-transparent hover:border-green-300"
                }`}
              >
                {isMastered && (
                  <div
                    className="absolute top-2 right-2 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center shadow-sm"
                    aria-label="Mastered"
                  >
                    <Check size={16} className="text-white" />
                  </div>
                )}
                <span
                  className="text-5xl sm:text-6xl md:text-7xl font-black mb-1"
                  style={{ color: n.color }}
                >
                  {n.val}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#707070]">
                  {n.word}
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
        noun="number"
        isLast={isLast}
        justMastered={
          active && justMastered === active.glyph ? justMastered : null
        }
      />
      <RowCompleteCelebration
        open={rowComplete}
        groupName="Magic Numbers"
        count={NUMBERS.length}
        noun="number"
        onClose={() => setRowComplete(false)}
      />
    </div>
  );
}
