"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/**
 * Friendly auto-greet from Wonder the Owl on the public landing.
 *
 * Modern browsers block autoplay of *audio* but treat
 * `window.speechSynthesis.speak()` more leniently — in Chrome/Edge it
 * fires on the first user gesture if pending. We try a delayed speak
 * on mount; if blocked, we surface a small "Hear me say hi!" button
 * the visitor can tap to unlock playback. Either way, the same TTS
 * line runs ("Hi! I'm Wonder. Welcome to WonderTales!").
 *
 * Renders a small floating chip in the corner so it's noticeable
 * but never blocks page content. Auto-hides 8 seconds after speech
 * finishes so it doesn't linger forever.
 */
export default function WonderGreeter() {
  const [state, setState] = useState<"idle" | "speaking" | "done" | "muted">(
    "idle",
  );
  const [visible, setVisible] = useState(true);
  const triedRef = useRef(false);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("muted");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        "Hi! I'm Wonder. Welcome to WonderTales — let's read a story together!",
      );
      utter.rate = 0.95;
      utter.pitch = 1.15;
      utter.volume = 1;
      utter.onstart = () => setState("speaking");
      utter.onend = () => {
        setState("done");
        // Fade the chip away after a polite delay once Wonder finishes
        // speaking so it doesn't sit on the page forever.
        window.setTimeout(() => setVisible(false), 8000);
      };
      utter.onerror = () => setState("done");
      window.speechSynthesis.speak(utter);
    } catch {
      setState("muted");
    }
  }

  // Chrome deprecated `speechSynthesis.speak()` without a preceding
  // user activation — it prints a console warning today and will
  // block the call outright in future versions. Instead of auto-
  // firing on mount (which is what raised the deprecation), we now:
  //   1. Listen for the FIRST user interaction on the page (click,
  //      keydown, touchstart). Any of those satisfies "user
  //      activation" for the speech API.
  //   2. Then fire the greeting 400ms later, so it feels intentional
  //      instead of stepping on the click that just happened.
  // If the visitor never interacts, Wonder never speaks — but they
  // can still tap the sound icon in the chip to unmute it manually.
  useEffect(() => {
    if (triedRef.current) return;
    let cancelled = false;
    let timerId: number | undefined;

    function onFirstInteraction() {
      if (triedRef.current || cancelled) return;
      triedRef.current = true;
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      timerId = window.setTimeout(() => {
        if (!cancelled) speak();
      }, 400);
    }

    // `capture: true` + `once: false` — we want the first of any
    // interaction, and we manage removal explicitly above so all
    // three listeners tear down together.
    window.addEventListener("pointerdown", onFirstInteraction, { capture: true });
    window.addEventListener("keydown", onFirstInteraction, { capture: true });
    window.addEventListener("touchstart", onFirstInteraction, { capture: true });

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", onFirstInteraction, { capture: true });
      window.removeEventListener("keydown", onFirstInteraction, { capture: true });
      window.removeEventListener("touchstart", onFirstInteraction, { capture: true });
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!visible) return null;

  const speaking = state === "speaking";
  const greeted = state === "done";

  return (
    <div
      role="region"
      aria-label="Wonder the Owl greeting"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 pointer-events-none"
    >
      <div
        className={`pointer-events-auto inline-flex items-center gap-3 bg-white/95 backdrop-blur border-2 border-[#FFD93D] rounded-full pl-2 pr-3.5 py-1.5 shadow-[0_18px_40px_-14px_rgba(45,39,64,0.35)] transition-all ${
          speaking ? "scale-105" : ""
        }`}
      >
        {/* Animated owl badge */}
        <span
          className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD93D] to-[#FFB347] text-2xl ${
            speaking ? "wt-greeter-bob" : ""
          }`}
          aria-hidden
        >
          🦉
          {speaking && (
            <>
              <span className="absolute -top-1 -right-1 wt-greeter-note text-[10px]">
                ♪
              </span>
              <span
                className="absolute -top-2 left-1/2 -translate-x-1/2 wt-greeter-note text-[10px]"
                style={{ animationDelay: "0.3s" }}
              >
                ♫
              </span>
            </>
          )}
        </span>

        <div className="min-w-0 max-w-[200px] sm:max-w-[260px]">
          <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070] leading-none">
            {speaking ? "Wonder is saying…" : greeted ? "Wonder said" : "Wonder waves"}
          </p>
          <p className="text-xs sm:text-sm font-black text-[#3D3548] leading-tight truncate">
            Hi! I&apos;m Wonder 👋
          </p>
        </div>

        <button
          type="button"
          onClick={speak}
          aria-label={speaking ? "Wonder is speaking" : "Hear Wonder say hi"}
          disabled={speaking}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#3D3548] hover:bg-[#2A2433] disabled:bg-[#FFD93D] disabled:text-[#3D3548] text-white shadow-md active:scale-95 transition-all"
        >
          {state === "muted" ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
              window.speechSynthesis.cancel();
            }
            setVisible(false);
          }}
          aria-label="Dismiss greeting"
          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-transparent hover:bg-[#3D3548]/10 text-[#707070] hover:text-[#3D3548] text-[10px] font-black transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Component-scoped keyframes — kept local so the public landing
          stays the only surface that sees them. */}
      <style jsx>{`
        @keyframes wt-greeter-bob {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-2px) rotate(2deg); }
        }
        @keyframes wt-greeter-note {
          0% { transform: translateY(0); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(-12px); opacity: 0; }
        }
        :global(.wt-greeter-bob) {
          animation: wt-greeter-bob 800ms ease-in-out infinite;
          display: inline-flex;
        }
        :global(.wt-greeter-note) {
          animation: wt-greeter-note 1.2s ease-out infinite;
          display: inline-block;
          color: #E96479;
          font-weight: 900;
        }
        @media (prefers-reduced-motion: reduce) {
          :global(.wt-greeter-bob),
          :global(.wt-greeter-note) {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
