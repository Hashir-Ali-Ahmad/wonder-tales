"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Home,
  RefreshCcw,
  Sparkles,
  ScanFace,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { ENGLISH_ALPHABETS } from "@/lib/constants/alphabets";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playChime, playFanfare, playBoop } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";

const PAIR_COUNT = 6; // 6 pairs = 12 cards in a 4×3 grid

const COLOR_BY_LETTER: Record<string, string> = Object.fromEntries(
  ENGLISH_ALPHABETS.map((a) => [a.letter, a.color]),
);

interface MatchCard {
  /** Stable id so React keys don't shift when state updates. */
  id: string;
  letter: string;
  /** "upper" or "lower" — pair partners share their UPPERCASE letter. */
  kind: "upper" | "lower";
  /** Mastery glyph used to find the pair partner ("A" matches with both
   *  "A" and "a" — partner = same letter, different kind). */
  pairKey: string;
  matched: boolean;
  flipped: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildBoard(): MatchCard[] {
  const letters = shuffle(ENGLISH_ALPHABETS).slice(0, PAIR_COUNT);
  const cards: MatchCard[] = [];
  for (const item of letters) {
    cards.push({
      id: `${item.letter}-upper`,
      letter: item.letter,
      kind: "upper",
      pairKey: item.letter,
      matched: false,
      flipped: false,
    });
    cards.push({
      id: `${item.letter}-lower`,
      letter: item.letter.toLowerCase(),
      kind: "lower",
      pairKey: item.letter,
      matched: false,
      flipped: false,
    });
  }
  return shuffle(cards);
}

/**
 * Memory-pair game for case matching. Kid taps cards to flip them and
 * matches uppercase with their lowercase partner (A ↔ a, B ↔ b, …). 6
 * pairs per round = 12 cards in a 4×3 grid — bite-size for KG/Class 1
 * working memory while still feeling like a real game.
 */
export default function CaseMatchPage() {
  const [board, setBoard] = useState<MatchCard[]>(() => buildBoard());
  const [picked, setPicked] = useState<string[]>([]); // ids of the two flipped cards mid-comparison
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const lockRef = useRef(false);
  const loggedRef = useRef(false);

  const matchedCount = useMemo(
    () => board.filter((c) => c.matched).length / 2,
    [board],
  );

  // Win detection — all pairs matched.
  useEffect(() => {
    if (matchedCount === PAIR_COUNT && !done) {
      setDone(true);
      const calm =
        typeof document !== "undefined" &&
        document.body.classList.contains("calm-mode");
      if (!calm) playFanfare();
    }
  }, [matchedCount, done]);

  // Log to learningHistory once per round so the parent sees it.
  useEffect(() => {
    if (!done || loggedRef.current) return;
    loggedRef.current = true;
    fetch("/api/child/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        xp: Math.max(5, (PAIR_COUNT * 12 - moves) * 2),
        type: "case_match",
        itemId: "case-match-round",
      }),
    }).catch(() => {});
  }, [done, moves]);

  function flipCard(id: string) {
    if (lockRef.current) return;
    const card = board.find((c) => c.id === id);
    if (!card || card.matched || card.flipped) return;

    // Speak the letter so case matching is multi-sensory — kid hears
    // the name as they reveal each card.
    speak(card.letter, null, "en-US");

    const nextBoard = board.map((c) =>
      c.id === id ? { ...c, flipped: true } : c,
    );
    setBoard(nextBoard);
    const nextPicked = [...picked, id];

    if (nextPicked.length === 1) {
      setPicked(nextPicked);
      return;
    }

    // Two cards flipped — check for a pair.
    setPicked(nextPicked);
    setMoves((m) => m + 1);
    const [aId, bId] = nextPicked;
    const a = nextBoard.find((c) => c.id === aId)!;
    const b = nextBoard.find((c) => c.id === bId)!;
    const isMatch = a.pairKey === b.pairKey && a.kind !== b.kind;

    if (isMatch) {
      // Lock briefly so the kid registers the match before the next pick.
      lockRef.current = true;
      playChime();
      setTimeout(() => {
        setBoard((prev) =>
          prev.map((c) =>
            c.id === aId || c.id === bId
              ? { ...c, matched: true, flipped: true }
              : c,
          ),
        );
        setPicked([]);
        lockRef.current = false;
      }, 350);
    } else {
      // Mis-match — flip both back after a beat so the kid memorises.
      lockRef.current = true;
      playBoop();
      setTimeout(() => {
        setBoard((prev) =>
          prev.map((c) =>
            c.id === aId || c.id === bId ? { ...c, flipped: false } : c,
          ),
        );
        setPicked([]);
        lockRef.current = false;
      }, 900);
    }
  }

  function newRound() {
    setBoard(buildBoard());
    setPicked([]);
    setMoves(0);
    setDone(false);
    loggedRef.current = false;
  }

  return (
    // overflow-hidden + h-full so the grid fits inside 100 vh on every
    // screen instead of triggering page-level scroll. The board itself
    // recalibrates per breakpoint via grid-cols + aspect ratio so 12
    // cards always lay out in 2-3 rows max.
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-4 md:p-6 flex flex-col">
      <div className="max-w-5xl mx-auto w-full flex-shrink-0">
        <PageHeader
          backHref="/child/learn"
          title="Match the Pairs"
          subtitle={
            done
              ? `All ${PAIR_COUNT} pairs in ${moves} moves!`
              : `Find the matching big and small letters · ${matchedCount}/${PAIR_COUNT}`
          }
          icon={<ScanFace className="text-[#7C3AED]" />}
        />

        {!done && (
          <div className="mt-2 mb-3 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-[#707070]">
              Moves: {moves}
            </span>
            <button
              onClick={newRound}
              className="inline-flex items-center gap-1.5 bg-white border-2 border-[#E5E5E5] hover:border-[#7C3AED] text-[#3D3548] px-3 py-1.5 rounded-2xl font-black text-xs shadow-sm active:scale-95 transition-all"
            >
              <RefreshCcw size={14} /> New round
            </button>
          </div>
        )}
      </div>

      {!done && (
        // Responsive grid that FILLS the available vertical space
        // instead of stacking aspect-square cards. We use explicit
        // grid-rows-* + grid-template-rows minmax(0,1fr) (via h-full
        // on the grid + min-h-0 on the parent) so cells split the
        // container height equally — no overflow possible.
        //
        // Per-breakpoint shape:
        //   • phones  (<640px): 3 × 4 — cards lean tall (~120×140 px)
        //   • tablets (640-1024): 4 × 3 — cards close to square (~180×190 px)
        //   • desktop (≥1024): 6 × 2 — wide tabletop layout (~150×280 px)
        // The cards never look perfectly square but they never get
        // clipped either, which is the right trade for a memory game
        // where the GLYPH is the only thing the kid actually sees.
        <div className="flex-1 min-h-0 max-w-5xl mx-auto w-full overflow-hidden">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 grid-rows-4 sm:grid-rows-3 lg:grid-rows-2 gap-2 sm:gap-3 h-full">
            {board.map((card) => {
              const color =
                COLOR_BY_LETTER[card.letter.toUpperCase()] || "#3D3548";
              const showFace = card.flipped || card.matched;
              return (
                <button
                  key={card.id}
                  onClick={() => flipCard(card.id)}
                  disabled={card.flipped || card.matched || lockRef.current}
                  aria-label={
                    showFace ? `Letter ${card.letter}` : "Hidden card"
                  }
                  className={`relative rounded-2xl border-2 flex items-center justify-center font-black text-3xl sm:text-4xl md:text-5xl active:scale-95 transition-all min-h-0 ${
                    card.matched
                      ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                      : showFace
                        ? "border-[#FFD93D] bg-white"
                        : "border-[#E5E5E5]"
                  }`}
                  style={{
                    background: showFace
                      ? card.matched
                        ? "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)"
                        : "white"
                      : "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
                    color: showFace ? color : "transparent",
                  }}
                >
                  {showFace ? (
                    card.letter
                  ) : (
                    <Sparkles className="text-white/70" size={20} />
                  )}
                  {card.matched && (
                    <span
                      className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500 flex items-center justify-center text-white shadow"
                      aria-hidden
                    >
                      <Check size={12} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {done && (
        <div className="flex-1 min-h-0 max-w-xl mx-auto w-full flex items-center justify-center px-2">
          <div
            className="relative w-full p-6 sm:p-8 rounded-3xl text-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
              border: "1px solid rgba(255, 255, 255, 0.7)",
              boxShadow: "0 24px 60px -16px rgba(45, 67, 86, 0.25)",
            }}
          >
            <ConfettiBurst trigger duration={3500} />
            <div className="flex flex-col items-center gap-3">
              <div data-calm-hide>
                <WonderOwl size={84} mood="celebrating" />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest">
                <Sparkles size={10} className="text-[#D9536C]" />
                All matched
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548]">
                {moves <= PAIR_COUNT + 2
                  ? "Mind like a steel trap!"
                  : moves <= PAIR_COUNT * 2
                    ? "Beautifully done!"
                    : "Nice work!"}
              </h2>
              <p className="text-sm sm:text-base font-bold text-[#707070]">
                {PAIR_COUNT} pairs in <strong>{moves}</strong> moves
              </p>

              {/* Column-stacked buttons + shared pink section-escape. */}
              <div className="flex flex-col gap-2 mt-3 w-full">
                <button
                  onClick={newRound}
                  className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all"
                  style={{
                    background:
                      "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
                    boxShadow:
                      "0 10px 26px -8px rgba(124,58,237,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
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
