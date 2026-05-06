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

const KIND_STYLE: Record<ToastKind, { bg: string; border: string; icon: React.ReactNode }> = {
  success: {
    bg: "#F0FDF4",
    border: "#86EFAC",
    icon: <CheckCircle2 size={20} className="text-green-600" />,
  },
  error: {
    bg: "#FEF2F2",
    border: "#FCA5A5",
    icon: <AlertCircle size={20} className="text-red-600" />,
  },
  info: {
    bg: "#EFF6FF",
    border: "#93C5FD",
    icon: <Info size={20} className="text-blue-600" />,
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
            style={{
              pointerEvents: "auto",
              background: s.bg,
              border: `2px solid ${s.border}`,
              borderRadius: 16,
              padding: "12px 14px",
              minWidth: 240,
              maxWidth: 380,
              boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontWeight: 700,
              color: "#3D3548",
            }}
          >
            <div style={{ flexShrink: 0, marginTop: 1 }}>{s.icon}</div>
            <p style={{ flex: 1, fontSize: 14, lineHeight: 1.4, margin: 0 }}>
              {t.message}
            </p>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              style={{
                flexShrink: 0,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#707070",
                padding: 4,
                marginLeft: 4,
              }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );

  return createPortal(node, document.body);
}
