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
 * Strokes are drawn with `quadraticCurveTo` between consecutive
 * midpoints so brush lines look hand-drawn instead of pixelated when
 * the kid swings the cursor fast. Stylus / pencil pressure (when
 * available via `PointerEvent.pressure`) modulates the line width
 * inside the stroke.
 *
 * Boundary-aware FILL bucket
 * ──────────────────────────
 * On every template change we rasterise the SVG to a hidden boundary
 * canvas at the same DPR resolution. The flood fill BFS walks the
 * paint-canvas pixel data; at each pixel it samples the boundary
 * canvas alpha — if the alpha exceeds the threshold we treat that
 * cell as a wall and stop. The result: tapping inside a closed
 * outline floods only that region, exactly the colouring-book
 * behaviour.
 *
 * Stickers
 * ────────
 * Tap with the sticker tool active and the selected emoji is rendered
 * to the canvas via `ctx.fillText` at the size of the current brush
 * (×8 for visibility). Stickers commit to the paint canvas like
 * brush strokes, so undo / eraser / save all work on them.
 *
 * Brush preview cursor
 * ────────────────────
 * A pointer-events:none div follows the mouse / pen and previews the
 * current brush size + colour. Hidden on touch devices (no hover
 * concept). Updated via ref + direct DOM writes to avoid React
 * re-renders on every move event.
 *
 * Save + Celebration
 * ──────────────────
 * "Save" composites template + paint into an offscreen canvas, kicks
 * off a PNG download, then opens a small Wonder-Owl celebration
 * modal so the kid feels their work was noticed. "Print" opens the
 * browser print dialog with just the composited artwork visible.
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
  PaintBucket,
  Sticker as StickerIcon,
  Printer,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import {
  TEMPLATES,
  COLORS,
  BRUSH_SIZES,
  STICKERS,
  type DrawTemplate,
} from "@/lib/draw/templates";

const LOGICAL_W = 1000;
const LOGICAL_H = 750;
const UNDO_DEPTH = 12;
const BOUNDARY_ALPHA_THRESHOLD = 70;

type Tool = "brush" | "fill" | "eraser" | "sticker";

