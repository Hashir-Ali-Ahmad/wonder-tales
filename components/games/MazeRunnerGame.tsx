"use client";

/**
 * Maze Runner — §4.3 mini-game reward.
 *
 * Pure-arcade fun: drag Wonder Owl through a maze, collect stars, reach
 * the goal. Three levels of increasing branchiness. No curriculum
 * tie-in — this is the "carrot" reward §4.3 describes.
 *
 * Inputs (all three active simultaneously):
 *   • Arrow keys / WASD — move one tile per press
 *   • Touch d-pad at the bottom — tap a direction to step
 *   • Swipe gestures on the maze itself — fling in a direction
 *
 * Visuals: walls are dark stone tiles, paths are warm cream, stars are
 * golden coins, the goal is a bright flag tile. Wonder Owl sits on the
 * current tile, scaled to the cell size. Movement is animated with a
 * 140 ms transition.
 *
 * Engine note: no RAF loop here — the game is turn-based (each input
 * = one tile step). Just React state + CSS transitions.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft as IconBack,
  Trophy,
  RefreshCcw,
  Home,
  Star as StarIcon,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { useJuice, ComboMeter } from "@/components/juice";
import { playChime, playClick, playFanfare } from "@/lib/sounds";
import {
  MAZES,
  countStars,
  findChar,
  isWalkable,
} from "@/lib/games/mazes";

type Phase = "ready" | "playing" | "won" | "levelDone";
type Dir = "up" | "down" | "left" | "right";

interface OwlPos {
  x: number;
  y: number;
}

export default function MazeRunnerGame() {
  const { recordCorrect, resetCombo } = useJuice();

  const [phase, setPhase] = useState<Phase>("ready");
  const [levelIdx, setLevelIdx] = useState(0);
  /** Current maze rows as a mutable working copy — stars get removed as
   *  they're collected so we don't need a separate collected set. */
  const [rows, setRows] = useState<string[]>([]);
  const [owl, setOwl] = useState<OwlPos>({ x: 0, y: 0 });
  const [collected, setCollected] = useState(0);
  const [totalStars, setTotalStars] = useState(0);
  /** Direction the owl is facing — used to flip the mascot left/right. */
  const [facing, setFacing] = useState<Dir>("right");

  const rowsRef = useRef(rows);
  const owlRef = useRef(owl);
  const phaseRef = useRef(phase);
  useEffect(() => { rowsRef.current = rows; }, [rows]);
  useEffect(() => { owlRef.current = owl; }, [owl]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  /** Load a level — fresh rows, owl at start position, star counters. */
  const loadLevel = useCallback((idx: number) => {
    const def = MAZES[idx];
    if (!def) return;
    const working = def.rows.map((r) => r.replace("O", " "));
    const start = findChar(def.rows, "O") ?? { x: 1, y: 1 };
    setRows(working);
    setOwl({ x: start.x, y: start.y });
    setCollected(0);
    setTotalStars(countStars(def.rows));
    setFacing("right");
    setPhase("playing");
    resetCombo();
  }, [resetCombo]);

  const startRun = useCallback(() => {
    setLevelIdx(0);
    loadLevel(0);
  }, [loadLevel]);

  const goNextLevel = useCallback(() => {
    const next = levelIdx + 1;
    if (next >= MAZES.length) {
      setPhase("won");
      playFanfare();
      return;
    }
    setLevelIdx(next);
    loadLevel(next);
  }, [levelIdx, loadLevel]);

  /** Attempt to step the owl one tile in `dir`. Handles wall block,
   *  star pick-up, goal arrival. */
  const step = useCallback((dir: Dir) => {
    if (phaseRef.current !== "playing") return;
    const current = owlRef.current;
    const r = rowsRef.current;
    let { x, y } = current;
    if (dir === "up") y -= 1;
    if (dir === "down") y += 1;
    if (dir === "left") x -= 1;
    if (dir === "right") x += 1;
    if (dir === "left" || dir === "right") setFacing(dir);
    if (!isWalkable(r, x, y)) {
      playClick();
      return;
    }
    const ch = r[y][x];
    if (ch === "*") {
      // Collect the star — splice the row to replace * with space.
      const updated = r.slice();
      updated[y] = updated[y].slice(0, x) + " " + updated[y].slice(x + 1);
      setRows(updated);
      setCollected((c) => c + 1);
      playChime();
      recordCorrect({ color: "#FFD93D" });
    } else if (ch === "G") {
      playFanfare();
      setOwl({ x, y });
      setPhase("levelDone");
      return;
    }
    setOwl({ x, y });
  }, [recordCorrect]);

  // Keyboard input.
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") step("up");
      else if (k === "ArrowDown" || k === "s" || k === "S") step("down");
      else if (k === "ArrowLeft" || k === "a" || k === "A") step("left");
      else if (k === "ArrowRight" || k === "d" || k === "D") step("right");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, step]);

  // Maze sizing — the grid container is the smaller of (viewport - top
  // bar) and (viewport - d-pad). We compute the cell size as a CSS var.
  const gridCols = rows[0]?.length ?? 0;
  const gridRows = rows.length;

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #FEF3C7 0%, #FCE7F3 60%, #DDD6FE 100%)",
        height: "100dvh",
        width: "100vw",
      }}
    >
      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 z-30 flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2"
        style={{ paddingTop: "max(8px, env(safe-area-inset-top, 8px))" }}
      >
        <Link
          href="/child/games"
          aria-label="Back to games"
          className="bg-white/85 backdrop-blur p-2 rounded-full shadow active:scale-95 text-[#3D3548] flex-shrink-0"
        >
          <IconBack size={18} aria-hidden />
        </Link>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 shadow font-black text-xs text-[#3D3548] flex-shrink-0">
          <StarIcon
            size={13}
            fill="#FFD93D"
            stroke="#F59E0B"
            strokeWidth={2}
            aria-hidden
          />
          <span className="tabular-nums">
            {collected} / {totalStars}
          </span>
        </span>

        {phase === "playing" && (
          <span className="px-2.5 py-1 rounded-full bg-white/85 shadow font-black text-xs text-[#3D3548] tabular-nums flex-shrink-0">
            Lv {levelIdx + 1} / {MAZES.length}
          </span>
        )}

        <div className="flex-1" />
        <ComboMeter color="#7C3AED" />
      </div>

      {/* Maze grid + swipe layer */}
      <SwipeArena onSwipe={step} disabled={phase !== "playing"}>
        <div
          className="absolute left-1/2 -translate-x-1/2 z-10"
          style={{
            top: "clamp(56px, 11vh, 80px)",
            // The grid sizes itself; we constrain via CSS clamp so it
            // never overflows the dpad area below.
            width: "min(94vw, calc((100dvh - 220px) * (var(--cols, 9) / var(--rows, 11))))",
            // Expose grid dims as CSS vars to drive the cell-size math.
            ["--cols" as string]: String(gridCols || 9),
            ["--rows" as string]: String(gridRows || 11),
          }}
        >
          <div
            className="grid relative rounded-2xl overflow-hidden shadow-xl"
            style={{
              // minmax(0, 1fr) — without the `0` minimum, a cell that
              // holds the star icon or 🏁 flag would refuse to shrink
              // below its content width and the whole grid would
              // visibly resize the instant a star was collected (and
              // the cell could no longer demand that extra width).
              gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
              gridAutoRows: `minmax(0, 1fr)`,
              aspectRatio: `${gridCols} / ${gridRows}`,
              background: "#FFFBEB",
              border: "3px solid #4D455D",
            }}
          >
            {rows.map((row, y) =>
              row.split("").map((ch, x) => {
                const isWall = ch === "#";
                const isStar = ch === "*";
                const isGoal = ch === "G";
                return (
                  <div
                    key={`${x}-${y}`}
                    aria-hidden
                    className="flex items-center justify-center"
                    style={{
                      background: isWall ? "#3D3548" : "transparent",
                      boxShadow: isWall
                        ? "inset 0 0 0 1px rgba(255,255,255,0.08)"
                        : "none",
                      // Path tiles get a subtle inner shadow ring so
                      // the cell boundaries stay readable next to walls.
                      ...(!isWall && {
                        boxShadow:
                          "inset 0 0 0 1px rgba(77,69,72,0.08)",
                      }),
                      // Constrain content so neither the star icon nor
                      // the 🏁 emoji can push the cell wider than its
                      // grid track. With minmax(0,1fr) on the parent
                      // this also stops the grid from reflowing on
                      // collection.
                      minWidth: 0,
                      minHeight: 0,
                      overflow: "hidden",
                    }}
                  >
                    {isStar && (
                      <StarIcon
                        size={14}
                        fill="#FFD93D"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        style={{
                          width: "60%",
                          height: "60%",
                          filter: "drop-shadow(0 0 4px rgba(245,158,11,0.6))",
                        }}
                      />
                    )}
                    {isGoal && (
                      <span
                        style={{
                          fontSize: "clamp(14px, 3.4vw, 20px)",
                          lineHeight: 1,
                          filter:
                            "drop-shadow(0 0 6px rgba(16,185,129,0.55))",
                        }}
                      >
                        🏁
                      </span>
                    )}
                  </div>
                );
              }),
            )}

            {/* Owl — absolutely positioned over the grid, animated via
                CSS transition on left/top. The wrapper sits exactly on
                one cell. Inside we paint a soft circular "rug" that
                fills the cell so the kid clearly sees which tile the
                owl occupies — without it, the asymmetric WonderOwl
                SVG (character offset left in its viewBox) reads as
                "the owl is leaning onto the wall next door". */}
            <div
              className="absolute flex items-center justify-center pointer-events-none"
              style={{
                left: `${(owl.x / gridCols) * 100}%`,
                top: `${(owl.y / gridRows) * 100}%`,
                width: `${100 / gridCols}%`,
                height: `${100 / gridRows}%`,
                transition: "left 140ms ease-out, top 140ms ease-out",
                zIndex: 5,
              }}
            >
              {/* Tile rug — a warm rounded square that fills almost the
                  full cell so the kid clearly sees their square. Soft
                  inner glow + a thin coral border anchor it visually.
                  Square shape (not circle) makes "which cell am I in"
                  unambiguous to a child who reads the maze grid-first. */}
              <div
                aria-hidden
                style={{
                  position: "absolute",
                  inset: "10%",
                  borderRadius: "22%",
                  background:
                    "radial-gradient(circle, rgba(255,217,61,0.75) 0%, rgba(255,217,61,0.45) 70%, rgba(255,217,61,0.15) 100%)",
                  border: "2px solid rgba(233,100,121,0.55)",
                  boxShadow: "0 0 12px rgba(255,217,61,0.6)",
                }}
              />
              <div
                style={{
                  transform: facing === "left" ? "scaleX(-1)" : "none",
                  width: "70%",
                  height: "70%",
                  filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <WonderOwl mood="default" size={64} className="w-full h-full" />
              </div>
            </div>
          </div>
        </div>
      </SwipeArena>

      {/* D-pad at the bottom */}
      <DPad onPress={step} disabled={phase !== "playing"} />

      {phase === "ready" && <StartScreen onStart={startRun} />}

      {phase === "levelDone" && (
        <LevelDoneScreen
          level={levelIdx + 1}
          totalLevels={MAZES.length}
          collected={collected}
          totalStars={totalStars}
          onNext={goNextLevel}
          isFinal={levelIdx + 1 >= MAZES.length}
        />
      )}

      {phase === "won" && (
        <EndScreen
          title="You escaped!"
          subtitle={`All ${MAZES.length} mazes solved. Wonder is proud!`}
          color="#16A34A"
          accentEmoji="🏆"
          showTrophy
          onReplay={startRun}
        />
      )}
    </div>
  );
}

/* ───────── Swipe detection layer ───────── */

function SwipeArena({
  onSwipe,
  disabled,
  children,
}: {
  onSwipe: (d: Dir) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const startRef = useRef<{ x: number; y: number; t: number } | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    if (disabled) return;
    startRef.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  }
  function onPointerUp(e: React.PointerEvent) {
    const start = startRef.current;
    startRef.current = null;
    if (!start || disabled) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const MIN_SWIPE = 24;
    if (absX < MIN_SWIPE && absY < MIN_SWIPE) return;
    if (absX > absY) {
      onSwipe(dx > 0 ? "right" : "left");
    } else {
      onSwipe(dy > 0 ? "down" : "up");
    }
  }
  return (
    <div
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { startRef.current = null; }}
      style={{ touchAction: "none" }}
      className="absolute inset-0"
    >
      {children}
    </div>
  );
}

