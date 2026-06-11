"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Trophy, X } from "lucide-react";

interface NewBadge {
  id: string;
  title: string;
  emoji: string;
  description?: string;
}

const KEY = "wt-badges-acknowledged";

/**
 * Celebrates newly-earned badges the first time the kid opens any page
 * after earning them. Reads the child's badge list from server, compares
 * against the locally-acknowledged set in localStorage, and shows a
 * confetti modal for any new ones.
 *
 * Hook into this component by passing the current child's earned badges
 * (string[]). Anything in `earned` not already in `acknowledged` triggers
 * a celebration.
 */
export default function BadgeCelebration({
  earned,
  catalog,
}: {
  earned: string[];
  catalog: Record<string, { title: string; emoji: string; description?: string }>;
}) {
  const [queue, setQueue] = useState<NewBadge[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!earned || earned.length === 0) return;
    let acknowledged: string[] = [];
    try {
      acknowledged = JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {}

    const newOnes = earned.filter((id) => !acknowledged.includes(id));
    if (newOnes.length === 0) return;

    setQueue(
      newOnes.map((id) => ({
        id,
        title: catalog[id]?.title ?? id,
        emoji: catalog[id]?.emoji ?? "🏆",
        description: catalog[id]?.description,
      }))
    );

    try {
      localStorage.setItem(KEY, JSON.stringify(earned));
    } catch {}
  }, [earned, catalog]);

  if (!mounted || queue.length === 0) return null;

  const current = queue[0];
  const dismiss = () => setQueue((q) => q.slice(1));

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      onClick={dismiss}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(61, 53, 72, 0.78)",
        backdropFilter: "blur(8px)",
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FFFDD0] rounded-[32px] sm:rounded-[40px] border-4 border-[#F5C84B] shadow-2xl max-w-sm w-full p-5 sm:p-8 text-center relative animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#3D3548] flex items-center justify-center"
        >
          <X size={18} />
        </button>
        <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/30 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest mb-3">
          <Trophy size={14} className="text-[#D9536C]" /> New Badge!
        </div>
        <div className="text-5xl sm:text-7xl mb-2 animate-bounce">{current.emoji}</div>
        <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
          {current.title}
        </h2>
        {current.description && (
          <p className="text-xs sm:text-sm font-bold text-[#3D3548]/75 mt-2">
            {current.description}
          </p>
        )}
        <button
          onClick={dismiss}
          className="mt-5 sm:mt-6 bg-[#D9536C] hover:bg-[#B84158] text-white px-5 sm:px-6 py-3 rounded-full font-black text-sm shadow-lg active:scale-95 transition-all w-full sm:w-auto"
        >
          {queue.length > 1 ? `Cool! (${queue.length - 1} more)` : "Awesome!"}
        </button>
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
