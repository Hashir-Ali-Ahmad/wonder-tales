"use client";

/**
 * JuiceProvider — the cross-app "lovable" layer (extreme.md §2).
 *
 * Tracks combo state (consecutive correct answers across the kid's
 * session) + exposes one-shot triggers that the visual components
 * (OwlCompanion / StarRain / MysteryBox / ComboMeter) listen to.
 *
 * Modules call `recordCorrect()` and `recordWrong()` from their
 * "mark learnt" / "right answer" / "wrong answer" handlers, and the
 * juice layer takes care of:
 *   - Combo counter (resets on wrong)
 *   - Owl mood changes (random "celebrating" / "proud" reactions)
 *   - Star Rain particles every 5-correct combo
 *   - Mystery Box drop every 10-correct combo
 *   - Soft "uh-uh" feedback on wrong answers
 *
 * The provider is mounted ONCE near the top of the learn-pillar tree
 * (`app/child/learn/layout.tsx`) so combo persists across page
 * transitions within a single session. Combo resets on cold reload.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { OwlMood } from "@/components/Mascot";

// ─── Types ────────────────────────────────────────────────────────────

export interface JuiceCorrectOpts {
  /** Theme colour for tinted celebration effects (matches the calling
   *  module's card color). Defaults to a neutral gold. */
  color?: string;
}

interface OneShot {
  /** Monotonic id so listeners can dedupe / re-run effects per event. */
  id: number;
  color: string;
}

interface JuiceCtx {
  /** Current consecutive-correct streak. Resets to 0 on wrong answer. */
  combo: number;
  /** Total correct + total wrong over the lifetime of the session. */
  totalCorrect: number;
  totalWrong: number;
  /** Owl reaction state — feeds OwlCompanion. `null` = idle pose. */
  owlReaction: { id: number; mood: OwlMood } | null;
  /** One-shot star rain trigger (null when no rain is queued). */
  starRain: OneShot | null;
  /** One-shot mystery box trigger. */
  mysteryBox: OneShot | null;

  /** Record a correct answer. Updates combo + fires juice effects. */
  recordCorrect: (opts?: JuiceCorrectOpts) => void;
  /** Record a wrong answer. Resets combo + fires "try again" owl. */
  recordWrong: () => void;
  /** Manually reset combo (e.g. when changing modules). */
  resetCombo: () => void;
}

const Ctx = createContext<JuiceCtx | null>(null);

/** Returns the juice context. If the provider isn't mounted, all
 *  methods are no-ops so consumer modules can call them safely without
 *  blowing up. Used as a safety net for early imports / SSR. */
export function useJuice(): JuiceCtx {
  const ctx = useContext(Ctx);
  if (ctx) return ctx;
  return {
    combo: 0,
    totalCorrect: 0,
    totalWrong: 0,
    owlReaction: null,
    starRain: null,
    mysteryBox: null,
    recordCorrect: () => {},
    recordWrong: () => {},
    resetCombo: () => {},
  };
}

// ─── Provider ─────────────────────────────────────────────────────────

const CELEBRATING_MOODS: OwlMood[] = [
  "celebrating",
  "proud",
  "waving",
  "celebrating",
  "proud",
];

interface ProviderProps {
  children: ReactNode;
  /** Threshold for star-rain trigger (every N correct). Default 5. */
  starRainEvery?: number;
  /** Threshold for mystery-box trigger (every N correct). Default 10. */
  mysteryBoxEvery?: number;
}

export function JuiceProvider({
  children,
  starRainEvery = 5,
  mysteryBoxEvery = 10,
}: ProviderProps) {
  const [combo, setCombo] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);
  const [owlReaction, setOwlReaction] = useState<
    { id: number; mood: OwlMood } | null
  >(null);
  const [starRain, setStarRain] = useState<OneShot | null>(null);
  const [mysteryBox, setMysteryBox] = useState<OneShot | null>(null);

  // Monotonic event id — bumped per recordCorrect/recordWrong so
  // listeners can detect new events even when the mood/colour stays
  // the same.
  const idRef = useRef(0);

  // ─── Per-module combo scoping ───────────────────────────────────
  // Combo is meant to be a *within-module* streak ("you got 5 right
  // in a row on Sight Words!"), not a session-wide counter that
  // survives navigation. Watch the route — when the kid navigates
  // to a different module / hub, reset combo so the badge doesn't
  // bleed across pages where it doesn't make sense (e.g., showing
  // 🔥×15 on a hub where they aren't actively answering anything).
  //
  // We compare pathnames so within-page interactions (state changes,
  // chip toggles, re-renders) don't reset, but cross-page navigation
  // does. Initial mount is excluded.
  const pathname = usePathname();
  const lastPathnameRef = useRef<string | null>(null);
  useEffect(() => {
    if (lastPathnameRef.current === null) {
      lastPathnameRef.current = pathname;
      return;
    }
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      setCombo(0);
      // Clear any pending one-shots too so a star rain queued on the
      // previous module doesn't fire AFTER the kid navigated away.
      setStarRain(null);
      setMysteryBox(null);
      setOwlReaction(null);
    }
  }, [pathname]);

  const recordCorrect = useCallback(
    (opts?: JuiceCorrectOpts) => {
      const id = ++idRef.current;
      const color = opts?.color ?? "#FFD93D";
      const lastMood =
        CELEBRATING_MOODS[id % CELEBRATING_MOODS.length] ?? "celebrating";

      setCombo((prev) => {
        const next = prev + 1;
        // Star rain at every Nth, mystery box at every Mth. Mystery
        // box wins the visual priority — no double-celebrate.
        if (next > 0 && next % mysteryBoxEvery === 0) {
          setMysteryBox({ id, color });
        } else if (next > 0 && next % starRainEvery === 0) {
          setStarRain({ id, color });
        }
        return next;
      });
      setTotalCorrect((c) => c + 1);
      setOwlReaction({ id, mood: lastMood });
    },
    [starRainEvery, mysteryBoxEvery],
  );

  const recordWrong = useCallback(() => {
    const id = ++idRef.current;
    setCombo(0);
    setTotalWrong((c) => c + 1);
    // Quiet "try again" mood — owl looks gentle, not disappointed.
    setOwlReaction({ id, mood: "thinking" });
  }, []);

  const resetCombo = useCallback(() => setCombo(0), []);

  const value = useMemo<JuiceCtx>(
    () => ({
      combo,
      totalCorrect,
      totalWrong,
      owlReaction,
      starRain,
      mysteryBox,
      recordCorrect,
      recordWrong,
      resetCombo,
    }),
    [
      combo,
      totalCorrect,
      totalWrong,
      owlReaction,
      starRain,
      mysteryBox,
      recordCorrect,
      recordWrong,
      resetCombo,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
