"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  duration: number;
}

type Listener = (toasts: ToastItem[]) => void;

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((fn) => fn([...toasts]));
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  notify();
}

function push(kind: ToastKind, message: string, duration = 3500) {
  const id = nextId++;
  toasts = [...toasts, { id, kind, message, duration }];
  notify();
  setTimeout(() => dismiss(id), duration);
}

/**
 * Imperative toast API. Call from anywhere (event handlers, mutations).
 * Mount <Toaster /> once in the root layout.
 *
 *   toast.success("Saved!")
 *   toast.error("Couldn't save your story")
 *   toast.info("New story is ready")
 */
export const toast = {
  success: (msg: string, duration?: number) => push("success", msg, duration),
  error: (msg: string, duration?: number) => push("error", msg, duration ?? 5000),
  info: (msg: string, duration?: number) => push("info", msg, duration),
  dismiss,
};

// Brand palette per kind. Kept as a single object so a future
// addition (warning, achievement, loading) is a one-line change.
// The accent drives the top strip, icon puck, "Done/Heads up/FYI"
// label, and the countdown bar — so each toast reads as one unit.
const KIND_STYLE: Record<
  ToastKind,
  { accent: string; iconEl: React.ReactNode; label: string }
> = {
  success: {
    accent: "#34D399",
    iconEl: <CheckCircle2 size={18} strokeWidth={2.5} />,
    label: "Done",
  },
  error: {
    accent: "#E96479",
    iconEl: <AlertCircle size={18} strokeWidth={2.5} />,
    label: "Heads up",
  },
  info: {
    accent: "#FFD93D",
    iconEl: <Info size={18} strokeWidth={2.5} />,
    label: "FYI",
  },
};

/**
 * Renders the toast stack. Mount once in app/layout.tsx.
 */
export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    listeners.add(setItems);
    setItems([...toasts]);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (!mounted) return null;

  const node = (
    <>
      <div
        aria-live="polite"
        aria-atomic="false"
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 10000,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          pointerEvents: "none",
          maxWidth: "calc(100vw - 40px)",
        }}
      >
        {items.map((t) => {
          const s = KIND_STYLE[t.kind];
          return (
            <div
              key={t.id}
              role="status"
              className="wt-toast-item"
              style={{
                pointerEvents: "auto",
                position: "relative",
                background: "rgba(45, 39, 64, 0.96)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                borderRadius: 18,
                overflow: "hidden",
                padding: "12px 12px 14px 14px",
                minWidth: 280,
                maxWidth: 400,
                boxShadow:
                  "0 20px 40px -12px rgba(0,0,0,0.45), 0 4px 12px -2px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                color: "#F5F3FF",
                backdropFilter: "blur(14px) saturate(140%)",
              }}
            >
              {/* Top accent strip in the kind's brand color */}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: `linear-gradient(90deg, ${s.accent} 0%, ${s.accent}CC 100%)`,
                }}
              />

              {/* Icon puck */}
              <div
                style={{
                  flexShrink: 0,
                  marginTop: 2,
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: `${s.accent}22`,
                  border: `1px solid ${s.accent}55`,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: s.accent,
                }}
              >
                {s.iconEl}
              </div>

              {/* Message stack */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    fontSize: 10,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    fontWeight: 900,
                    color: s.accent,
                    margin: 0,
                  }}
                >
                  {s.label}
                </p>
                <p
                  style={{
                    fontSize: 13.5,
                    lineHeight: 1.4,
                    fontWeight: 700,
                    margin: "2px 0 0",
                    color: "rgba(255,255,255,0.92)",
                  }}
                >
                  {t.message}
                </p>
              </div>

              {/* Dismiss */}
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                style={{
                  flexShrink: 0,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 10,
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.7)",
                  padding: "6px",
                  marginLeft: 2,
                  transition: "background 150ms, color 150ms",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.15)";
                  (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.08)";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "rgba(255,255,255,0.7)";
                }}
              >
                <X size={12} strokeWidth={2.5} />
              </button>

              {/* Countdown progress bar visualising the auto-dismiss */}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  height: 2.5,
                  background: s.accent,
                  width: "100%",
                  transformOrigin: "left",
                  animation: `wt-toast-drain ${t.duration}ms linear forwards`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Scoped keyframes — kept co-located with the Toaster so this
          component is fully self-contained (no globals.css coupling). */}
      <style>{`
        @keyframes wt-toast-drain {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
        @keyframes wt-toast-in {
          from {
            opacity: 0;
            transform: translate(24px, 8px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
        }
        .wt-toast-item {
          animation: wt-toast-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .wt-toast-item { animation: none !important; }
        }
      `}</style>
    </>
  );

  return createPortal(node, document.body);
}
