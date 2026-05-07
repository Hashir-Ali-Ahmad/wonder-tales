"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2, Eye, Sparkles, X, ChevronLeft, ChevronRight, Grid3x3 } from "lucide-react";
import TraceCanvas from "@/components/learn/TraceCanvas";
import TraceArrowPreview from "@/components/learn/TraceArrowPreview";
import TraceFeedback from "@/components/learn/TraceFeedback";
import {
  UPPERCASE_LIST,
  LOWERCASE_LIST,
  type LetterPath,
} from "@/lib/learn/letter-paths/english";
import { DIGITS_LIST } from "@/lib/learn/letter-paths/numbers";
import type { TraceScore } from "@/lib/learn/path-matching";
import { speak } from "@/lib/speech-utils";
import PremiumHero from "@/components/premium/PremiumHero";

type Category = "upper" | "lower" | "digits";

const CATEGORIES: Array<{ key: Category; label: string; list: LetterPath[] }> = [
  { key: "upper", label: "ABC", list: UPPERCASE_LIST },
  { key: "lower", label: "abc", list: LOWERCASE_LIST },
  { key: "digits", label: "123", list: DIGITS_LIST },
];

/**
 * Internal tuning page for the v1 tracing engine.
 *
 * Layout: locked to 100 vh, single vertical stack. Controls bar at top
 * (checkbox + letter pills inline), canvas in the middle, action buttons
 * below. Canvas size adapts to fill remaining vertical space so it's
 * always as big as possible without overflowing the viewport. Result
 * panel renders as a centered modal overlay regardless of breakpoint.
 */
