"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Flame, X } from "lucide-react";
import { ConfettiBurst } from "@/components/Celebration";

const KEY = "wt-streak-milestones-acknowledged";
const MILESTONES = [3, 7, 14, 30, 60, 100] as const;

const COPY: Record<number, { title: string; line: string; emoji: string }> = {
  3: { title: "3-Day Streak!", line: "Three days in a row — you're on fire!", emoji: "🔥" },
  7: { title: "One Whole Week!", line: "Seven days of learning. Wonder Owl is so proud!", emoji: "⭐" },
  14: { title: "Two Weeks Strong!", line: "Two whole weeks — that's how heroes are made!", emoji: "🏆" },
  30: { title: "30-Day Champion!", line: "A full month of learning. Truly amazing!", emoji: "👑" },
  60: { title: "60 Days!", line: "Two months of pure dedication. Wow!", emoji: "💎" },
  100: { title: "100-Day Legend!", line: "One hundred days. You are a true WonderTales hero!", emoji: "🌟" },
};

function isMilestone(n: number): boolean {
  return (MILESTONES as readonly number[]).includes(n);
}

/**
 * Celebrates streak milestones (3, 7, 14, 30, 60, 100 days) the first time
 * the kid lands on the dashboard at that streak length. Acknowledged
 * milestones are tracked in localStorage so they only fire once.
 */
export default function StreakCelebration({ streak }: { streak: number }) {
  const [show, setShow] = useState(false);
  const [milestone, setMilestone] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!streak || !isMilestone(streak)) return;

    let acknowledged: number[] = [];
    try {
      acknowledged = JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {}

    if (acknowledged.includes(streak)) return;

    setMilestone(streak);
    setShow(true);

    try {
      localStorage.setItem(KEY, JSON.stringify([...acknowledged, streak]));
    } catch {}
  }, [streak]);

  if (!mounted || !show || milestone === null) return null;

  const calm =
    typeof document !== "undefined" && document.body.classList.contains("calm-mode");
  const copy = COPY[milestone];
  const dismiss = () => setShow(false);

  const node = (
    <>
      <ConfettiBurst trigger={!calm} />
      <div
        role="dialog"
        aria-modal="true"
        onClick={dismiss}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(61, 53, 72, 0.78)",
          backdropFilter: "blur(8px)",
          zIndex: 9100,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-br from-[#FFD93D] to-[#FF8F56] rounded-[40px] border-4 border-white shadow-2xl max-w-sm w-full p-8 text-center relative"
        >
          <button
            onClick={dismiss}
            aria-label="Close"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#3D3548] flex items-center justify-center"
          >
            <X size={18} />
          </button>
          <div className="inline-flex items-center gap-1.5 bg-white/40 border border-white text-[#3D3548] px-3 py-1 rounded-full font-black text-xs uppercase tracking-widest mb-3">
            <Flame size={14} className="text-[#D9536C]" fill="currentColor" /> Streak
            milestone
          </div>
          <div className="text-7xl mb-2 animate-bounce">{copy.emoji}</div>
          <h2 className="text-3xl font-black text-[#3D3548]">{copy.title}</h2>
          <p className="text-sm font-bold text-[#3D3548]/85 mt-2">{copy.line}</p>
          <button
            onClick={dismiss}
            className="mt-6 bg-[#3D3548] hover:bg-[#2D2538] text-white px-8 py-3 rounded-full font-black text-sm shadow-lg active:scale-95 transition-all"
          >
            Keep going!
          </button>
        </div>
      </div>
    </>
  );

  return createPortal(node, document.body);
}
