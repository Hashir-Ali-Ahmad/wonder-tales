"use client";

import { WonderOwl } from "./Mascot";

interface Props {
  size?: "sm" | "md" | "lg";
  message?: string;
}

const SIZES = {
  sm: { owl: 60, text: "text-base" },
  md: { owl: 100, text: "text-xl" },
  lg: { owl: 140, text: "text-2xl" },
};

/**
 * Full-page loader featuring Wonder the Owl.
 * Much warmer than a generic spinner.
 */
export default function MascotLoader({ size = "md", message = "Loading magic..." }: Props) {
  const s = SIZES[size];

  return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6">
      <div className="relative">
        <WonderOwl size={s.owl} mood="thinking" />
        {/* Orbit ring */}
        <div
          className="absolute inset-0 border-4 border-transparent border-t-[#FFD93D] border-r-[#E96479] rounded-full animate-spin"
          style={{ animationDuration: "1.4s" }}
        />
      </div>
      <p className={`mt-6 font-bold text-[#4D455D] ${s.text} mascot-loader-dots`}>
        {message}
      </p>
      <style>{`
        .mascot-loader-dots::after {
          content: "";
          display: inline-block;
          width: 24px;
          text-align: left;
          animation: loader-dots 1.4s steps(4, end) infinite;
        }
        @keyframes loader-dots {
          0%   { content: ""; }
          25%  { content: "."; }
          50%  { content: ".."; }
          75%  { content: "..."; }
          100% { content: ""; }
        }
      `}</style>
    </div>
  );
}

/**
 * Inline small loader for in-page sections.
 */
export function InlineMascotLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <WonderOwl size={60} mood="thinking" />
      <p className="mt-3 text-sm font-bold text-[#707070] animate-pulse">{message}</p>
    </div>
  );
}
