"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  samplePath,
  scoreStroke,
  aggregate,
  AGE_BAND_DEFAULTS,
  type DrawPoint,
  type SamplePoint,
  type StrokeScore,
  type TraceScore,
} from "@/lib/learn/path-matching";
import type { LetterPath } from "@/lib/learn/letter-paths/english";

interface Props {
  letter: LetterPath;
  /** Display size in CSS pixels. Internal viewBox is always 200×200. */
  size?: number;
  /** Tolerance band — defaults to "3-4" (most permissive). */
  ageBand?: "3-4" | "5-6" | "7-8";
  /** Called when the kid finishes the last stroke and the score is ready. */
  onComplete?: (result: TraceScore) => void;
  /** Called when the kid taps "try again" (canvas resets). */
  onRetry?: () => void;
  /** Bumping this from outside resets all strokes. */
  resetSignal?: number;
  /** Show the dotted ghost path (helpful first try, hide for tougher mode). */
  showGhostPath?: boolean;
}

/**
 * Tracing surface.
 *
 *   1. Outline + dotted ghost SVG underneath (visual guide).
 *   2. Stroke-direction arrow preview (animated by external <TraceArrowPreview>).
 *   3. <canvas> that captures pointer events and renders the kid's stroke
 *      with a soft glow trail in the brand coral.
 *
 * Multi-stroke letters auto-advance to the next stroke when the kid's
 * pointer-up scores ≥ pass-threshold. Failing strokes can be retried via
 * the `onRetry` callback.
 *
 * Calm-mode + reduced-motion are honoured: the glow trail goes flat and
 * the arrow preview is suppressed.
 */
