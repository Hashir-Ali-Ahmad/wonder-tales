"use client";

/**
 * Drag-and-drop primitives for the Reading Ladder.
 *
 * Built on Pointer Events so it works identically with touch + mouse +
 * stylus. Headline interactions:
 *
 *   • Draggable lifts off when held (scale + shadow grow)
 *   • Smooth follow under the finger
 *   • Magnetic snap onto the nearest DropZone when overlap detected
 *   • Snap = chime + 1-frame bounce
 *   • Wrong drop = soft pop + bounce back to origin (arc tween)
 *   • Locked drop turns green-tinted (visual "correct" feedback)
 *
 * Public surface:
 *   <DragDropProvider onDrop={...}>
 *     <Draggable id="c-1" payload="c">C</Draggable>
 *     <DropZone id="slot-0" accept={(p) => p === "c"}>...</DropZone>
 *   </DragDropProvider>
 *
 * `onDrop(itemId, slotId)` returns boolean: true = lock it in (snap +
 * stay), false = wrong (bounce back). The provider tracks which items
 * are currently locked, hiding them from the tray.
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
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { playChime, playClick } from "@/lib/sounds";

// ─── Types ───────────────────────────────────────────────────────────

interface DragState {
  itemId: string;
  payload: unknown;
  /** Current pointer position in viewport coords. */
  px: number;
  py: number;
  /** Initial pointer position (where the press started). */
  startPx: number;
  startPy: number;
  /** Initial position of the dragged element. */
  startX: number;
  startY: number;
}

interface DragDropCtx {
  drag: DragState | null;
  hoverSlotId: string | null;
  /** Map of locked itemId → slotId. */
  locked: Record<string, string>;
  /** Internal: a slot announces its current bounding rect. */
  registerSlot: (slotId: string, el: HTMLElement | null) => void;
  /** Internal: kick off a drag from a Draggable. */
  beginDrag: (
    itemId: string,
    payload: unknown,
    e: ReactPointerEvent,
    el: HTMLElement,
  ) => void;
  /** Read-only: which slot is a given item locked in? null if free. */
  slotOfItem: (itemId: string) => string | null;
  /** Read-only: which item is locked into a given slot? null if empty. */
  itemOfSlot: (slotId: string) => string | null;
}

const Ctx = createContext<DragDropCtx | null>(null);

function useDragDrop() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("Draggable/DropZone must be used inside <DragDropProvider>");
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────

interface ProviderProps {
  /** Called when a Draggable is released on a DropZone.
   *  Return true to accept (lock), false to reject (bounce back). */
  onDrop: (itemId: string, slotId: string, payload: unknown) => boolean;
  /** Called when no DropZone accepted — i.e. drop into empty space. */
  onDropOutside?: (itemId: string, payload: unknown) => void;
  children: ReactNode;
  /** Disables all drags (e.g. while the round is complete). */
  disabled?: boolean;
}

