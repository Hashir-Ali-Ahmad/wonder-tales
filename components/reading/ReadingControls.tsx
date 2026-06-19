"use client";

import { useEffect, useRef, useState } from "react";
import { Type, Settings2, Headphones, Sun } from "lucide-react";
import { useReadingSettings, FontSize, FontFamily } from "./useReadingSettings";

const SIZE_LABELS: Record<FontSize, string> = {
  sm: "S",
  md: "M",
  lg: "L",
  xl: "XL",
  "2xl": "XXL",
};

const FAMILY_LABELS: Record<FontFamily, string> = {
  default: "Default",
  atkinson: "Atkinson",
  opendyslexic: "Dyslexia",
};

const ACTIVE_BG = "#D9536C";
const ACTIVE_FG = "#FFFFFF";
const INACTIVE_BG = "#F4ECDA";
const INACTIVE_FG = "#3D3548";

/**
 * Floating reading-controls panel for story / book reader pages.
 * Anchored at the bottom-right above the FinishBar; opens UPWARD so it
 * never spills below the viewport. Uses inline style colors so button
 * backgrounds always render (independent of Tailwind arbitrary-value
 * compilation in v4).
 */
export default function ReadingControls({
  onListenOnly,
}: {
  onListenOnly?: () => void;
}) {
  const { settings, update } = useReadingSettings();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Dismiss-on-outside-tap + Escape. mousedown (not click) so the panel
  // closes the instant the user starts the gesture — feels native, and
  // also dodges the case where a child element's onClick stops
  // propagation before the document click would fire. We exclude the
  // trigger button so its own onClick can flip the state without our
  // listener immediately re-closing what the user just opened.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Reading settings"
          className="fixed right-6 z-40 w-72 rounded-3xl shadow-2xl border-2 p-5 space-y-4 animate-in slide-in-from-bottom-2 duration-200"
          style={{
            bottom: "180px",
            background: "#FFFFFF",
            borderColor: "#F5C84B",
            maxHeight: "calc(100vh - 220px)",
            overflowY: "auto",
          }}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Type size={16} style={{ color: ACTIVE_BG }} />
              <span
                className="text-xs font-black uppercase tracking-wider"
                style={{ color: INACTIVE_FG }}
              >
                Text Size
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(Object.keys(SIZE_LABELS) as FontSize[]).map((size) => {
                const active = settings.fontSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => update("fontSize", size)}
                    className="py-2 rounded-xl font-black text-sm transition-colors"
                    style={{
                      background: active ? ACTIVE_BG : INACTIVE_BG,
                      color: active ? ACTIVE_FG : INACTIVE_FG,
                    }}
                  >
                    {SIZE_LABELS[size]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Settings2 size={16} style={{ color: ACTIVE_BG }} />
              <span
                className="text-xs font-black uppercase tracking-wider"
                style={{ color: INACTIVE_FG }}
              >
                Font
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(Object.keys(FAMILY_LABELS) as FontFamily[]).map((f) => {
                const active = settings.fontFamily === f;
                return (
                  <button
                    key={f}
                    onClick={() => update("fontFamily", f)}
                    className="py-2 rounded-xl font-bold text-xs transition-colors"
                    style={{
                      background: active ? ACTIVE_BG : INACTIVE_BG,
                      color: active ? ACTIVE_FG : INACTIVE_FG,
                    }}
                  >
                    {FAMILY_LABELS[f]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => update("highContrast", !settings.highContrast)}
            className="w-full flex items-center justify-between py-2 px-3 rounded-xl font-bold text-sm transition-colors"
            style={{ background: INACTIVE_BG, color: INACTIVE_FG }}
          >
            <span className="flex items-center gap-2">
              <Sun size={14} />
              High Contrast
            </span>
            <span
              style={{
                position: "relative",
                display: "inline-block",
                width: "44px",
                height: "24px",
                borderRadius: "9999px",
                background: settings.highContrast ? ACTIVE_BG : "#E5E5E5",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "2px",
                  left: settings.highContrast ? "22px" : "2px",
                  width: "20px",
                  height: "20px",
                  background: "#FFFFFF",
                  borderRadius: "9999px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
                  transition: "left 0.2s",
                  display: "block",
                }}
              />
            </span>
          </button>

          {onListenOnly && (
            <button
              onClick={() => {
                onListenOnly();
                setOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-black text-sm transition-colors"
              style={{ background: "#3D3548", color: "#FFFFFF" }}
            >
              <Headphones size={16} />
              Listen Only Mode
            </button>
          )}
        </div>
      )}

      <button
        ref={triggerRef}
        onClick={() => setOpen((o) => !o)}
        title="Reading settings"
        aria-label="Reading settings"
        aria-expanded={open}
        className="fixed right-6 z-40 rounded-full shadow-lg border-2 transition-colors flex items-center justify-center"
        style={{
          bottom: "120px",
          width: 44,
          height: 44,
          background: "#FFFDD0",
          borderColor: open ? ACTIVE_BG : "#F5C84B",
          color: INACTIVE_FG,
        }}
      >
        <Settings2 size={20} />
      </button>
    </>
  );
}