export default function PaintCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  /** Offscreen canvas of just the template outline — used as a
   *  boundary map by the flood-fill bucket. */
  const boundaryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundaryDataRef = useRef<Uint8ClampedArray | null>(null);

  /** Cursor preview element — follows the pointer; pointer-events: none. */
  const cursorRef = useRef<HTMLDivElement>(null);

  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(BRUSH_SIZES[1].value);
  const [tool, setTool] = useState<Tool>("brush");
  const [sticker, setSticker] = useState(STICKERS[0]);
  const [template, setTemplate] = useState<DrawTemplate>(TEMPLATES[0]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const [undoTick, setUndoTick] = useState(0);

  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  /** Midpoint of the previous two stroke segments — needed for
   *  quadratic smoothing. */
  const prevMidRef = useRef<{ x: number; y: number } | null>(null);

  /** Initial canvas setup — runs once. */
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = LOGICAL_W * dpr;
    c.height = LOGICAL_H * dpr;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctxRef.current = ctx;
  }, []);

  /** Rasterise current template SVG to the boundary canvas every time
   *  the template changes — so the fill bucket knows where the lines
   *  are. Async because <img> load is async. */
  useEffect(() => {
    if (!template.svg) {
      boundaryCanvasRef.current = null;
      boundaryDataRef.current = null;
      return;
    }
    const dpr = window.devicePixelRatio || 1;
    const off = document.createElement("canvas");
    off.width = LOGICAL_W * dpr;
    off.height = LOGICAL_H * dpr;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const svgSource = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGICAL_W} ${LOGICAL_H}" width="${off.width}" height="${off.height}">${template.svg}</svg>`;
    const blob = new Blob([svgSource], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, off.width, off.height);
      boundaryCanvasRef.current = off;
      boundaryDataRef.current = ctx.getImageData(0, 0, off.width, off.height).data;
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, [template]);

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
    redoStack.current = [];
    setUndoTick((t) => t + 1);
  }

  /** Parse a "#RRGGBB" string to a 32-bit ABGR int for fast pixel
   *  writes via Uint32Array. */
  function colorToRgba(hex: string): [number, number, number] {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  }

  /** Boundary-aware flood fill. BFS over pixel data; stops at the
   *  template lines (sampled from the boundary canvas) and at any
   *  pre-existing paint that differs from the click target. */
  function floodFill(startX: number, startY: number, fillHex: string) {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const bx = Math.floor(startX * dpr);
    const by = Math.floor(startY * dpr);
    const w = canvas.width;
    const h = canvas.height;
    if (bx < 0 || by < 0 || bx >= w || by >= h) return;

    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    const boundary = boundaryDataRef.current;

    const startIdx = (by * w + bx) * 4;
    // Don't start fill on a boundary line.
    if (boundary && boundary[startIdx + 3] > BOUNDARY_ALPHA_THRESHOLD) return;

    const sr = data[startIdx],
      sg = data[startIdx + 1],
      sb = data[startIdx + 2],
      sa = data[startIdx + 3];
    const [fr, fg, fb] = colorToRgba(fillHex);
    if (sr === fr && sg === fg && sb === fb && sa === 255) return;

    pushUndoSnapshot();

    // Stack-based scanline fill. Faster than naive BFS — pushes one
    // span per row instead of one pixel per row.
    const stack: number[] = [bx, by];
    while (stack.length) {
      const y = stack.pop()!;
      let x = stack.pop()!;
      // Walk left to find the start of the span on this row.
      while (x >= 0) {
        const idx = (y * w + x) * 4;
        if (boundary && boundary[idx + 3] > BOUNDARY_ALPHA_THRESHOLD) break;
        if (
          data[idx] !== sr ||
          data[idx + 1] !== sg ||
          data[idx + 2] !== sb ||
          data[idx + 3] !== sa
        )
          break;
        x--;
      }
      x++;
      let spanAbove = false;
      let spanBelow = false;
      while (x < w) {
        const idx = (y * w + x) * 4;
        if (boundary && boundary[idx + 3] > BOUNDARY_ALPHA_THRESHOLD) break;
        if (
          data[idx] !== sr ||
          data[idx + 1] !== sg ||
          data[idx + 2] !== sb ||
          data[idx + 3] !== sa
        )
          break;
        data[idx] = fr;
        data[idx + 1] = fg;
        data[idx + 2] = fb;
        data[idx + 3] = 255;
        // Check pixel above
        if (y > 0) {
          const aIdx = ((y - 1) * w + x) * 4;
          const aBoundary =
            !!boundary && boundary[aIdx + 3] > BOUNDARY_ALPHA_THRESHOLD;
          const aMatches =
            !aBoundary &&
            data[aIdx] === sr &&
            data[aIdx + 1] === sg &&
            data[aIdx + 2] === sb &&
            data[aIdx + 3] === sa;
          if (!spanAbove && aMatches) {
            stack.push(x, y - 1);
            spanAbove = true;
          } else if (spanAbove && !aMatches) {
            spanAbove = false;
          }
        }
        // Check pixel below
        if (y < h - 1) {
          const bIdx = ((y + 1) * w + x) * 4;
          const bBoundary =
            !!boundary && boundary[bIdx + 3] > BOUNDARY_ALPHA_THRESHOLD;
          const bMatches =
            !bBoundary &&
            data[bIdx] === sr &&
            data[bIdx + 1] === sg &&
            data[bIdx + 2] === sb &&
            data[bIdx + 3] === sa;
          if (!spanBelow && bMatches) {
            stack.push(x, y + 1);
            spanBelow = true;
          } else if (spanBelow && !bMatches) {
            spanBelow = false;
          }
        }
        x++;
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  /** Drop a sticker emoji onto the canvas at logical coords. Commits
   *  to the paint layer (undo / eraser / save all see it). */
  function placeSticker(x: number, y: number, emoji: string) {
    const ctx = ctxRef.current;
    if (!ctx) return;
    pushUndoSnapshot();
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.font = `${size * 8}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, x, y);
    ctx.restore();
  }

  function onPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const ctx = ctxRef.current;
    if (!ctx) return;
    const p = pointToLogical(e);
    if (!p) return;

    // Fill tool — one-shot click, no drag.
    if (tool === "fill") {
      floodFill(p.x, p.y, color);
      return;
    }

    // Sticker — one-shot drop.
    if (tool === "sticker") {
      placeSticker(p.x, p.y, sticker);
      return;
    }

    pushUndoSnapshot();
    drawingRef.current = true;
    lastPtRef.current = p;
    prevMidRef.current = p;
    try {
      canvasRef.current?.setPointerCapture(e.pointerId);
    } catch (_) {}

    const pressureBoost =
      e.pointerType === "pen" && e.pressure > 0 ? 0.4 + e.pressure * 1.2 : 1;
    ctx.lineWidth = size * pressureBoost;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalCompositeOperation =
      tool === "eraser" ? "destination-out" : "source-over";

    // Tap-only stroke (single dot)
    ctx.beginPath();
    ctx.arc(p.x, p.y, (ctx.lineWidth as number) / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function onPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    updateCursorPreview(e);

    if (!drawingRef.current) return;
    if (tool === "fill" || tool === "sticker") return;
    const ctx = ctxRef.current;
    const last = lastPtRef.current;
    const prevMid = prevMidRef.current;
    if (!ctx || !last || !prevMid) return;
    const p = pointToLogical(e);
    if (!p) return;

    // Quadratic smoothing — draw a curve from the previous midpoint
    // through the previous point to the new midpoint. This gives soft
    // arcs instead of jagged segments when the kid swings fast.
    const mid = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 };

    // Pressure modulation on stylus / pencil only.
    const pressureBoost =
      e.pointerType === "pen" && e.pressure > 0 ? 0.4 + e.pressure * 1.2 : 1;
    ctx.lineWidth = size * pressureBoost;

    ctx.beginPath();
    ctx.moveTo(prevMid.x, prevMid.y);
    ctx.quadraticCurveTo(last.x, last.y, mid.x, mid.y);
    ctx.stroke();

    lastPtRef.current = p;
    prevMidRef.current = mid;
  }

  function onPointerEnd(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (drawingRef.current) {
      drawingRef.current = false;
      lastPtRef.current = null;
      prevMidRef.current = null;
      try {
        if (e?.pointerId !== undefined) {
          canvasRef.current?.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    }
    hideCursorPreview();
  }

  /* ──────────── Brush preview cursor ──────────── */

  function updateCursorPreview(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (e.pointerType === "touch") {
      hideCursorPreview();
      return;
    }
    const cursor = cursorRef.current;
    const canvas = canvasRef.current;
    if (!cursor || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / LOGICAL_W;
    const diameter = Math.max(8, size * scale);
    cursor.style.opacity = "1";
    cursor.style.width = `${diameter}px`;
    cursor.style.height = `${diameter}px`;
    cursor.style.left = `${e.clientX - rect.left}px`;
    cursor.style.top = `${e.clientY - rect.top}px`;
    if (tool === "eraser") {
      cursor.style.borderColor = "#3D3548";
      cursor.style.background = "rgba(255,255,255,0.5)";
    } else if (tool === "fill") {
      cursor.style.borderColor = color;
      cursor.style.background = `${color}33`;
    } else if (tool === "sticker") {
      cursor.style.borderColor = "#7C3AED";
      cursor.style.background = "rgba(124,58,237,0.15)";
    } else {
      cursor.style.borderColor = color;
      cursor.style.background = `${color}55`;
    }
  }

  function hideCursorPreview() {
    const cursor = cursorRef.current;
    if (cursor) cursor.style.opacity = "0";
  }

  /* ──────────── Undo / redo / clear ──────────── */

  const undo = useCallback(() => {
    const ctx = ctxRef.current;
    const c = canvasRef.current;
    if (!ctx || !c) return;
    const last = undoStack.current.pop();
    if (!last) return;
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
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.restore();
  }, []);

  function selectTemplate(next: DrawTemplate) {
    if (next.id !== template.id) {
      clearAll();
      setTemplate(next);
    }
    setGalleryOpen(false);
  }

  /* ──────────── Save / Print ──────────── */

  /** Composite template + canvas into a single PNG blob. Reused by
   *  both saveAsPng and printArt. */
  async function compositeToBlob(): Promise<Blob | null> {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const out = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    out.width = LOGICAL_W * dpr;
    out.height = LOGICAL_H * dpr;
    const octx = out.getContext("2d");
    if (!octx) return null;
    octx.fillStyle = "#FFFEF7";
    octx.fillRect(0, 0, out.width, out.height);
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
    octx.drawImage(canvas, 0, 0, out.width, out.height);
    return new Promise((resolve) =>
      out.toBlob((b) => resolve(b), "image/png"),
    );
  }

  async function saveAsPng() {
    const blob = await compositeToBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wondertales-art-${template.id}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    // Celebrate
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  }

  async function printArt() {
    const blob = await compositeToBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const w = window.open("", "_blank", "noopener,noreferrer");
    if (!w) {
      // Popup blocked — fall back to download.
      const a = document.createElement("a");
      a.href = url;
      a.download = `wondertales-art-${template.id}-${Date.now()}.png`;
      a.click();
      return;
    }
    w.document.write(
      `<html><head><title>Print artwork</title><style>
        @page { margin: 12mm; }
        html, body { margin: 0; background: #fff; }
        img { display: block; width: 100%; max-height: 100vh; object-fit: contain; }
      </style></head><body>
        <img src="${url}" onload="window.focus(); window.print();" />
      </body></html>`,
    );
    w.document.close();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  const canUndo = undoStack.current.length > 0;
  const canRedo = redoStack.current.length > 0;
  void undoTick;

  return (
    <div className="wt-paint-root fixed inset-0 flex flex-col bg-[#FFFDD0] overflow-hidden">
      {/* Top bar */}
      <header className="wt-paint-topbar flex-shrink-0 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 bg-white border-b border-[#E5E5E5] shadow-sm">
        <Link
          href="/child/dashboard"
          aria-label="Back to home"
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
          <ImageIcon size={16} aria-hidden />{" "}
          <span className="hidden sm:inline">Pictures</span>
        </button>
        <button
          type="button"
          onClick={printArt}
          aria-label="Print"
          className="inline-flex items-center justify-center bg-white border border-[#E5E5E5] hover:bg-[#FFFDD0] text-[#3D3548] w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-xl font-black text-xs sm:text-sm shadow-sm active:scale-95 transition-transform whitespace-nowrap"
        >
          <Printer size={16} aria-hidden />
          <span className="hidden sm:inline ml-1.5">Print</span>
        </button>
        <button
          type="button"
          onClick={saveAsPng}
          className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D85368] text-white px-3 py-2 rounded-xl font-black text-xs sm:text-sm shadow active:scale-95 transition-transform whitespace-nowrap"
        >
          <Download size={16} aria-hidden />{" "}
          <span className="hidden sm:inline">Save</span>
        </button>
      </header>

      {/* Tool-strip + canvas stack.
          Default: column (tool strip above canvas). Landscape phone /
          short-viewport: row (tool strip on the right of the canvas) —
          handled by the CSS at the bottom of this component. */}
      <div className="wt-paint-stack flex-1 min-h-0 flex flex-col">
      {/* Tool strip */}
      <div className="wt-paint-toolstrip relative flex-shrink-0 bg-white border-b border-[#E5E5E5] overflow-x-auto">
        <div className="wt-paint-toolstrip-inner flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2 sm:py-3 min-w-fit">
          {/* Colours */}
          <div className="wt-paint-group flex items-center gap-1.5 sm:gap-2">
            {COLORS.map((c) => {
              const active = c === color && tool !== "eraser";
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    if (tool === "eraser") setTool("brush");
                  }}
                  aria-label={`Colour ${c}`}
                  aria-pressed={active}
                  className={`rounded-full transition-transform active:scale-90 w-7 h-7 sm:w-8 sm:h-8 ${
                    active ? "scale-110 ring-4 ring-offset-2 ring-[#3D3548]/30" : ""
                  }`}
                  style={{
                    background: c,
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

          <div className="wt-paint-divider h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Brush sizes */}
          <div className="wt-paint-group flex items-center gap-1.5 sm:gap-2">
            {BRUSH_SIZES.map((b) => {
              const active = b.value === size;
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setSize(b.value)}
                  aria-label={`Brush size ${b.label}`}
                  aria-pressed={active}
                  className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl transition-all active:scale-90 ${
                    active ? "bg-[#FFD93D] shadow" : "bg-[#F8F9FA] hover:bg-[#FFF6CC]"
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

          <div className="wt-paint-divider h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Tools */}
          <div className="wt-paint-group flex items-center gap-1.5 sm:gap-2">
            <ToolButton
              label="Brush"
              active={tool === "brush"}
              onClick={() => setTool("brush")}
            >
              <Paintbrush size={18} aria-hidden />
            </ToolButton>
            <ToolButton
              label="Fill"
              active={tool === "fill"}
              onClick={() => setTool("fill")}
            >
              <PaintBucket size={18} aria-hidden />
            </ToolButton>
            <ToolButton
              label="Sticker"
              active={tool === "sticker"}
              onClick={() => {
                setTool("sticker");
                setStickerOpen((v) => !v);
              }}
            >
              <StickerIcon size={18} aria-hidden />
            </ToolButton>
            <ToolButton
              label="Eraser"
              active={tool === "eraser"}
              onClick={() => setTool("eraser")}
            >
              <Eraser size={18} aria-hidden />
            </ToolButton>
          </div>

          <div className="wt-paint-divider h-8 w-px bg-[#E5E5E5] flex-shrink-0" />

          {/* Actions */}
          <div className="wt-paint-group flex items-center gap-1.5 sm:gap-2">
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
        {/* Scroll-hint fade gradient — sits over the right edge of the
            tool strip on phone so the kid sees there's more content
            past the visible area. Hidden in landscape (vertical strip
            doesn't need it). */}
        <div
          aria-hidden
          className="wt-paint-toolstrip-fade pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent sm:w-10"
        />
      </div>

      {/* Canvas area */}
      <div
        ref={wrapperRef}
        className="wt-paint-canvas-wrap flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-hidden bg-gradient-to-br from-[#FFFDD0] to-[#FFF1E5] relative"
      >
        <div
          className="wt-paint-canvas-card relative rounded-3xl shadow-xl overflow-hidden bg-[#FFFEF7] border-4 border-white"
          style={{
            aspectRatio: `${LOGICAL_W} / ${LOGICAL_H}`,
            // 100dvh (dynamic viewport height) so the canvas accounts
            // for iOS Safari's collapsing URL bar — `100vh` would
            // briefly oversize the canvas at first paint, then snap.
            width:
              "min(100%, calc((100dvh - 220px) * (1000 / 750)))",
            maxWidth: "100%",
            maxHeight: "100%",
          }}
        >
          {template.svg && (
            <svg
              viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
              aria-hidden
              className="absolute inset-0 w-full h-full pointer-events-none"
              dangerouslySetInnerHTML={{ __html: template.svg }}
            />
          )}
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={onPointerEnd}
            onPointerEnter={updateCursorPreview}
            className="absolute inset-0 w-full h-full"
            style={{
              touchAction: "none",
              cursor: tool === "sticker" ? "default" : "none",
            }}
          />
          {/* Brush preview cursor */}
          <div
            ref={cursorRef}
            aria-hidden
            className="absolute pointer-events-none rounded-full"
            style={{
              transform: "translate(-50%, -50%)",
              borderWidth: 2,
              borderStyle: "solid",
              borderColor: color,
              transition: "opacity 120ms ease",
              opacity: 0,
              boxShadow: "0 0 6px rgba(0,0,0,0.15)",
            }}
          />
        </div>

        {/* Sticker picker tray — opens when sticker tool is selected */}
        {stickerOpen && (
          <div
            role="dialog"
            aria-label="Choose a sticker"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-2xl border-2 border-[#FFD93D] p-3 sm:p-4 max-w-[92vw]"
            style={{
              animation: "wt-sticker-tray-in 200ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-black uppercase tracking-wider text-[#707070]">
                Sticker
              </p>
              <button
                type="button"
                onClick={() => setStickerOpen(false)}
                aria-label="Close stickers"
                className="p-1 rounded-lg hover:bg-[#FFFDD0] text-[#707070]"
              >
                <X size={14} aria-hidden />
              </button>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 sm:gap-2">
              {STICKERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSticker(s);
                  }}
                  aria-label={`Sticker ${s}`}
                  aria-pressed={s === sticker}
                  className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all active:scale-90 text-2xl ${
                    s === sticker
                      ? "bg-[#FFD93D] shadow ring-2 ring-[#E96479]/40"
                      : "bg-[#F8F9FA] hover:bg-[#FFF6CC]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="text-[11px] font-bold text-[#A0A0A0] mt-2 text-center">
              Tap the canvas to drop. Brush size = sticker size.
            </p>
          </div>
        )}

        {/* Saved-toast celebration */}
        {savedToast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-white rounded-3xl shadow-2xl border-4 border-[#FFD93D] px-5 py-3 flex items-center gap-3 max-w-md w-[calc(100%-2rem)]"
            style={{
              animation:
                "wt-save-toast-in 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
            }}
          >
            <div className="flex-shrink-0">
              <WonderOwl mood="celebrating" size={56} />
            </div>
            <div className="min-w-0">
              <p className="font-black text-[#3D3548] text-base leading-tight">
                Beautiful art saved!
              </p>
              <p className="text-xs font-bold text-[#707070] mt-0.5 truncate">
                Check your downloads folder.
              </p>
            </div>
          </div>
        )}
      </div>
      </div>{/* /wt-paint-stack */}

      {/* Template gallery */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
          onClick={() => setGalleryOpen(false)}
        >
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

      <style>{`
        @keyframes wt-sticker-tray-in {
          from { transform: translate(-50%, 24px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
        @keyframes wt-save-toast-in {
          from { transform: translate(-50%, -16px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }

        /* Landscape phone layout. When the viewport is short AND wide
           (e.g. iPhone rotated, small Android tablet in landscape) the
           default stacked layout leaves the canvas as a sliver because
           the header + tool strip eat most of the height. Flip to a
           side-by-side layout: tool strip becomes a vertical column
           pinned to the right, canvas gets the full remaining width
           and the FULL viewport height (minus the header). */
        @media (max-height: 540px) and (orientation: landscape) {
          .wt-paint-stack {
            flex-direction: row !important;
          }
          .wt-paint-toolstrip {
            border-bottom: none !important;
            border-left: 1px solid #E5E5E5;
            overflow-x: hidden !important;
            overflow-y: auto;
            flex-shrink: 0;
            width: auto;
            height: 100%;
            order: 2;
          }
          .wt-paint-toolstrip-inner {
            flex-direction: column !important;
            min-width: 0 !important;
            padding: 8px 6px !important;
            gap: 10px !important;
            align-items: center;
          }
          .wt-paint-toolstrip .wt-paint-group {
            flex-direction: column;
            gap: 6px;
          }
          .wt-paint-divider {
            height: 1px !important;
            width: 28px !important;
          }
          /* The right-side fade hint only makes sense for the
             horizontal scrollable strip; hide it when the strip is
             vertical. */
          .wt-paint-toolstrip-fade {
            display: none !important;
          }
          .wt-paint-canvas-wrap {
            order: 1;
            padding: 6px !important;
          }
          .wt-paint-canvas-card {
            width: min(100%, calc((100dvh - 64px) * (1000 / 750))) !important;
            max-height: calc(100dvh - 64px) !important;
            border-width: 2px !important;
          }
        }
      `}</style>
    </div>
  );
}

function ToolButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-90 ${
        active
          ? "bg-[#FFD93D] text-[#3D3548] shadow"
          : "bg-[#F8F9FA] text-[#707070] hover:bg-[#FFF6CC]"
      }`}
    >
      {children}
    </button>
  );
}
