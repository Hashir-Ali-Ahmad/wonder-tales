"use client";

import Link from "next/link";

export default function ChildError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-8 text-center">
      <div className="text-8xl mb-6">🪄</div>
      <h1 className="text-4xl font-black text-[#4D455D] mb-4">
        Oops! The magic fizzled out.
      </h1>
      <p className="text-xl font-bold text-[#707070] mb-8 max-w-md">
        Something went wrong, but don&apos;t worry — every wizard has a bad spell day!
      </p>
      <div className="flex gap-4">
        <button
          onClick={reset}
          className="bg-[#FFD93D] text-[#4D455D] px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
        >
          Try Again
        </button>
        <Link
          href="/child/dashboard"
          className="bg-[#E96479] text-white px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