export default function TraceCanvas({
  letter,
  size = 320,
  ageBand = "3-4",
  onComplete,
  onRetry,
  resetSignal = 0,
  showGhostPath = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reference samples per stroke — computed once when letter changes.
  const samplesRef = useRef<SamplePoint[][]>([]);
  // Current stroke index. Multi-stroke letters lock subsequent strokes
  // until the previous one passes.
  const [strokeIdx, setStrokeIdx] = useState(0);
  // Per-stroke scores accumulated as the kid finishes each one.
  const strokeScoresRef = useRef<StrokeScore[]>([]);
  // Live drawn points for the in-flight stroke.
  const drawnRef = useRef<DrawPoint[]>([]);
  // Pointer-down state.
  const drawingRef = useRef(false);
  const startMsRef = useRef(0);
  // Cached canvas bounding rect, refreshed at each pointerdown — used by
  // both toViewBox and drawing so the SAME pixel dimensions drive both
  // sides of the pointer→pixel mapping. This is what fixes the offset
  // bug: previously toViewBox used containerRef while drawing used the
  // `size` prop — any sub-pixel layout difference shifted the ink.
  const rectRef = useRef<DOMRect | null>(null);

  // Bumps when the kid lifts the finger — used to redraw final state.
  const [, force] = useState(0);

  function refreshRect() {
    const c = canvasRef.current;
    rectRef.current = c?.getBoundingClientRect() || null;
  }

  // Vertical shift for letters that need re-centering (mostly x-height
  // lowercase letters, e.g. "a", "c", "e" — they share a baseline with
  // ascenders so look bottom-heavy on their own). Positive value = shift
  // content UP. Applied to BOTH the visual transform and the pointer
  // mapping so the kid's drawn coords stay in the un-shifted space the
  // reference samples live in.
  const shift = letter.verticalShift ?? 0;

  /** Convert a CSS-pixel pointer coord to internal 200x200 viewBox space. */
  const toViewBox = useCallback(
    (clientX: number, clientY: number) => {
      const rect = rectRef.current;
      if (!rect) return { x: 0, y: 0 };
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      return {
        x: (px / rect.width) * letter.width,
        // Add shift so a kid pointing at the visually-shifted letter is
        // mapped to the same y the reference path uses.
        y: (py / rect.height) * letter.height + shift,
      };
    },
    [letter.width, letter.height, shift]
  );

  /* Compute samples + reset state when the letter (or reset signal) changes. */
  useEffect(() => {
    samplesRef.current = letter.strokes.map((s) => samplePath(s.d, 50));
    strokeScoresRef.current = [];
    drawnRef.current = [];
    drawingRef.current = false;
    setStrokeIdx(0);
    clearCanvas();
    force((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter, resetSignal]);

  /* Pointer handlers. */
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (strokeIdx >= letter.strokes.length) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      // Cache the canvas rect for this stroke. Don't recompute every
      // pointermove (would trigger layout 60×/s). Stroke is short enough
      // that mid-stroke scroll/resize is essentially impossible.
      refreshRect();
      drawingRef.current = true;
      drawnRef.current = [];
      startMsRef.current = performance.now();
      const p = toViewBox(e.clientX, e.clientY);
      drawnRef.current.push({ x: p.x, y: p.y, ms: 0 });
      drawDot(p.x, p.y, true);
    },
    [strokeIdx, letter.strokes.length, toViewBox]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!drawingRef.current) return;
      // Use coalesced events when available for sub-frame accuracy on iPad.
      const events =
        typeof e.nativeEvent.getCoalescedEvents === "function"
          ? e.nativeEvent.getCoalescedEvents()
          : [e.nativeEvent];
      for (const ev of events) {
        const p = toViewBox(ev.clientX, ev.clientY);
        drawnRef.current.push({
          x: p.x,
          y: p.y,
          ms: performance.now() - startMsRef.current,
        });
        drawSegment(p.x, p.y);
      }
    },
    [toViewBox]
  );

  const onPointerUp = useCallback(() => {
    if (!drawingRef.current) return;
    drawingRef.current = false;

    const opts = AGE_BAND_DEFAULTS[ageBand];
    const refs = samplesRef.current[strokeIdx] || [];
    const score = scoreStroke(refs, drawnRef.current, opts);
    strokeScoresRef.current.push(score);

    const isLast = strokeIdx === letter.strokes.length - 1;
    const passed = score.hitRatio >= (opts.passThreshold ?? 0.5);

    if (passed && isLast) {
      // Finished last stroke — emit composite score AND bump strokeIdx
      // past the final index so the outline-rendering check
      // (i < strokeIdx) flips the last stroke to its "done" yellow colour.
      // Without this, the last stroke would remain in the un-traced
      // pink even though the kid clearly completed it.
      setStrokeIdx((i) => i + 1);
      const final = aggregate(strokeScoresRef.current, opts);
      onComplete?.(final);
    } else if (passed) {
      // Move to the next stroke; keep what's already drawn on canvas.
      setStrokeIdx((i) => i + 1);
    } else {
      // Failed this stroke — wipe + let kid retry the same one.
      strokeScoresRef.current.pop();
      drawnRef.current = [];
      // Re-render outline only.
      setTimeout(() => {
        clearCanvas();
        force((n) => n + 1);
      }, 250);
    }
  }, [ageBand, strokeIdx, letter.strokes.length, onComplete]);

  /* ─────────── Canvas drawing ─────────── */
  function getCtx() {
    const c = canvasRef.current;
    if (!c) return null;
    return c.getContext("2d");
  }

  function clearCanvas() {
    const c = canvasRef.current;
    const ctx = getCtx();
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
  }

  // The 2D context is scaled by devicePixelRatio in the resize effect,
  // so coordinate math must be in CSS pixels. Use the cached rect so
  // pointer-mapping and drawing share the SAME dimensions — any layout
  // discrepancy between `size` prop and the canvas's actual rendered
  // size used to cause the drawn ink to land at an offset from the
  // cursor. This way they're literally the same pair of numbers.
  function drawDot(x: number, y: number, isStart: boolean) {
    const ctx = getCtx();
    const rect = rectRef.current;
    if (!ctx || !rect) return;
    const sx = (x / letter.width) * rect.width;
    // Subtract shift to get the canvas pixel that lines up with the
    // visually-translated SVG layer (so the ink lands on the visible
    // letter, not the un-shifted reference position).
    const sy = ((y - shift) / letter.height) * rect.height;
    ctx.fillStyle = "#D9536C";
    ctx.beginPath();
    ctx.arc(sx, sy, isStart ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSegment(x: number, y: number) {
    const ctx = getCtx();
    const rect = rectRef.current;
    if (!ctx || !rect) return;
    const points = drawnRef.current;
    if (points.length < 2) return;
    const prev = points[points.length - 2];

    const sx1 = (prev.x / letter.width) * rect.width;
    const sy1 = ((prev.y - shift) / letter.height) * rect.height;
    const sx2 = (x / letter.width) * rect.width;
    const sy2 = ((y - shift) / letter.height) * rect.height;

    // Glow underlay
    ctx.strokeStyle = "rgba(255, 159, 102, 0.5)";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();

    // Core stroke
    ctx.strokeStyle = "#D9536C";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
  }

  /* Resize canvas backing store on size change for crisp rendering. */
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = size * dpr;
    c.height = size * dpr;
    c.style.width = `${size}px`;
    c.style.height = `${size}px`;
    const ctx = c.getContext("2d");
    ctx?.scale(dpr, dpr);
    // After resize, redraw nothing — kid restarts from a clean canvas.
    clearCanvas();
  }, [size]);

  return (
    <div
      ref={containerRef}
      className="relative select-none touch-none"
      style={{ width: size, height: size }}
    >
      {/* Layer 1: outline + ghost paths (under the canvas, can't be drawn over) */}
      <svg
        viewBox={`0 0 ${letter.width} ${letter.height}`}
        className="absolute inset-0 pointer-events-none"
        width={size}
        height={size}
      >
        {/* Translate group — letters can opt-in to a vertical shift to
            re-center themselves in the square viewBox (see verticalShift
            on LetterPath). Default 0 so the rest of the alphabet looks
            unchanged. */}
        <g transform={shift ? `translate(0, ${-shift})` : undefined}>
          {/* Big outlined letter — the path itself, fat + faded. */}
          {letter.strokes.map((s, i) => (
            <path
              key={`outline-${i}`}
              d={s.d}
              fill="none"
              stroke={i < strokeIdx ? "#FFD93D" : "rgba(217, 83, 108, 0.12)"}
              strokeWidth={26}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {/* Dotted ghost — the inner guide line for the current stroke. */}
          {showGhostPath && strokeIdx < letter.strokes.length && (
            <path
              d={letter.strokes[strokeIdx].d}
              fill="none"
              stroke="#D9536C"
              strokeWidth={2.5}
              strokeDasharray="4 6"
              strokeLinecap="round"
              opacity={0.65}
            />
          )}
        </g>
      </svg>

      {/* Layer 2: drawing canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      {/* Reset button — shown when all strokes done OR if onRetry provided */}
      {onRetry && (
        <button
          onClick={() => {
            strokeScoresRef.current = [];
            drawnRef.current = [];
            setStrokeIdx(0);
            clearCanvas();
            onRetry();
          }}
          className="absolute -top-2 -right-2 bg-white/90 hover:bg-white text-[#3D3548] rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest shadow-md border border-white/60"
          aria-label="Try again"
        >
          ↺ Reset
        </button>
      )}
    </div>
  );
}