export default function TraceTestPage() {
  const [category, setCategory] = useState<Category>("upper");
  const available = CATEGORIES.find((c) => c.key === category)!.list;
  const [letter, setLetter] = useState<LetterPath>(UPPERCASE_LIST[0]);
  const [previewSignal, setPreviewSignal] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [result, setResult] = useState<TraceScore | null>(null);
  const [showGhost, setShowGhost] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [canvasSize, setCanvasSize] = useState(280);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const currentIdx = available.findIndex((l) => l.glyph === letter.glyph);

  function selectLetter(next: LetterPath) {
    setLetter(next);
    setResult(null);
    setResetSignal((n) => n + 1);
    setPreviewSignal((n) => n + 1);
  }

  function step(delta: number) {
    const idx = currentIdx === -1 ? 0 : currentIdx;
    const next = available[(idx + delta + available.length) % available.length];
    selectLetter(next);
  }

  // Fit canvas to whatever vertical room is left after the (now compact)
  // controls bar. With the picker grid moved into a modal, the controls
  // panel is a single row — predictable height ≈ 60 px. Plenty of room
  // on every breakpoint without dynamic measurements.
  useEffect(() => {
    function calc() {
      if (typeof window === "undefined") return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const heroH = 110;
      const controlsH = 60;
      const buttonsH = 56;
      const padding = 80;
      const verticalChrome = heroH + controlsH + buttonsH + padding;

      const maxByH = h - verticalChrome;
      const maxByW = w - 48;
      const target = Math.min(maxByH, maxByW, 400);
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

  return (
    <div className="h-full overflow-hidden bg-[#FDF9F0] p-3 sm:p-4 md:p-6 relative flex flex-col gap-3 sm:gap-4">
      <div className="max-w-3xl w-full mx-auto relative z-10 flex-shrink-0">
        <PremiumHero
          backHref="/child/learn"
          eyebrow="v1 — internal tuning"
          title={`Trace the ${category === "digits" ? "number" : "letter"} ${letter.glyph}`}
          subtitle={letter.exampleWord || "Follow the dotted path."}
          gradient="linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)"
          mascot="reading"
          compact
        />
      </div>

      {/* Single-row compact controls bar: toggle · category tabs ·
          prev/letter/next stepper · browse-all grid button. Wraps onto
          two lines on tiny screens. The full letter grid lives in a
          modal (the Browse button) so the main view stays uncluttered
          and the canvas gets maximum vertical room. */}
      <div
        className="max-w-3xl w-full mx-auto relative z-10 flex-shrink-0 px-3 py-2 rounded-2xl flex items-center justify-between gap-3 flex-wrap"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.5) 100%)",
          backdropFilter: "blur(16px) saturate(170%)",
          WebkitBackdropFilter: "blur(16px) saturate(170%)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
        }}
      >
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-xs font-bold text-[#3D3548] cursor-pointer">
            <input
              type="checkbox"
              checked={showGhost}
              onChange={(e) => setShowGhost(e.target.checked)}
              className="accent-[#D9536C] w-4 h-4"
            />
            <span className="hidden sm:inline">Show dotted ghost path</span>
            <span className="sm:hidden">Ghost path</span>
          </label>
          <span className="hidden sm:block w-px h-5 bg-[#3D3548]/15" />
          <div className="flex items-center gap-1 bg-[#FDF9F0]/80 p-1 rounded-xl">
            {CATEGORIES.map((c) => {
              const active = c.key === category;
              return (
                <button
                  key={c.key}
                  onClick={() => {
                    setCategory(c.key);
                    selectLetter(c.list[0]);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-black text-sm tracking-wide transition-all ${
                    active
                      ? "bg-[#D9536C] text-white shadow-sm"
                      : "text-[#3D3548] hover:bg-white/70"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Letter stepper — current letter front-and-centre with chevrons +
            "Browse all" grid button for random access. */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => step(-1)}
            aria-label="Previous letter"
            className="w-9 h-9 rounded-lg bg-white/80 border border-white/60 hover:border-[#D9536C] text-[#3D3548] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="min-w-[88px] h-9 px-3 rounded-lg bg-[#D9536C] hover:bg-[#B84158] text-white font-black text-base shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-colors cursor-pointer"
            aria-label="Browse all letters"
            title="Click to browse all"
          >
            <span>{letter.glyph}</span>
            <span className="text-[10px] opacity-80">
              {currentIdx + 1}/{available.length}
            </span>
            <Grid3x3 size={12} className="opacity-80 ml-0.5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next letter"
            className="w-9 h-9 rounded-lg bg-white/80 border border-white/60 hover:border-[#D9536C] text-[#3D3548] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Canvas — fills remaining vertical room, centered. */}
      <div className="flex-1 min-h-0 max-w-3xl w-full mx-auto relative z-10 flex flex-col items-center justify-center gap-3 overflow-hidden">
        <div
          className="relative rounded-3xl flex-shrink-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.55) 100%)",
            backdropFilter: "blur(18px) saturate(180%)",
            WebkitBackdropFilter: "blur(18px) saturate(180%)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
            boxShadow:
              "0 18px 40px -14px rgba(45, 67, 86, 0.22), inset 0 1px 0 rgba(255,255,255,0.85)",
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
              onComplete={(r) => setResult(r)}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap justify-center flex-shrink-0">
          <button
            onClick={() => setPreviewSignal((n) => n + 1)}
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md border border-white/60 hover:border-[#D9536C] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <Eye size={14} /> Show me
          </button>
          <button
            onClick={() =>
              speak(letter.exampleWord || letter.label, null, "en-US")
            }
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <Volume2 size={14} /> Say it
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md border border-white/60 hover:border-[#3D3548] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <Sparkles size={14} /> New attempt
          </button>
        </div>
      </div>

      {/* Browse-all picker modal — frosted backdrop, full letter grid.
          z-index 9500 sits above the trace canvas chrome but below the
          result modal (9000) — wait, swap: picker takes precedence over
          result since opening picker is an intentional action. */}
      {pickerOpen &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Browse all letters"
            onClick={() => setPickerOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(45, 53, 78, 0.5)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              zIndex: 9500,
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
                boxShadow: "0 22px 50px -12px rgba(45, 67, 86, 0.35)",
              }}
            >
              <button
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-[#FDF9F0] text-[#3D3548] flex items-center justify-center shadow-sm border border-[#E5E5E5]"
              >
                <X size={18} />
              </button>
              <h2 className="text-base font-black text-[#3D3548] mb-1 pr-10">
                Pick a letter
              </h2>
              <p className="text-xs font-bold text-[#707070] mb-4">
                {CATEGORIES.find((c) => c.key === category)!.label} ·{" "}
                {available.length} options
              </p>
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(44px, 1fr))",
                }}
              >
                {available.map((l) => {
                  const isActive = l.glyph === letter.glyph;
                  return (
                    <button
                      key={l.glyph}
                      onClick={() => {
                        selectLetter(l);
                        setPickerOpen(false);
                      }}
                      aria-pressed={isActive}
                      className={`aspect-square rounded-xl font-black text-lg transition-all ${
                        isActive
                          ? "bg-[#D9536C] text-white shadow-md ring-2 ring-[#FFD93D]"
                          : "bg-white border border-[#E5E5E5] text-[#3D3548] hover:border-[#D9536C] hover:bg-[#FDF9F0]"
                      }`}
                    >
                      {l.glyph}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Result modal — portals to <body>, frosted backdrop, centered. */}
      {result &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={reset}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(45, 53, 78, 0.55)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              zIndex: 9000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full"
            >
              <button
                onClick={reset}
                aria-label="Close"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-[#FDF9F0] text-[#3D3548] flex items-center justify-center shadow-sm border border-[#E5E5E5] z-10"
              >
                <X size={18} />
              </button>
              <TraceFeedback
                result={result}
                glyph={letter.glyph}
                exampleWord={letter.exampleWord}
                exampleEmoji={letter.exampleEmoji}
                onRetry={reset}
                onNext={() => {
                  const idx = available.findIndex(
                    (l) => l.glyph === letter.glyph
                  );
                  // On the last glyph in the active set (Z / z / 9 depending
                  // on category), the CTA reads "Finish" — collapse the
                  // result panel so the kid sees their last completed
                  // letter instead of looping back to the first.
                  if (idx === available.length - 1) {
                    reset();
                    return;
                  }
                  const next = available[idx + 1];
                  setLetter(next);
                  reset();
                  setPreviewSignal((n) => n + 1);
                }}
                isLast={currentIdx === available.length - 1}
                noun={category === "digits" ? "number" : "letter"}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
