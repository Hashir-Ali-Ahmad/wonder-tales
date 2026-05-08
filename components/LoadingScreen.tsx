"use client";

import { WonderOwl } from "@/components/Mascot";

interface Props {
  /** Short caption shown under the mascot. */
  message?: string;
  /** Owl mood — defaults to "default" idle bob. */
  mood?: "default" | "thinking" | "reading" | "waving";
  /** Pin to viewport (used by full-page loaders). */
  fullScreen?: boolean;
}

/**
 * Standard loading state used everywhere in the child portal.
 * Replaces inconsistent ad-hoc spinners and "Loading..." text strings.
 */
export default function LoadingScreen({
  message = "Loading...",
  mood = "default",
  fullScreen = true,
}: Props) {
  return (
    <div
      className={`${
        fullScreen ? "fixed inset-0" : "h-full w-full"
      } bg-[#FFFDD0] flex flex-col items-center justify-center gap-4 p-6 z-30`}
      role="status"
      aria-live="polite"
    >
      <div className="w-24 h-24 sm:w-32 sm:h-32">
        <WonderOwl size={120} mood={mood} className="w-full h-full" />
      </div>
      <p className="text-base sm:text-lg font-black text-[#3D3548] text-center">
        {message}
      </p>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-[#E96479]"
            style={{
              animation: `loading-pulse 1.2s ease-in-out ${i * 0.15}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`
        @keyframes loading-pulse {
          0%, 60%, 100% { opacity: 0.3; transform: scale(0.8); }
          30% { opacity: 1; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