/* ───────── On-screen d-pad ───────── */

function DPad({
  onPress,
  disabled,
}: {
  onPress: (d: Dir) => void;
  disabled?: boolean;
}) {
  function btn(d: Dir, label: string, ch: string) {
    return (
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          if (!disabled) onPress(d);
        }}
        aria-label={label}
        disabled={disabled}
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/95 shadow-md font-black text-[#3D3548] text-2xl active:scale-90 disabled:opacity-40 transition-transform border-2 border-[#4D455D]/15"
        style={{ touchAction: "manipulation" }}
      >
        {ch}
      </button>
    );
  }
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1"
      style={{
        bottom: "max(10px, env(safe-area-inset-bottom, 10px))",
      }}
    >
      <div className="flex">{btn("up", "Move up", "▲")}</div>
      <div className="flex items-center gap-1">
        {btn("left", "Move left", "◀")}
        <div className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden />
        {btn("right", "Move right", "▶")}
      </div>
      <div className="flex">{btn("down", "Move down", "▼")}</div>
    </div>
  );
}

/* ───────── Modals ───────── */

function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(45,53,78,0.55)" }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-7 text-center shadow-2xl"
        style={{ border: "4px solid #7C3AED" }}
      >
        <div className="flex justify-center" aria-hidden>
          <WonderOwl mood="celebrating" size={84} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] mt-2">
          Maze Runner
        </h1>
        <p className="font-bold text-[#707070] mt-1 text-sm">
          Help Wonder reach the flag. Grab stars on the way!
        </p>
        <ul className="text-left text-xs sm:text-sm text-[#3D3548] mt-4 space-y-1.5 bg-[#FAF5FF] border border-[#C4B5FD] rounded-2xl p-3 sm:p-4">
          <li>📱 Tap the arrows OR swipe in any direction</li>
          <li>⌨️ Or use arrow keys / WASD on a keyboard</li>
          <li>⭐ Collect stars · 🏁 Reach the flag to finish</li>
        </ul>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-6 py-3 rounded-full font-black text-base shadow-lg active:scale-95 transition-transform"
        >
          Enter the Maze
        </button>
      </div>
    </div>
  );
}

