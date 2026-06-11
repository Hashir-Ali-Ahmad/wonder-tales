"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, ArrowLeft } from "lucide-react";

/**
 * Error boundary for the per-story print page. A render crash here
 * (e.g. a malformed story document) would otherwise show the default
 * Next.js error screen inside the parent's PDF preview window — ugly
 * and confusing. This shows a friendly retry + a way back to the
 * Story History list.
 */
export default function StoryPrintError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[StoryPrintError]", error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl shadow-xl border border-[#E5E5E5] max-w-sm w-full p-6 sm:p-8 text-center">
        <div className="text-6xl mb-3" aria-hidden>
          📄
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#4D455D] mb-2">
          We couldn&apos;t open this story
        </h1>
        <p className="text-sm text-[#707070] font-medium mb-6">
          The print view ran into a snag. Try again, or go back to your story
          history.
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
            href="/parent/history"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] text-white px-5 py-3 rounded-2xl font-black text-sm shadow active:scale-95"
          >
            <ArrowLeft size={16} aria-hidden /> Story history
          </Link>
        </div>
      </div>
    </div>
  );
}
