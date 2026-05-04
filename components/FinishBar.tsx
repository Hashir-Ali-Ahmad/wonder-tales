"use client";

import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Home } from "lucide-react";

/**
 * Floating bottom bar that lets a kid finish an activity without scrolling
 * back to the top. If the URL carries ?assignment=<id>, clicking "Done"
 * also marks the parent-assigned mission as completed.
 *
 * Hidden on the dashboard itself and on fullscreen/iframe experiences.
 */
const HIDDEN_PATHS = [
  "/child/dashboard",
  "/child/games/brick-breaker",
];

export default function FinishBar() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!pathname.startsWith("/child/")) return null;
  if (HIDDEN_PATHS.some((p) => pathname === p)) return null;

  const assignmentId = searchParams.get("assignment");
  const hasMission = !!assignmentId;

  async function handleDone() {
    setSubmitting(true);
    try {
      if (assignmentId) {
        await fetch(`/api/child/assignments/${assignmentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "completed" }),
        });
      }
      setDone(true);
      setTimeout(() => router.push("/child/dashboard"), 600);
    } catch {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
      <div className="flex gap-3 bg-white/95 backdrop-blur-md shadow-2xl border-2 border-[#FFD93D] rounded-full p-2 pointer-events-auto">
        <button
          onClick={() => router.push("/child/dashboard")}
          className="flex items-center gap-2 px-5 py-3 rounded-full text-[#707070] hover:text-[#E96479] font-black transition-colors"
          aria-label="Back to dashboard"
        >
          <Home size={18} />
          Home
        </button>
        <button
          onClick={handleDone}
          disabled={submitting}
          className="flex items-center gap-2 bg-[#E96479] hover:bg-[#D85368] disabled:opacity-70 text-white px-6 py-3 rounded-full font-black shadow-lg shadow-red-200 active:scale-95 transition-all"
        >
          <Check size={18} />
          {done
            ? "Nice work!"
            : submitting
              ? "Saving..."
              : hasMission
                ? "I'm Done — Mission Complete"
                : "I'm Done"}
        </button>
      </div>
    </div>
  );
}
