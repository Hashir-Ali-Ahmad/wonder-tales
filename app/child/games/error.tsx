"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, Home, Gamepad2 } from "lucide-react";

/**
 * Error boundary for the kid /child/games tree (the games hub + each
 * specific game page). A render crash inside one of the mini-games
 * (e.g. RAF loop hits a stale ref, a bundle fails to load) would
 * otherwise show the bare /child/error.tsx default — which is correct
 * but generic. Here we give the kid a friendly "let's try a different
 * game" path so they don't feel stuck.
 */
export default function GamesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[GamesError]", error);
    }
  }, [error]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#FFFDD0] via-[#FFE9D6] to-[#FFD1DC] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl shadow-xl border-4 border-[#FFD93D] max-w-sm w-full p-6 sm:p-7 text-center">
        <div className="text-6xl mb-3" aria-hidden>
          🎮
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#4D455D] mb-2">
          This game took a nap!
        </h1>
        <p className="text-sm sm:text-base text-[#707070] font-bold mb-6">
          Tap to wake it up — or pick a different one.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={reset}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow active:scale-95 transition-transform"
          >
            <RefreshCcw size={16} aria-hidden /> Try again
          </button>
          <Link
            href="/child/games"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-3 rounded-full font-black text-sm shadow active:scale-95 transition-transform"
          >
            <Gamepad2 size={16} aria-hidden /> Other games
          </Link>
          <Link
            href="/child/dashboard"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow active:scale-95 transition-transform"
          >
            <Home size={16} aria-hidden /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
