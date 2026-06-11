"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, Home } from "lucide-react";

/**
 * Error boundary for the /welcome onboarding wizard. Keeps a render
 * crash from showing the generic Next.js error page to a
 * just-signed-up parent — instead they see a friendly retry + a way
 * back to sign-in (since they don't yet have a dashboard).
 */
export default function WelcomeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[WelcomeError]", error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDD0] via-[#FFF8DC] to-[#FFE9D6] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl shadow-xl border border-[#E5E5E5] max-w-sm w-full p-6 sm:p-8 text-center">
        <div className="text-6xl mb-3" aria-hidden>
          🪄
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#4D455D] mb-2">
          Setup hiccup
        </h1>
        <p className="text-sm text-[#707070] font-medium mb-6">
          Something glitched while we were getting things ready. Tap to try
          again, or head back to sign-in.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={reset}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow active:scale-95"
          >
            <RefreshCcw size={16} aria-hidden /> Try again
          </button>
          <Link
            href="/auth/signin"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] text-white px-5 py-3 rounded-2xl font-black text-sm shadow active:scale-95"
          >
            <Home size={16} aria-hidden /> Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
