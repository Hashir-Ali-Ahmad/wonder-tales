"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useScreenSafety } from "./useScreenSafety";

/**
 * 20-20-20 break reminder.
 * Every 20 minutes of active screen time, asks the child to look at
 * something ~20 feet away for 20 seconds. Backed by the American Academy
 * of Ophthalmology guidance for digital eye strain (CVS).
 *
 * Only counts time while the page/tab is visible. Persists the last-shown
 * timestamp in localStorage so it survives navigation.
 */
const TWENTY_MIN = 20 * 60 * 1000;
const COUNTDOWN_SEC = 20;
const KEY = "wt-eyebreak-last";

export default function EyeBreakReminder() {
  const cfg = useScreenSafety();
  const [show, setShow] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SEC);

  useEffect(() => {
    if (!cfg.eyeBreakEnabled) return;

    function maybeShow() {
      if (document.visibilityState !== "visible") return;
      const last = parseInt(localStorage.getItem(KEY) || "0", 10);
      const now = Date.now();
      if (!last) {
        localStorage.setItem(KEY, String(now));
        return;
      }
      if (now - last >= TWENTY_MIN) {
        setShow(true);
        setSecondsLeft(COUNTDOWN_SEC);
        localStorage.setItem(KEY, String(now));
        // Bump the running daily counter — uploaded by SessionLimiter.
        const cnt = parseInt(localStorage.getItem("wt-eyebreak-count") || "0", 10);
        localStorage.setItem("wt-eyebreak-count", String(cnt + 1));
      }
    }

    const id = setInterval(maybeShow, 30_000);
    maybeShow();
    return () => clearInterval(id);
  }, [cfg.eyeBreakEnabled]);

  useEffect(() => {
    if (!show) return;
    if (secondsLeft <= 0) {
      const t = setTimeout(() => setShow(false), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [show, secondsLeft]);

  if (!show) return null;

  const pct = ((COUNTDOWN_SEC - secondsLeft) / COUNTDOWN_SEC) * 100;
  const done = secondsLeft <= 0;

  return (
    <div
      role="dialog"
      aria-label="Eye break reminder"
      onClick={() => done && setShow(false)}
      className="fixed inset-0 z-[100] bg-[#3D3548]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300"
    >
      <div className="bg-[#FDF9F0] rounded-[40px] border-4 border-[#F5C84B] shadow-2xl max-w-md w-full p-8 text-center">
        <div className="w-20 h-20 rounded-full bg-[#F5C84B] mx-auto mb-4 flex items-center justify-center">
          <Eye size={40} className="text-[#3D3548]" />
        </div>
        <h2 className="text-2xl font-black text-[#3D3548] mb-2">
          Look far away! 👀
        </h2>
        <p className="text-[#3D3548]/80 font-bold mb-6">
          Look at something 20 feet away for 20 seconds. Your eyes will feel
          much better!
        </p>

        {!done ? (
          <>
            <div className="relative w-32 h-32 mx-auto mb-4">
              <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#F4ECDA"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#D9536C"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(pct / 100) * 276.46} 276.46`}
                  style={{ transition: "stroke-dasharray 1s linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-4xl font-black text-[#D9536C]">
                {secondsLeft}
              </div>
            </div>
            <p className="text-sm text-[#3D3548]/60 font-bold">
              Keep looking far away…
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">🌟</div>
            <p className="font-black text-[#D9536C] text-xl">Great job!</p>
            <button
              onClick={() => setShow(false)}
              className="mt-6 bg-[#D9536C] text-white px-6 py-3 rounded-full font-black hover:bg-[#B84158] transition-colors"
            >
              Continue Playing
            </button>
          </>
        )}
      </div>
    </div>
  );
}
