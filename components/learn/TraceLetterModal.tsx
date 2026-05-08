"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Volume2, Eye, Sparkles, Check } from "lucide-react";
import TraceCanvas from "./TraceCanvas";
import TraceArrowPreview from "./TraceArrowPreview";
import TraceFeedback from "./TraceFeedback";
import type { LetterPath } from "@/lib/learn/letter-paths/english";
import type { TraceScore } from "@/lib/learn/path-matching";
import { speak } from "@/lib/speech-utils";

interface Props {
  /** The letter to trace, or null to keep the modal closed. */
  letter: LetterPath | null;
  /** Whether the kid has already mastered this letter. */
  mastered?: boolean;
  /** Close the modal (kid hit X or tapped the backdrop). */
  onClose: () => void;
  /** Optional jump-to-next-letter handler — moves to the next un-mastered letter. */
  onNext?: () => void;
  /** Called every time the kid completes a tracing attempt with the score. */
  onAttempt?: (result: TraceScore) => void;
  /** Use "letter" or "number" in the title copy. */
  noun?: "letter" | "number";
  /** True when the kid is on the final glyph in the set — flips the
   *  "Next" CTA to "Finish" so they get closure instead of looping. */
  isLast?: boolean;
  /** Glyph the kid just earned a sticker for (from the API response).
   *  Triggers the sticker drop-in celebration above the stars. Null
   *  for normal passes / failures. */
  justMastered?: string | null;
}

/**
 * Full-screen modal that wraps the TraceCanvas + arrow preview + feedback
 * for use inside the alphabet / numbers learning pages. Kid can:
 *   - Trace the glyph
 *   - Hit "Show me" to replay the arrow preview
 *   - Hit "Say it" for TTS
 *   - Hit "Try again" to reset the canvas
 *   - On success, see star feedback + a "Next letter" CTA
 *
 * Self-contained — pages just render <TraceLetterModal letter={...} ... />
 * and let it manage canvas size, reset signals, and result state.
 */
