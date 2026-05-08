"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Grid3x3,
  Pencil,
  RefreshCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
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

type Category = "upper" | "lower" | "digits";

const CATEGORIES: Array<{ key: Category; label: string; list: LetterPath[] }> = [
  { key: "upper", label: "ABC", list: UPPERCASE_LIST },
  { key: "lower", label: "abc", list: LOWERCASE_LIST },
  { key: "digits", label: "123", list: DIGITS_LIST },
];

/**
 * Free-draw mode — kid recalls a letter from MEMORY (no dotted ghost
 * path) and draws it. The path-matching engine still scores them so
 * the feedback is honest. "Show me" reveals the correct stroke order
 * via the existing arrow preview if they get stuck.
 *
 * Different from /child/learn/trace-test in two important ways:
 *   1. Ghost path is OFF by default (the whole point of free-draw).
 *   2. There's a "Reveal" button that shows the dotted guide for one
 *      attempt, so the kid can self-rescue without leaving the page.
 */
export default function FreeDrawPage() {
  const [category, setCategory] = useState<Category>("upper");
  const available = CATEGORIES.find((c) => c.key === category)!.list;
  const [letter, setLetter] = useState<LetterPath>(UPPERCASE_LIST[0]);
  const [resetSignal, setResetSignal] = useState(0);
  const [previewSignal, setPreviewSignal] = useState(0);
  const [result, setResult] = useState<TraceScore | null>(null);
  const [reveal, setReveal] = useState(false);
  const [canvasSize, setCanvasSize] = useState(280);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const currentIdx = available.findIndex((l) => l.glyph === letter.glyph);

  function selectLetter(next: LetterPath) {
    setLetter(next);
    setResult(null);
    setReveal(false);
    setResetSignal((n) => n + 1);
    setPreviewSignal((n) => n + 1);
  }

  function step(delta: number) {
    const idx = currentIdx === -1 ? 0 : currentIdx;
    const next =
      available[(idx + delta + available.length) % available.length];
    selectLetter(next);
  }

  // Measure the actual canvas-section container instead of guessing
  // chrome heights. ResizeObserver fires when the container resizes
  // (browser resize, orientation change, parent reflow, FinishBar
  // padding shift) so the canvas always fits exactly the room it has.
  // Previous approach used window.innerHeight + a static `verticalChrome`
  // estimate that didn't account for ChromeAwareMain's 160px FinishBar
  // gutter — which clipped the action buttons under the shelf on
  // smaller viewports.
  const sectionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function update() {
      const el = sectionRef.current;
      if (!el) return;
      const { width, height } = el.getBoundingClientRect();
      // Reserve room for the action buttons row + gap. On phones the
      // 4 buttons wrap to two rows so the allowance is bigger.
      const buttonsAllowance = window.innerWidth < 640 ? 110 : 64;
      // Inner canvas card has 12px padding all round + 1px border.
      const cardChrome = 28;
      const target = Math.min(
        height - buttonsAllowance - cardChrome,
        width - cardChrome - 16,
        340,
      );
      setCanvasSize(Math.max(180, Math.floor(target)));
    }
    update();
    const el = sectionRef.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // Reset reveal whenever the kid switches category (otherwise they'd
  // jump into the next category with the dotted guide already on).
  useEffect(() => {
    setReveal(false);
  }, [category]);

  function reset() {
    setResult(null);
    setReveal(false);
    setResetSignal((n) => n + 1);
  }

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-4 md:p-6 relative flex flex-col gap-3 sm:gap-4">
      <div className="max-w-3xl w-full mx-auto relative z-10 flex-shrink-0">
        <PageHeader
          backHref="/child/learn"
          title="Free Draw"
          subtitle="Draw the letter from memory — no dotted guide"
          icon={<Pencil className="text-[#059669]" />}
        />
      </div>

      {/* Category + stepper bar — slim row that fits next to the
          canvas at every breakpoint. */}
      <div
        // justify-center (not justify-between) so when the row wraps on
        // narrow phones, both clusters centre instead of hugging the
        // left edge of each new line. On tablets+ the row fits on one
        // line and the natural gap-3 separates the clusters cleanly.
        className="max-w-3xl w-full mx-auto relative z-10 flex-shrink-0 px-3 py-2 rounded-2xl flex items-center justify-center gap-3 flex-wrap"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.5) 100%)",
          backdropFilter: "blur(16px) saturate(170%)",
          WebkitBackdropFilter: "blur(16px) saturate(170%)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
        }}
      >
        <div className="flex items-center gap-1 bg-[#FFFDD0]/80 p-1 rounded-xl">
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
                    ? "bg-[#059669] text-white shadow-sm"
                    : "text-[#3D3548] hover:bg-white/70"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => step(-1)}
            aria-label="Previous"
            className="w-9 h-9 rounded-lg bg-white/80 border border-white/60 hover:border-[#059669] text-[#3D3548] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="min-w-[88px] h-9 px-3 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-black text-base shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-colors cursor-pointer"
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
            onClick={() => step(1)}
            aria-label="Next"
            className="w-9 h-9 rounded-lg bg-white/80 border border-white/60 hover:border-[#059669] text-[#3D3548] flex items-center justify-center transition-all active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Canvas + buttons centred in the remaining vertical space.
          The ref lets the canvas size against this container's actual
          height — no more clipping under the FinishBar shelf. */}
      <div
        ref={sectionRef}
        className="flex-1 min-h-0 max-w-3xl w-full mx-auto relative z-10 flex flex-col items-center justify-center gap-3 overflow-hidden"
      >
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
            {/* Arrow preview only fires when the kid taps "Show me" —
                otherwise free-draw is silent visual scaffolding. */}
            <TraceArrowPreview
              letter={letter}
              size={canvasSize}
              replaySignal={previewSignal}
            />
            <TraceCanvas
              letter={letter}
              size={canvasSize}
              showGhostPath={reveal}
              resetSignal={resetSignal}
              onComplete={(r) => setResult(r)}
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap justify-center flex-shrink-0">
          <button
            onClick={() => setPreviewSignal((n) => n + 1)}
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md border border-white/60 hover:border-[#059669] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <Eye size={14} /> Show me
          </button>
          <button
            onClick={() => setReveal((v) => !v)}
            className={`inline-flex items-center gap-1.5 backdrop-blur-md border px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm shadow-sm active:scale-95 ${
              reveal
                ? "bg-[#059669]/10 border-[#059669] text-[#059669]"
                : "bg-white/85 border-white/60 hover:border-[#059669] text-[#3D3548]"
            }`}
          >
            <Sparkles size={14} /> {reveal ? "Hide guide" : "Reveal guide"}
          </button>
          <button
            onClick={() => speak(letter.exampleWord || letter.glyph, null, "en-US")}
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <Volume2 size={14} /> Say it
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md border border-white/60 hover:border-[#3D3548] text-[#3D3548] px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm shadow-sm active:scale-95"
          >
            <RefreshCcw size={14} /> New attempt
          </button>
        </div>
      </div>

      {/* Browse-all picker — full grid of glyphs in the active
          category, opens when the kid taps the letter pill. Same
          modal language as the trace-test page so the picker feels
          identical across the practice surfaces. */}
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
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-[#FFFDD0] text-[#3D3548] flex items-center justify-center shadow-sm border border-[#E5E5E5]"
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
                          ? "bg-[#059669] text-white shadow-md ring-2 ring-[#FFD93D]"
                          : "bg-white border border-[#E5E5E5] text-[#3D3548] hover:border-[#059669] hover:bg-[#FFFDD0]"
                      }`}
                    >
                      {l.glyph}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Result overlay — same TraceFeedback the alphabet pages use,
          centred via fixed inset-0 portal-style div. */}
      {result && (
        <div
          onClick={reset}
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
          >
            <TraceFeedback
              result={result}
              glyph={letter.glyph}
              exampleWord={letter.exampleWord}
              exampleEmoji={letter.exampleEmoji}
              onRetry={reset}
              onNext={() => {
                step(1);
              }}
              noun={category === "digits" ? "number" : "letter"}
            />
          </div>
        </div>
      )}

    </div>
  );
}
