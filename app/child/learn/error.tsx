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
    <div className="h-full bg-[#FFFDD0] flex flex-col items-center justify-center p-6 text-center">
      <div className="text-7xl mb-4" aria-hidden>
        🦉
      </div>
      <h1 className="text-2xl sm:text-3xl font-black text-[#4D455D] mb-2">
        Wonder is fixing this lesson…
      </h1>
      <p className="text-sm sm:text-base font-bold text-[#707070] mb-6 max-w-md">
        Something hiccupped. Tap below to try this lesson again, or go
        back to pick a different one.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
        <button
          onClick={reset}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] text-[#3D3548] px-6 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
        >
          <RefreshCcw size={16} aria-hidden /> Try again
        </button>
        <Link
          href="/child/learn"
          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] text-white px-6 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
        >
          <Home size={16} aria-hidden /> Learn home
        </Link>
      </div>
    </div>
  );
}
