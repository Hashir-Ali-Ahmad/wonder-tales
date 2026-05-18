"use client";

/**
 * ExitGuard — intercepts back navigation when the kid has partial
 * progress on the current activity so a stray Back tap doesn't lose
 * a half-built word or sentence.
 *
 * Usage:
 *   <ExitGuard
 *     when={hasPartialProgress}
 *     exitHref="/child/learn/reading/english"
 *   >
 *     <BackButton />
 *   </ExitGuard>
 *
 * Or use the headless `useExitGuardLink({ when, exitHref })` to wrap
 * an existing Link without restructuring layout.
 *
 * Design choices:
 *   - One-tap confirm (no nested "Are you sure?" beyond the first)
 *   - Auto-dismiss after 4 s if the kid ignores it (no nag)
 *   - Sheet sits at the bottom of the screen, not centred — it feels
 *     like a Toast, not a modal lock
 *   - Calm-mode honoured (`data-calm-hide` on the sheet, but the
 *     interception still works — calm kids just get an instant
 *     confirm with no animation)
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X, ArrowLeft, Check } from "lucide-react";

interface UseExitGuardOpts {
  /** When true, attempting to navigate away pops a confirm sheet. */
  when: boolean;
  /** Where to send the kid if they confirm. */
  exitHref: string;
}

interface UseExitGuardLinkResult {
  /** Drop into a Link / button's onClick to intercept. */
  onClick: (e: React.MouseEvent) => void;
  /** Sheet to render. Place it anywhere in the page tree. */
  sheet: React.ReactNode;
}

const AUTO_DISMISS_MS = 4000;

export function useExitGuardLink({
  when,
  exitHref,
}: UseExitGuardOpts): UseExitGuardLinkResult {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const autoTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    autoTimer.current = window.setTimeout(() => setOpen(false), AUTO_DISMISS_MS);
    return () => {
      if (autoTimer.current !== null) window.clearTimeout(autoTimer.current);
    };
  }, [open]);

  const onClick = useCallback(
    (e: React.MouseEvent) => {
      if (!when) return; // No partial progress — let the link do its thing.
      e.preventDefault();
      setOpen(true);
    },
    [when],
  );

  function confirmExit() {
    setOpen(false);
    router.push(exitHref);
  }
  function cancelExit() {
    setOpen(false);
  }

  // Portal to body so the sheet floats above all card layers + safe-
  // area-aware bottom margin keeps it visible above iOS home indicator.
  const sheet =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            role="alertdialog"
            aria-live="polite"
            data-calm-hide
            style={{
              position: "fixed",
              bottom: "max(80px, env(safe-area-inset-bottom, 0px) + 80px)",
              left: 0,
              right: 0,
              zIndex: 9200,
              display: "flex",
              justifyContent: "center",
              padding: "0 1rem",
              pointerEvents: "none",
            }}
          >
            <div
              className="bg-white rounded-3xl shadow-2xl px-4 py-3 sm:px-5 sm:py-4 flex items-center gap-2 sm:gap-3 max-w-md w-full"
              style={{
                pointerEvents: "auto",
                boxShadow: "0 24px 64px -12px rgba(45, 67, 86, 0.4)",
                animation:
                  "wt-pop-in 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
                border: "2px solid #F59E0B",
              }}
            >
              <span
                className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: "#FEF3C7" }}
                aria-hidden
              >
                <ArrowLeft size={16} className="text-[#A16207]" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-black text-[#3D3548] leading-tight">
                  Leave this puzzle?
                </div>
                <div className="text-[11px] font-bold text-[#707070] leading-tight mt-0.5">
                  Your progress on this word will be lost.
                </div>
              </div>
              <button
                type="button"
                onClick={cancelExit}
                aria-label="Stay on this puzzle"
                className="flex-shrink-0 w-9 h-9 rounded-full bg-white shadow border-2 border-[#E5E7EB] flex items-center justify-center text-[#3D3548] active:scale-95"
              >
                <X size={16} />
              </button>
              <button
                type="button"
                onClick={confirmExit}
                aria-label="Leave anyway"
                className="flex-shrink-0 inline-flex items-center gap-1 px-3 h-9 rounded-full font-black text-xs uppercase shadow active:scale-95 text-white"
                style={{ background: "#F59E0B" }}
              >
                <Check size={14} /> Leave
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return { onClick, sheet };
}