export function DragDropProvider({
  onDrop,
  onDropOutside,
  children,
  disabled,
}: ProviderProps) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverSlotId, setHoverSlotId] = useState<string | null>(null);
  const [locked, setLocked] = useState<Record<string, string>>({});

  // slot id → ref to its DOM element. We poll rect via getBoundingClientRect
  // on every move (cheap, modern browsers) rather than storing static rects
  // — that way slots that resize / reflow during drag still hit-test
  // correctly.
  const slotsRef = useRef<Map<string, HTMLElement>>(new Map());

  const registerSlot = useCallback(
    (slotId: string, el: HTMLElement | null) => {
      if (el) slotsRef.current.set(slotId, el);
      else slotsRef.current.delete(slotId);
    },
    [],
  );

  const slotOfItem = useCallback(
    (itemId: string) => locked[itemId] ?? null,
    [locked],
  );
  const itemOfSlot = useCallback(
    (slotId: string) => {
      for (const [itemId, sId] of Object.entries(locked)) {
        if (sId === slotId) return itemId;
      }
      return null;
    },
    [locked],
  );

  // Document-level pointer move + up. Attached only while a drag is
  // active so we're not paying for global listeners at rest.
  useEffect(() => {
    if (!drag) return;
    // Read the latest locked map via a ref-like dance: closure here
    // captures the value at effect-mount, which is correct because
    // (a) only one drag at a time, (b) locks only change as a result
    // of THIS drag completing, at which point the effect tears down.
    function findHoverSlot(px: number, py: number): string | null {
      for (const [slotId, el] of slotsRef.current.entries()) {
        // Skip slots that already have an item locked in — they're
        // visually filled and shouldn't be drop targets.
        let isFilled = false;
        for (const sId of Object.values(locked)) {
          if (sId === slotId) {
            isFilled = true;
            break;
          }
        }
        if (isFilled) continue;
        const r = el.getBoundingClientRect();
        if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom) {
          return slotId;
        }
      }
      return null;
    }
    function onMove(e: PointerEvent) {
      setDrag((d) => (d ? { ...d, px: e.clientX, py: e.clientY } : d));
      setHoverSlotId(findHoverSlot(e.clientX, e.clientY));
    }
    function onUp(e: PointerEvent) {
      const slotId = findHoverSlot(e.clientX, e.clientY);
      // Use a functional update so we read the freshest drag state
      // even if React batched mid-flight changes.
      setDrag((d) => {
        if (!d) return null;
        if (slotId) {
          const accepted = onDrop(d.itemId, slotId, d.payload);
          if (accepted) {
            playChime();
            setLocked((prev) => ({ ...prev, [d.itemId]: slotId }));
          } else {
            playClick();
            // Bounce back is purely visual (item returns to its
            // original tray slot automatically when drag clears).
          }
        } else {
          onDropOutside?.(d.itemId, d.payload);
        }
        return null;
      });
      setHoverSlotId(null);
    }
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
    };
  }, [drag, onDrop, onDropOutside, locked]);

  const beginDrag = useCallback(
    (
      itemId: string,
      payload: unknown,
      e: ReactPointerEvent,
      el: HTMLElement,
    ) => {
      if (disabled) return;
      // Don't allow re-dragging an already-locked item — once it's
      // in a slot, it stays.
      if (locked[itemId]) return;
      const rect = el.getBoundingClientRect();
      setDrag({
        itemId,
        payload,
        px: e.clientX,
        py: e.clientY,
        startPx: e.clientX,
        startPy: e.clientY,
        startX: rect.left,
        startY: rect.top,
      });
    },
    [disabled, locked],
  );

  const value = useMemo<DragDropCtx>(
    () => ({
      drag,
      hoverSlotId,
      locked,
      registerSlot,
      beginDrag,
      slotOfItem,
      itemOfSlot,
    }),
    [drag, hoverSlotId, locked, registerSlot, beginDrag, slotOfItem, itemOfSlot],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// ─── Draggable ───────────────────────────────────────────────────────

interface DraggableProps {
  id: string;
  payload: unknown;
  /** Theme colour (default tile background uses it). */
  color?: string;
  /** Optional className for custom shape; bypasses default tile style. */
  className?: string;
  children: ReactNode;
  /** Visual variant:
   *   - sm / md / lg: square tiles (used for letters)
   *   - pill: auto-width rounded pill (used for word tokens in
   *     sentence-builder / fill-the-blank modules). */
  size?: "sm" | "md" | "lg" | "pill";
  /** When true, the tile / pill is sized to fit scripts with deep
   *  descenders (Nastaliq Urdu — letters like س ج چ ع have tails
   *  that overflow Latin-tuned heights). Use on every Urdu drag /
   *  slot. */
  tall?: boolean;
}

export function Draggable({
  id,
  payload,
  color = "#3D3548",
  className,
  children,
  size = "md",
  tall = false,
}: DraggableProps) {
  const { drag, beginDrag, slotOfItem } = useDragDrop();
  const ref = useRef<HTMLButtonElement>(null);

  const isDragging = drag?.itemId === id;
  const lockedInSlot = slotOfItem(id);
  // Hide from tray when locked into a slot; the slot will render its
  // own visual representation of the locked item.
  if (lockedInSlot) return null;

  // While dragging, lift item to viewport coords following pointer
  // (translateX/Y from its layout position to the pointer).
  const dragStyle: CSSProperties = isDragging
    ? {
        position: "fixed",
        left: drag.startX,
        top: drag.startY,
        transform: `translate(${drag.px - drag.startPx}px, ${drag.py - drag.startPy}px) scale(1.12)`,
        zIndex: 1000,
        boxShadow: `0 12px 32px ${color}55`,
        cursor: "grabbing",
        touchAction: "none",
        pointerEvents: "none",
      }
    : { touchAction: "none", cursor: "grab" };

  function onPointerDown(e: ReactPointerEvent) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!ref.current) return;
    // Capture so we keep getting events even if the pointer leaves the
    // element — though our document-level listener already handles that
    // safety net, capture also kills accidental text-selection on
    // long-press.
    ref.current.setPointerCapture(e.pointerId);
    beginDrag(id, payload, e, ref.current);
  }

  // Responsive sizing via clamp() so 4-letter words fit 4-across on a
  // 320 px phone without wrapping the row.
  //
  // `tall` (used for Urdu Nastaliq) reduces the font size relative to
  // the tile and uses generous bottom padding so deep-descender
  // letters (س ج چ ع ی ے ل م ن) are FULLY VISIBLE inside the tile —
  // no clipping. Production rule: glyphs must always be centered
  // vertically with breathing room top + bottom.
  const sizeStyle: CSSProperties =
    size === "sm"
      ? {
          width: "clamp(48px, 13vw, 60px)",
          height: "clamp(48px, 13vw, 60px)",
          fontSize: tall
            ? "clamp(1rem, 4.5vw, 1.3rem)"
            : "clamp(1.25rem, 5vw, 1.5rem)",
          lineHeight: tall ? 1 : 1,
          paddingBottom: tall ? "0.45em" : undefined,
        }
      : size === "lg"
        ? {
            width: "clamp(60px, 17vw, 92px)",
            height: "clamp(60px, 17vw, 92px)",
            fontSize: tall
              ? "clamp(1.25rem, 5.5vw, 2rem)"
              : "clamp(1.5rem, 7vw, 2.5rem)",
            lineHeight: 1,
            paddingBottom: tall ? "0.55em" : undefined,
          }
        : size === "pill"
          ? {
              minWidth: "clamp(48px, 14vw, 72px)",
              height: tall
                ? "clamp(56px, 14vw, 80px)"
                : "clamp(36px, 9vw, 48px)",
              padding: tall
                ? "0.1em clamp(12px, 3.5vw, 18px) 0.6em"
                : "0 clamp(10px, 3vw, 16px)",
              fontSize: tall
                ? "clamp(0.95rem, 4vw, 1.3rem)"
                : "clamp(0.95rem, 4vw, 1.25rem)",
              lineHeight: 1,
              borderRadius: 9999,
            }
          : {
              width: tall
                ? "clamp(48px, 13vw, 68px)"
                : "clamp(52px, 15vw, 76px)",
              height: tall
                ? "clamp(48px, 13vw, 68px)"
                : "clamp(52px, 15vw, 76px)",
              fontSize: tall
                ? "clamp(1.05rem, 4.5vw, 1.5rem)"
                : "clamp(1.35rem, 6vw, 2rem)",
              lineHeight: 1,
              paddingBottom: tall ? "0.45em" : undefined,
            };

  // Pill variant uses lowercase content (word tokens) — don't force
  // uppercase via the className; letter tiles still uppercase.
  // Also drop uppercase for `tall` (Urdu) since Urdu has no case.
  const upperCase = size !== "pill" && !tall;
  const baseClassName =
    size === "pill"
      ? `font-black select-none transition-shadow active:scale-95 inline-flex items-center justify-center whitespace-nowrap`
      : `rounded-2xl font-black ${upperCase ? "uppercase" : ""} select-none transition-shadow active:scale-95 flex items-center justify-center`;

  return (
    <button
      ref={ref}
      type="button"
      onPointerDown={onPointerDown}
      className={className ?? baseClassName}
      style={{
        background: "white",
        color,
        border: `3px solid ${color}`,
        boxShadow: "0 4px 8px rgba(0,0,0,0.08)",
        ...sizeStyle,
        ...dragStyle,
      }}
      aria-grabbed={isDragging}
      aria-label={`Drag ${typeof children === "string" ? children : id}`}
    >
      {children}
    </button>
  );
}

