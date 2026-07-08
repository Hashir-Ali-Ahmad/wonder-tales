"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCcw } from "lucide-react";

/**
 * Learn-area error boundary — keeps a crashing module from kicking
 * the kid all the way back to /child/dashboard. Lets them retry the
 * current module first, or step back one level to the learn hub.
 *
 * Sits between app/child/error.tsx (broader) and the individual
 * module pages. Next App Router picks the closest error boundary
 * that wraps the thrown component, so module-level crashes land
 * here before bubbling up.
 */
export default function LearnError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[LearnError]", error);
    }
  }, [error]);

  return (
    <div className="h-full bg-[#FFFDD0] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Warm aurora backdrop */}
      <span
        className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#FFD93D]/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <span
        className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-[#E96479]/20 blur-3xl pointer-events-none"
        aria-hidden
      />

      <div className="relative max-w-md w-full">
        <div
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/70 border-2 border-[#FFD93D] shadow-lg backdrop-blur flex items-center justify-center mx-auto mb-4 text-5xl sm:text-6xl"
          aria-hidden
        >
          🦉
        </div>
        <p className="inline-flex items-center gap-1.5 bg-white/80 border border-[#E96479]/40 text-[#E96479] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.22em] mb-2.5">
          <RefreshCcw size={10} /> Retrying is safe
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
          Wonder is fixing this lesson…
        </h1>
        <p className="text-sm sm:text-base font-bold text-[#707070] mt-2 max-w-sm mx-auto leading-relaxed">
          A tiny hiccup — nothing serious. Tap below to give the lesson
          another try, or step back and pick a different one.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-xs mx-auto">
          <button
            onClick={reset}
            className="group flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-lg shadow-[#FFD93D]/40 hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <RefreshCcw
              size={16}
              aria-hidden
              className="group-hover:rotate-90 transition-transform"
            />
            Try again
          </button>
          <Link
            href="/child/learn"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-white border-2 border-[#3D3548] text-[#3D3548] hover:bg-[#3D3548] hover:text-white px-5 py-3 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95"
          >
            <Home size={16} aria-hidden /> Learn home
          </Link>
        </div>
      </div>
    </div>
  );
}
