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
import RowCompleteCelebration from "@/components/learn/RowCompleteCelebration";
import {
  ENGLISH_UPPERCASE,
  ENGLISH_LOWERCASE,
  UPPERCASE_LIST,
  LOWERCASE_LIST,
  type LetterPath,
} from "@/lib/learn/letter-paths/english";
import type { TraceScore } from "@/lib/learn/path-matching";

// LetterPath (in `lib/learn/letter-paths/english.ts`) is the single
// source of truth for what each letter "is for" — used both as the
// trace modal's title and as TTS audio. The grid card noun is now
// derived from the SAME `exampleWord`, so the kid sees the same word
// on the card, hears the same word read aloud, and reads the same
// word inside the trace modal. The previous duplicate `word` field
// in `lib/constants/alphabets.ts` had drifted (K card said "Kite"
// while audio said "Key", H said "Horse" while modal showed "Hat",
// and a dozen others). Color stays in the constants file because
// that's the only thing it uniquely owned.
const COLOR_BY_LETTER: Record<string, string> = Object.fromEntries(
  ENGLISH_ALPHABETS.map((a) => [a.letter, a.color]),
);

/** Pull "Apple" out of "A is for Apple" — match is case-insensitive. */
function exampleNoun(exampleWord: string | undefined): string {
  if (!exampleWord) return "";
  const m = exampleWord.match(/is for (.+)$/i);
  return (m ? m[1] : exampleWord).trim();
}

type LetterCase = "upper" | "lower";

export default function EnglishAlphabetPage() {
  const { data: session } = useSession();
  const [active, setActive] = useState<LetterPath | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  // Set to the glyph the kid JUST mastered on the latest attempt — gates
  // the sticker drop-in celebration in TraceFeedback. Cleared whenever
  // the modal moves to a new letter or a new attempt starts.
  const [justMastered, setJustMastered] = useState<string | null>(null);
  // Capital A-Z vs Small a-z. Switching closes any open trace modal so
  // the kid doesn't end up tracing a glyph that isn't in the new grid.
  const [letterCase, setLetterCase] = useState<LetterCase>("upper");
  // Set to the group name when the kid masters the LAST glyph in the
  // active tab — drives the full-row celebration overlay. Cleared when
  // the kid dismisses the celebration.
  const [rowCompleteName, setRowCompleteName] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const list = letterCase === "upper" ? UPPERCASE_LIST : LOWERCASE_LIST;
  const pathMap =
    letterCase === "upper" ? ENGLISH_UPPERCASE : ENGLISH_LOWERCASE;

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

  // Card entrance animation. Two-effect pattern so it runs once on
  // first mount AND once each time the kid switches the Capital/Small
  // tab — without re-firing on every mastery update (the original
  // "vibrating line" bug). Reset effect is declared first so it runs
  // before the animation effect on the same render.
  const animatedRef = useRef(false);
  useEffect(() => {
    animatedRef.current = false;
  }, [letterCase]);

  // Detect "row just got completed" — the just-mastered glyph belongs
  // to the active list AND every glyph in that list is now mastered.
  // Gating on `justMastered` (rather than `mastered.size`) makes this
  // fire EXACTLY once: the moment of crossing 25→26. Switching tabs
  // afterwards won't re-trigger because justMastered would no longer
  // belong to the new active list.
  useEffect(() => {
    if (!justMastered) return;
    if (!list.some((p) => p.glyph === justMastered)) return;
    const allDone = list.every((p) => mastered.has(p.glyph));
    if (allDone) {
      setRowCompleteName(
        letterCase === "upper" ? "Capital Letters" : "Small Letters",
      );
    }
  }, [justMastered, mastered, list, letterCase]);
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
  }, [loading, letterCase]);

  function openLetter(path: LetterPath) {
    setActive(path);
    // Speak the EXACT phrase that the trace modal displays as its
    // title — guarantees what the kid hears matches what they see.
    speak(path.exampleWord || path.glyph);
    if (session?.user) {
      const noun = exampleNoun(path.exampleWord);
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is tracing the alphabet",
        `Letter ${path.glyph}${noun ? ` for ${noun}` : ""}`,
      );
    }
  }

  // Persist each tracing attempt + reflect mastery in the grid the
  // moment the threshold is crossed.
  async function recordAttempt(result: TraceScore) {
    if (!active) return;
    // Reset the sticker celebration before the network roundtrip so a
    // back-to-back attempt on the same glyph doesn't inherit a stale
    // "justMastered" flag from the previous response.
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
    } catch {
      // Mastery sync is best-effort — failed network shouldn't block the kid.
    }
  }

  function jumpToNext() {
    if (!active) return;
    // Walk the active list (Capital or Small) — kid stays in their
    // chosen tab as they advance. Last letter is intercepted by the
    // page swapping onNext for a close-handler when isLast=true.
    const idx = list.findIndex((p) => p.glyph === active.glyph);
    const next = list[idx + 1];
    if (!next) return;
    setActive(next);
    speak(next.exampleWord || next.glyph);
  }

  // Count ONLY entries from the ACTIVE tab that are mastered. The
  // `mastered` Set is shared across every glyph the kid has ever
  // traced (numbers, the other case, Urdu, …) — filtering to `list`
  // gives a clean per-tab progress bar.
  const masteredCount = list.filter((p) => mastered.has(p.glyph)).length;
  const total = list.length;
  const progress = Math.round((masteredCount / total) * 100);
  // Position-based "last": when the kid is tracing Z (or z), the modal
  // CTA should read "Finish" instead of "Next".
  const isLast = active
    ? list[list.length - 1].glyph === active.glyph
    : false;

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/learn"
          title="English Alphabets"
          subtitle={`${masteredCount}/${total} mastered · ${progress}%${
            progress === 100 ? " · All done!" : ""
          }`}
          icon={<Sparkles className="text-[#FFD93D]" />}
        />

        {/* Capital / Small case toggle. The two grids are different
            sets that share the same mastery store, so the count above
            and the progress bar below both react to the active tab. */}
        <div
          className="mt-4 inline-flex items-center gap-1 bg-[#F4ECDA]/70 p-1 rounded-2xl border border-[#F4ECDA] backdrop-blur-sm"
          role="tablist"
          aria-label="Alphabet case"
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
                onClick={() => {
                  if (letterCase === key) return;
                  setLetterCase(key);
                  // Drop any in-flight modal so the kid doesn't get
                  // stuck on a glyph that's no longer in the visible
                  // grid (e.g. open A, switch to lower → modal would
                  // still show A but Next would jump to "b").
                  setActive(null);
                  setJustMastered(null);
                }}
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
          {list.map((path) => {
            const isMastered = mastered.has(path.glyph);
            const noun = exampleNoun(path.exampleWord);
            const color =
              COLOR_BY_LETTER[path.glyph.toUpperCase()] || "#3D3548";
            return (
              <button
                key={path.glyph}
                onClick={() => openLetter(path)}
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
                  style={{ color }}
                >
                  {path.glyph}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-[#707070] truncate max-w-[90%]">
                  {noun}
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
        // Only surface the celebration for the CURRENT glyph — switching
        // letters via Next clears it via the modal's own letter-change
        // effect, but this guard prevents a flash on the new glyph if
        // state updates race.
        justMastered={
          active && justMastered === active.glyph ? justMastered : null
        }
      />
      <RowCompleteCelebration
        open={rowCompleteName !== null}
        groupName={rowCompleteName ?? ""}
        count={list.length}
        noun="letter"
        onClose={() => setRowCompleteName(null)}
      />
    </div>
  );
}