function LevelDoneScreen({
  level,
  totalLevels,
  collected,
  totalStars,
  onNext,
  isFinal,
}: {
  level: number;
  totalLevels: number;
  collected: number;
  totalStars: number;
  onNext: () => void;
  isFinal: boolean;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(45,53,78,0.55)" }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-7 text-center shadow-2xl"
        style={{ border: "4px solid #16A34A" }}
      >
        <div className="text-5xl sm:text-6xl" aria-hidden>
          🏁
        </div>
        <h2 className="text-2xl sm:text-3xl font-black mt-2 text-[#15803D]">
          Maze {level} done!
        </h2>
        <p className="font-bold text-[#3D3548] mt-2 text-sm">
          {collected} of {totalStars} stars collected
          {collected === totalStars ? " · all of them! ⭐" : ""}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="mt-5 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-6 py-3 rounded-full font-black text-base shadow-lg active:scale-95 transition-transform"
        >
          {isFinal ? "Finish" : `Maze ${level + 1} of ${totalLevels} →`}
        </button>
      </div>
    </div>
  );
}

function EndScreen({
  title,
  subtitle,
  color,
  accentEmoji,
  onReplay,
  showTrophy,
}: {
  title: string;
  subtitle: string;
  color: string;
  accentEmoji: string;
  onReplay: () => void;
  showTrophy?: boolean;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(45,53,78,0.6)" }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-7 text-center shadow-2xl"
        style={{ border: `4px solid ${color}` }}
      >
        <div className="text-5xl sm:text-6xl" aria-hidden>
          {accentEmoji}
        </div>
        <h2 className="text-2xl sm:text-3xl font-black mt-2" style={{ color }}>
          {title}
        </h2>
        {showTrophy && (
          <Trophy size={26} className="mx-auto mt-2" style={{ color }} />
        )}
        <p className="font-bold text-[#3D3548] mt-2 text-sm sm:text-base">
          {subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 mt-5">
          <button
            type="button"
            onClick={onReplay}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-4 py-3 rounded-full font-black text-sm shadow active:scale-95"
          >
            <RefreshCcw size={16} aria-hidden /> Play again
          </button>
          <Link
            href="/child/games"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-4 py-3 rounded-full font-black text-sm shadow active:scale-95"
          >
            <Home size={16} aria-hidden /> Games
          </Link>
        </div>
      </div>
    </div>
  );
}