export default function TraceLetterModal({
  letter,
  mastered = false,
  onClose,
  onNext,
  onAttempt,
  noun = "letter",
  isLast = false,
  justMastered = null,
}: Props) {
  const [previewSignal, setPreviewSignal] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [result, setResult] = useState<TraceScore | null>(null);
  const [showGhost, setShowGhost] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [canvasSize, setCanvasSize] = useState(280);

  useEffect(() => setMounted(true), []);

  // Lock body scroll while the modal is open. Without this, the underlying
  // page can shift by the scrollbar width when iOS-style overlay scrollbars
  // toggle, which reads as a flickering horizontal line at the page edge
  // every time the kid's pointer goes down on the canvas. Kept here (not
  // in pages) so any caller of this modal automatically gets the fix.
  useEffect(() => {
    if (!letter) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [letter]);

  // Reset state every time the letter changes — fresh canvas, fresh result.
  useEffect(() => {
    setResult(null);
    setResetSignal((n) => n + 1);
    setPreviewSignal((n) => n + 1);
  }, [letter?.glyph]);

  // Recompute canvas size when the modal opens / window resizes. Inside
  // a max-w-md modal so we have less width to work with than the standalone
  // tuning page.
  useEffect(() => {
    function calc() {
      if (typeof window === "undefined") return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const heroH = 90;
      const controlsH = 50;
      const buttonsH = 56;
      const padding = 100;
      const verticalChrome = heroH + controlsH + buttonsH + padding;
      const maxByH = h - verticalChrome;
      const maxByW = Math.min(w - 64, 400);
      const target = Math.min(maxByH, maxByW, 360);
      setCanvasSize(Math.max(220, Math.floor(target)));
    }
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  function reset() {
    setResult(null);
    setResetSignal((n) => n + 1);
  }

  function handleComplete(r: TraceScore) {
    setResult(r);
    onAttempt?.(r);
  }

  if (!letter || !mounted) return null;

  const traceModal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Trace the ${noun} ${letter.glyph}`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        // Solid translucent overlay — no backdrop-filter. The previous
        // `blur(10px)` re-rasterised the FinishBar shelf + dock pill
        // (animated gradients + SVG decorations) on every canvas
        // pointer-move, producing a visible flicker / "vibrating line"
        // along the page chrome whenever the kid started tracing.
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-md w-full p-5 sm:p-6 rounded-3xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow: "0 24px 60px -12px rgba(45, 67, 86, 0.4)",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-[#FFFDD0] text-[#3D3548] flex items-center justify-center shadow-sm border border-[#E5E5E5] z-10"
        >
          <X size={18} />
        </button>

        {/* Header — letter name + mastery badge if applicable */}
        <div className="text-center mb-4 pr-10">
          <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/30 border border-[#F5C84B] text-[#3D3548] px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-1">
            <Sparkles size={10} className="text-[#D9536C]" />
            Trace the {noun}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] flex items-center justify-center gap-2">
            <span style={{ color: "#D9536C" }}>{letter.glyph}</span>
            {letter.exampleWord && (
              <span className="text-sm font-bold text-[#707070]">
                {letter.exampleEmoji} {letter.exampleWord}
              </span>
            )}
            {mastered && (
              <span
                className="inline-flex items-center gap-1 bg-green-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
                aria-label="Mastered"
              >
                <Check size={10} /> Mastered
              </span>
            )}
          </h2>
        </div>

        {/* Ghost-path toggle — single tiny option */}
        <div className="flex items-center justify-center mb-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#3D3548] cursor-pointer">
            <input
              type="checkbox"
              checked={showGhost}
              onChange={(e) => setShowGhost(e.target.checked)}
              className="accent-[#D9536C] w-4 h-4"
            />
            Show dotted guide
          </label>
        </div>

        {/* Canvas + arrow preview */}
        <div className="flex justify-center mb-3">
          <div
            className="relative rounded-3xl"
            style={{
              background: "rgba(255, 255, 255, 0.7)",
              border: "1px solid rgba(255, 255, 255, 0.6)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.85)",
              padding: 12,
            }}
          >
            <div
              className="relative"
              style={{ width: canvasSize, height: canvasSize }}
            >
              <TraceArrowPreview
                letter={letter}
                size={canvasSize}
                replaySignal={previewSignal}
              />
              <TraceCanvas
                letter={letter}
                size={canvasSize}
                showGhostPath={showGhost}
                resetSignal={resetSignal}
                onComplete={handleComplete}
              />
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 justify-center flex-wrap">
          <button
            onClick={() => setPreviewSignal((n) => n + 1)}
            className="inline-flex items-center gap-1.5 bg-white border border-[#E5E5E5] hover:border-[#D9536C] text-[#3D3548] px-4 py-2 rounded-2xl font-bold text-sm shadow-sm active:scale-95"
          >
            <Eye size={14} /> Show me
          </button>
          <button
            onClick={() =>
              speak(letter.exampleWord || letter.label, null, "en-US")
            }
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] text-[#3D3548] px-4 py-2 rounded-2xl font-black text-sm shadow-sm active:scale-95"
          >
            <Volume2 size={14} /> Say it
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 bg-white border border-[#E5E5E5] hover:border-[#3D3548] text-[#3D3548] px-4 py-2 rounded-2xl font-bold text-sm shadow-sm active:scale-95"
          >
            <Sparkles size={14} /> New attempt
          </button>
        </div>

      </div>
    </div>
  );

  // Result feedback lives in its OWN portal so it is guaranteed to be a
  // direct child of document.body — independent of the trace modal's
  // container CSS. Previously it was nested inside the trace modal's
  // outer div and depended on the parent NOT being a containing block
  // for fixed-positioned descendants. When we removed the parent's
  // `backdrop-filter` (it was causing flicker), the layout regressed and
  // the result panel started rendering inline below the canvas. Two
  // independent portals = no parent can affect either one.
  const resultOverlay = result ? (
    <div
      onClick={(e) => {
        e.stopPropagation();
        // Tap outside the result card → reset canvas, keep trace modal open.
        reset();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.6)",
        zIndex: 9300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-sm w-full"
        style={{ position: "relative" }}
      >
        {/* Close — dismisses the result panel back to the trace canvas
            (NOT closing the trace modal itself). Inline-styled so it's
            immune to any Tailwind v4 negative-positioning quirks; we
            saw the `-right-3` class place the button on the LEFT in
            the previous build. */}
        <button
          onClick={reset}
          aria-label="Back to tracing"
          className="rounded-full bg-white text-[#3D3548] flex items-center justify-center shadow-md border border-[#E5E5E5] hover:bg-[#FFFDD0] active:scale-95"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            width: 36,
            height: 36,
            zIndex: 10,
          }}
        >
          <X size={18} />
        </button>
        <TraceFeedback
          result={result}
          glyph={letter.glyph}
          exampleWord={letter.exampleWord}
          exampleEmoji={letter.exampleEmoji}
          onRetry={reset}
          onNext={onNext}
          isLast={isLast}
          noun={noun}
          justMastered={
            justMastered && justMastered === letter.glyph ? justMastered : null
          }
        />
      </div>
    </div>
  ) : null;

  return (
    <>
      {createPortal(traceModal, document.body)}
      {resultOverlay && createPortal(resultOverlay, document.body)}
    </>
  );
}