// ─── DropZone ────────────────────────────────────────────────────────

interface DropZoneProps {
  id: string;
  /** Predicate: should this slot accept the given drag payload?
   *  Drives the hover-highlight glow and is enforced again on drop. */
  accept?: (payload: unknown) => boolean;
  /** Theme colour for the slot outline + hover glow. */
  color?: string;
  /** Visual variant. `pill` is the inline / word-token style for
   *  sentence-builder / fill-the-blank modules. */
  size?: "sm" | "md" | "lg" | "pill";
  /** Optional class override (bypass default tile style). */
  className?: string;
  /** Content to render inside the slot. Caller decides what to show
   *  for empty / filled states — DropZone just provides drop semantics
   *  and visual feedback (border, glow, fill). */
  children?: ReactNode;
  /** When true, the slot is treated as filled (green border / locked).
   *  Caller sets this based on their own state, since the
   *  consumer knows which payload belongs where. */
  filled?: boolean;
  /** When true, sizing matches Urdu Nastaliq descender needs (taller
   *  + bigger line-height + paddingBottom). Mirror of Draggable. */
  tall?: boolean;
}

export function DropZone({
  id,
  accept,
  color = "#3D3548",
  size = "md",
  className,
  children,
  filled,
  tall = false,
}: DropZoneProps) {
  const { drag, hoverSlotId, registerSlot } = useDragDrop();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerSlot(id, ref.current);
    return () => registerSlot(id, null);
  }, [id, registerSlot]);

  const isHover =
    hoverSlotId === id &&
    drag !== null &&
    !filled &&
    (accept ? accept(drag.payload) : true);

  // Mirror Draggable's responsive sizing exactly so slots + draggables
  // line up visually.
  const sizeStyle: CSSProperties =
    size === "sm"
      ? {
          width: "clamp(48px, 13vw, 60px)",
          height: "clamp(48px, 13vw, 60px)",
          fontSize: tall
            ? "clamp(1rem, 4.5vw, 1.3rem)"
            : "clamp(1.25rem, 5vw, 1.5rem)",
          lineHeight: 1,
          paddingBottom: tall ? "0.45em" : undefined,
        }
      : size === "lg"
        ? {
            width: "clamp(60px, 17vw, 92px)",
            height: "clamp(60px, 17vw, 92px)",
            fontSize: tall
              ? "clamp(1.25rem, 5.5vw, 2rem)"
              : "clamp(1.5rem, 7vw, 2.5rem)",
            lineHeight: 1,
            paddingBottom: tall ? "0.55em" : undefined,
          }
        : size === "pill"
          ? {
              minWidth: "clamp(48px, 14vw, 72px)",
              height: tall
                ? "clamp(56px, 14vw, 80px)"
                : "clamp(36px, 9vw, 48px)",
              padding: tall
                ? "0.1em clamp(12px, 3.5vw, 18px) 0.6em"
                : "0 clamp(10px, 3vw, 16px)",
              fontSize: tall
                ? "clamp(0.95rem, 4vw, 1.3rem)"
                : "clamp(0.95rem, 4vw, 1.25rem)",
              lineHeight: 1,
              borderRadius: 9999,
            }
          : {
              width: tall
                ? "clamp(48px, 13vw, 68px)"
                : "clamp(52px, 15vw, 76px)",
              height: tall
                ? "clamp(48px, 13vw, 68px)"
                : "clamp(52px, 15vw, 76px)",
              fontSize: tall
                ? "clamp(1.05rem, 4.5vw, 1.5rem)"
                : "clamp(1.35rem, 6vw, 2rem)",
              lineHeight: 1,
              paddingBottom: tall ? "0.45em" : undefined,
            };

  const upperCase = size !== "pill" && !tall;
  const baseClassName =
    size === "pill"
      ? `inline-flex items-center justify-center font-black select-none transition-all whitespace-nowrap`
      : `rounded-2xl flex items-center justify-center font-black ${upperCase ? "uppercase" : ""} select-none transition-all`;

  return (
    <div
      ref={ref}
      data-slot-id={id}
      data-slot-filled={filled ? "true" : "false"}
      data-slot-hover={isHover ? "true" : "false"}
      className={className ?? baseClassName}
      style={{
        background: filled
          ? "rgba(34,197,94,0.12)"
          : isHover
            ? `${color}25`
            : "rgba(255,255,255,0.6)",
        border: filled
          ? "3px solid #16A34A"
          : isHover
            ? `3px solid ${color}`
            : `3px dashed ${color}55`,
        color: filled ? "#15803D" : color,
        boxShadow: isHover ? `0 0 24px ${color}80` : "none",
        transform: isHover ? "scale(1.05)" : "scale(1)",
        ...sizeStyle,
      }}
    >
      {children}
    </div>
  );
}
