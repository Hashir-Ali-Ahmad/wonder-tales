"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, Home, Sparkles } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

/**
 * Kid-portal error boundary. Sits above every /child/* route and
 * catches crashes from any nested surface (dashboard, stories, quiz,
 * etc.) that isn't handled by a more specific boundary.
 *
 * Design tone: warm and blame-shifting — Wonder made a mistake, not
 * the kid. Two clear options: try again, or head back home.
 */
export default function ChildError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[ChildError]", error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center p-6 sm:p-8 text-center relative overflow-hidden">
      {/* Ambient aurora blobs so the empty page has some warmth */}
      <span
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#FFD93D]/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <span
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#E96479]/20 blur-3xl pointer-events-none"
        aria-hidden
      />

      <div className="relative max-w-lg w-full">
        {/* Sad mascot inside a soft golden halo */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-6">
          <span
            className="absolute inset-0 rounded-full bg-white/60 backdrop-blur border-2 border-[#FFD93D] shadow-xl"
            aria-hidden
          />
          <div className="relative w-full h-full flex items-center justify-center">
            <WonderOwl size={110} mood="thinking" />
          </div>
        </div>

        <p className="inline-flex items-center gap-1.5 bg-white/80 border border-[#E96479]/40 text-[#E96479] px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3 shadow-sm">
          <Sparkles size={11} /> A tiny hiccup
        </p>
        <h1 className="text-2xl sm:text-4xl font-black text-[#3D3548] leading-tight">
          Oops! The magic fizzled out.
        </h1>
        <p className="mt-3 text-sm sm:text-base font-bold text-[#707070] max-w-md mx-auto leading-relaxed">
          Wonder had a bad spell day. Nothing you did — just tap below to
          try again, or head back home.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
          <button
            onClick={reset}
            className="group inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#3D3548] px-6 py-3.5 rounded-2xl font-black text-base shadow-lg shadow-[#FFD93D]/40 hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <RefreshCcw size={18} className="group-hover:rotate-90 transition-transform" />
            Try again
          </button>
          <Link
            href="/child/dashboard"
            className="inline-flex items-center justify-center gap-2 bg-white border-2 border-[#3D3548] text-[#3D3548] hover:bg-[#3D3548] hover:text-white px-6 py-3.5 rounded-2xl font-black text-base shadow-md transition-all active:scale-95"
          >
            <Home size={18} />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
