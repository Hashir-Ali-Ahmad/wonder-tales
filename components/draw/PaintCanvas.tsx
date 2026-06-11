"use client";

/**
 * Drawing Studio canvas — bilingual paint app for kids 3-8.
 *
 * Architecture
 * ────────────
 * Three stacked layers in one square-ish container:
 *
 *   1. Paper layer (CSS, fixed cream colour)
 *   2. Template layer (inline <svg> from lib/draw/templates.ts) —
 *      sharp at any zoom, immune to eraser
 *   3. Drawing canvas (HTML <canvas>) — pointer events bound here
 *
 * Strokes are drawn directly with `lineTo + stroke` on every pointer
 * move so we don't pay a full redraw cost per frame. An undo stack
 * stores a `getImageData` snapshot before each new stroke; undo just
 * `putImageData`s the saved snapshot back. Redo keeps a parallel
 * stack — cleared whenever the kid draws something new (standard
 * paint-app semantics).
 *
 * DPR
 * ───
 * The internal canvas resolution is `LOGICAL × devicePixelRatio` and
 * the context is `scale(dpr, dpr)`-d once on mount, so we draw in
 * logical units while the bitmap stays sharp on retina screens.
 * Window resizes don't re-init the canvas — that would wipe the
 * drawing — they just rely on CSS scaling the bitmap to fit.
 *
 * Save
 * ────
 * "Save" composites template + canvas into a brand-new offscreen
 * canvas, then triggers a PNG download via `<a download>`. Browser
 * does the rest — no server round-trip, no storage decision.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Paintbrush,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { TEMPLATES, COLORS, BRUSH_SIZES, type DrawTemplate } from "@/lib/draw/templates";

const LOGICAL_W = 1000;
const LOGICAL_H = 750;
const UNDO_DEPTH = 12; // cap so we don't OOM on long sessions

type Tool = "brush" | "eraser";

export default function PaintCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(BRUSH_SIZES[1].value);
  const [tool, setTool] = useState<Tool>("brush");
  const [template, setTemplate] = useState<DrawTemplate>(TEMPLATES[0]);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Undo / redo: arrays of `getImageData` blobs.
  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const [undoTick, setUndoTick] = useState(0); // forces UI re-render

  // Tracks an in-progress stroke so we can decide whether to push
  // to the undo stack on pointerup.
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  /** Initial canvas setup — runs once. */
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = LOGICAL_W * dpr;
    c.height = LOGICAL_H * dpr;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctxRef.current = ctx;
  }, []);

  /** Convert a pointer event to logical canvas coordinates. */
  function pointToLogical(e: ReactPointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current;
    if (!c) return null;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const y = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
    return { x, y };
  }

  function pushUndoSnapshot() {
    const ctx = ctxRef.current;
    const c = canvasRef.current;
    if (!ctx || !c) return;
    const snap = ctx.getImageData(0, 0, c.width, c.height);
    undoStack.current.push(snap);
    if (undoStack.current.length > UNDO_DEPTH) undoStack.current.shift();
    redoStack.current = []; // any new edit clears redo
    setUndoTick((t) => t + 1);
  }

  function onPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const ctx = ctxRef.current;
    if (!ctx) return;
    const p = pointToLogical(e);
    if (!p) return;

    pushUndoSnapshot();

    drawingRef.current = true;
    lastPtRef.current = p;
    try {
      canvasRef.current?.setPointerCapture(e.pointerId);
    } catch (_) {
      /* not supported in some browsers — fine */
    }

    // Configure ctx for this stroke
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalCompositeOperation =
      tool === "eraser" ? "destination-out" : "source-over";

    // Tap-only stroke (single dot) — draw a filled circle at the point.
    ctx.beginPath();
    ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function onPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = ctxRef.current;
    const last = lastPtRef.current;
    if (!ctx || !last) return;
    const p = pointToLogical(e);
    if (!p) return;
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastPtRef.current = p;
  }

  function onPointerEnd(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    try {
      if (e?.pointerId !== undefined) {
        canvasRef.current?.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
  }

  const undo = useCallback(() => {
    const ctx = ctxRef.current;
    const c = canvasRef.current;
    if (!ctx || !c) return;
    const last = undoStack.current.pop();
    if (!last) return;
    // Save current state to redo before reverting.
    const current = ctx.getImageData(0, 0, c.width, c.height);
    redoStack.current.push(current);
    if (redoStack.current.length > UNDO_DEPTH) redoStack.current.shift();
    ctx.putImageData(last, 0, 0);
    setUndoTick((t) => t + 1);
  }, []);

  const redo = useCallback(() => {
    const ctx = ctxRef.current;
    const c = canvasRef.current;
    if (!ctx || !c) return;
    const next = redoStack.current.pop();
    if (!next) return;
    const current = ctx.getImageData(0, 0, c.width, c.height);
    undoStack.current.push(current);
    if (undoStack.current.length > UNDO_DEPTH) undoStack.current.shift();
    ctx.putImageData(next, 0, 0);
    setUndoTick((t) => t + 1);
  }, []);

  const clearAll = useCallback(() => {
    const ctx = ctxRef.current;
    const c = canvasRef.current;
    if (!ctx || !c) return;
    pushUndoSnapshot();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0); // un-scale so we clear actual bitmap
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.restore();
  }, []);

  /** Change template — wipes the canvas (with undo). */
  function selectTemplate(next: DrawTemplate) {
    if (next.id !== template.id) {
      clearAll();
      setTemplate(next);
    }
    setGalleryOpen(false);
  }

  /** Composite template SVG + canvas drawing → PNG download. */
  async function saveAsPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    out.width = LOGICAL_W * dpr;
    out.height = LOGICAL_H * dpr;
    const octx = out.getContext("2d");
    if (!octx) return;
    // Paper background.
    octx.fillStyle = "#FFFEF7";
    octx.fillRect(0, 0, out.width, out.height);

    // Render the template SVG first (so paint is on top).
    if (template.svg) {
      const svgSource = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGICAL_W} ${LOGICAL_H}" width="${out.width}" height="${out.height}">${template.svg}</svg>`;
      const blob = new Blob([svgSource], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          octx.drawImage(img, 0, 0, out.width, out.height);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve();
        };
        img.src = url;
      });
    }

    // Composite the paint canvas on top.
    octx.drawImage(canvas, 0, 0, out.width, out.height);

    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wondertales-art-${template.id}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  const canUndo = undoStack.current.length > 0;
  const canRedo = redoStack.current.length > 0;
  // Reference undoTick so React doesn't warn about the unused state.
  void undoTick;

  return (
    <div className="fixed inset-0 flex flex-col bg-[#FFFDD0] overflow-hidden">
      {/* Top bar */}
      <header className="flex-shrink-0 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 bg-white border-b border-[#E5E5E5] shadow-sm">
        <Link
          href="/child/learn"
          aria-label="Back to learning area"
          className="bg-[#FFFDD0] hover:bg-[#FFF8DC] p-2 rounded-xl text-[#3D3548] flex-shrink-0 active:scale-95 transition-transform"
        >
          <ArrowLeft size={18} aria-hidden />
        </Link>
        <h1 className="text-base sm:text-xl font-black text-[#3D3548] truncate flex-1">
          Drawing Studio
        </h1>
        <button
          type="button"
          onClick={() => setGalleryOpen(true)}
          className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-3 py-2 rounded-xl font-black text-xs sm:text-sm shadow active:scale-95 transition-transform whitespace-nowrap"
        >
          <ImageIcon size={16} aria-hidden /> Pictures
        </button>
        <button
          type="button"
          onClick={saveAsPng}
          className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D85368] text-white px-3 py-2 rounded-xl font-black text-xs sm:text-sm shadow active:scale-95 transition-transform whitespace-nowrap"
        >
          <Download size={16} aria-hidden /> Save
        </button>
      </header>

      {/* Tool strip */}
      <div className="flex-shrink-0 bg-white border-b border-[#E5E5E5] overflow-x-auto">
        <div className="flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2 sm:py-3 min-w-fit">
          {/* Colours */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {COLORS.map((c) => {
              const active = c === color && tool === "brush";
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    setTool("brush");
                  }}
                  aria-label={`Colour ${c}`}
                  aria-pressed={active}
                  className={`rounded-full transition-transform active:scale-90 ${
                    active ? "scale-110 ring-4 ring-offset-2 ring-[#3D3548]/30" : ""
                  }`}
                  style={{
                    background: c,
                    width: 32,
                    height: 32,
                    border:
                      c === "#FFFFFF"
                        ? "2px solid #D1D5DB"
                        : "2px solid rgba(0,0,0,0.1)",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
                  }}
                />
              );
            })}
          </div>

          <div className="h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Brush sizes */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {BRUSH_SIZES.map((b) => {
              const active = b.value === size;
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setSize(b.value)}
                  aria-label={`Brush size ${b.label}`}
                  aria-pressed={active}
                  className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-90 ${
                    active
                      ? "bg-[#FFD93D] shadow"
                      : "bg-[#F8F9FA] hover:bg-[#FFF6CC]"
                  }`}
                >
                  <span
                    className="rounded-full bg-[#3D3548] block"
                    style={{
                      width: Math.min(b.value, 24),
                      height: Math.min(b.value, 24),
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div className="h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setTool("brush")}
              aria-label="Brush"
              aria-pressed={tool === "brush"}
              className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-90 ${
                tool === "brush"
                  ? "bg-[#FFD93D] text-[#3D3548] shadow"
                  : "bg-[#F8F9FA] text-[#707070] hover:bg-[#FFF6CC]"
              }`}
            >
              <Paintbrush size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setTool("eraser")}
              aria-label="Eraser"
              aria-pressed={tool === "eraser"}
              className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-90 ${
                tool === "eraser"
                  ? "bg-[#FFD93D] text-[#3D3548] shadow"
                  : "bg-[#F8F9FA] text-[#707070] hover:bg-[#FFF6CC]"
              }`}
            >
              <Eraser size={18} aria-hidden />
            </button>
          </div>

          <div className="h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#F8F9FA] hover:bg-[#FFF6CC] text-[#3D3548] disabled:text-[#D1D5DB] disabled:hover:bg-[#F8F9FA] active:scale-90 transition-transform"
            >
              <Undo2 size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#F8F9FA] hover:bg-[#FFF6CC] text-[#3D3548] disabled:text-[#D1D5DB] disabled:hover:bg-[#F8F9FA] active:scale-90 transition-transform"
            >
              <Redo2 size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={clearAll}
              aria-label="Clear all"
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#E11D48] active:scale-90 transition-transform"
            >
              <Trash2 size={18} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas area */}
      <div
        ref={wrapperRef}
        className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-hidden bg-gradient-to-br from-[#FFFDD0] to-[#FFF1E5]"
      >
        <div
          className="relative rounded-3xl shadow-xl overflow-hidden bg-[#FFFEF7] border-4 border-white"
          style={{
            aspectRatio: `${LOGICAL_W} / ${LOGICAL_H}`,
            width: "min(100%, calc((100vh - 220px) * (1000 / 750)))",
            maxWidth: "100%",
            maxHeight: "100%",
          }}
        >
          {/* Template outline behind the canvas */}
          {template.svg && (
            <svg
              viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
              aria-hidden
              className="absolute inset-0 w-full h-full pointer-events-none"
              dangerouslySetInnerHTML={{ __html: template.svg }}
            />
          )}
          {/* Drawing canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={onPointerEnd}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            style={{ touchAction: "none" }}
          />
        </div>
      </div>

      {/* Template gallery */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
          onClick={() => setGalleryOpen(false)}
        >
          {/* The card itself is overflow-hidden so the rounded
              corners stay crisp; the scroll lives on the inner body
              and uses .no-scrollbar so the coral pill scrollbar
              from globals.css doesn't punch through the border. */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl shadow-2xl border-4 border-[#FFD93D] max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden"
          >
            <div className="flex-shrink-0 p-5 sm:p-6 pb-3 sm:pb-4 border-b border-[#F4ECDA] bg-white">
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                aria-label="Close gallery"
                className="absolute top-3 right-3 p-2 rounded-xl bg-[#FFFDD0] hover:bg-[#FFF8DC] text-[#3D3548] active:scale-95 z-10"
              >
                <X size={18} aria-hidden />
              </button>
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] pr-12">
                Pick a picture
              </h2>
              <p className="text-sm text-[#707070] mt-1">
                Choose what to colour in — or start with a blank page.
              </p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 sm:px-6 py-4 sm:py-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTemplate(t)}
                    className={`group flex flex-col items-center p-3 sm:p-4 rounded-2xl border-4 transition-all active:scale-95 ${
                      t.id === template.id
                        ? "border-[#FFD93D] bg-[#FFF8DC] shadow"
                        : "border-transparent bg-[#F8F9FA] hover:border-[#FFD93D]/50"
                    }`}
                  >
                    <div
                      className="w-full bg-white rounded-xl overflow-hidden border border-[#E5E5E5] mb-2"
                      style={{ aspectRatio: `${LOGICAL_W} / ${LOGICAL_H}` }}
                    >
                      {t.svg ? (
                        <svg
                          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
                          className="w-full h-full"
                          aria-hidden
                          dangerouslySetInnerHTML={{ __html: t.svg }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">
                          {t.emoji}
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-black text-[#3D3548] flex items-center gap-1.5 text-center leading-tight">
                      <span aria-hidden>{t.emoji}</span>
                      {t.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
