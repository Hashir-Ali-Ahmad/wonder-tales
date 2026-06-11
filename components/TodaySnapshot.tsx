"use client";

import { useEffect, useState } from "react";
import { Sparkles, BookOpen, Film, Star, GraduationCap, Sun } from "lucide-react";

interface ActivityItem {
  childId: string;
  childName: string;
  childAvatar?: string;
  kind: "story-read" | "book-read" | "cartoon-watched" | "quiz-completed" | "learning";
  title: string;
  detail?: string;
  at: string;
}

interface ChildSummary {
  childId: string;
  childName: string;
  childAvatar?: string;
  stories: number;
  books: number;
  cartoons: number;
  quizzes: number;
  learning: number;
}

const KIND_ICON: Record<ActivityItem["kind"], React.ReactNode> = {
  "story-read": <Sparkles size={14} className="text-[#D9536C]" />,
  "book-read": <BookOpen size={14} className="text-[#FFD93D]" />,
  "cartoon-watched": <Film size={14} className="text-[#7C3AED]" />,
  "quiz-completed": <Star size={14} className="text-[#059669]" />,
  learning: <GraduationCap size={14} className="text-[#2563EB]" />,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/**
 * Glanceable "Today" card for the parent dashboard. One row of per-kid
 * summary chips followed by a feed of today's activities. Empty state
 * is neutral — "No activity yet today" rather than alarmist.
 */
export default function TodaySnapshot() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [summary, setSummary] = useState<ChildSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/parent/today", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items || []);
        setSummary(data.summary || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
      <div className="flex items-center gap-2 mb-3 sm:mb-4">
        <Sun size={18} className="text-[#FFB800] shrink-0" />
        <h2 className="text-base sm:text-lg font-bold text-[#2D4356]">Today</h2>
      </div>

      {loading ? (
        <p className="text-sm font-bold text-[#A0A0A0] py-3">Loading…</p>
      ) : summary.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm font-bold text-[#707070]">No activity yet today.</p>
          <p className="text-xs text-[#A0A0A0] mt-1">
            When your kids read, watch, or quiz, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <>
          {/* Per-kid summary chips */}
          <div className="flex flex-wrap gap-2 mb-4 sm:mb-5">
            {summary.map((s) => (
              <div
                key={s.childId}
                className="bg-[#FFFDD0] border border-[#F4ECDA] rounded-xl sm:rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 min-w-0 max-w-full"
              >
                <span className="text-lg sm:text-xl shrink-0">{s.childAvatar || "🧒"}</span>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-black text-[#2D4356] truncate">{s.childName}</p>
                  <p className="text-[9px] sm:text-[10px] font-bold text-[#707070] flex items-center gap-1 sm:gap-1.5 flex-wrap">
                    {s.stories > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Sparkles size={10} className="text-[#D9536C]" />
                        {s.stories} {s.stories === 1 ? "story" : "stories"}
                      </span>
                    )}
                    {s.books > 0 && (
                      <span className="flex items-center gap-0.5">
                        <BookOpen size={10} className="text-[#FFD93D]" />
                        {s.books} {s.books === 1 ? "book" : "books"}
                      </span>
                    )}
                    {s.cartoons > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Film size={10} className="text-[#7C3AED]" />
                        {s.cartoons}
                      </span>
                    )}
                    {s.quizzes > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Star size={10} className="text-[#059669]" />
                        {s.quizzes} {s.quizzes === 1 ? "quiz" : "quizzes"}
                      </span>
                    )}
                    {s.learning > 0 && (
                      <span className="flex items-center gap-0.5">
                        <GraduationCap size={10} className="text-[#2563EB]" />
                        {s.learning} learned
                      </span>
                    )}
                    {s.stories + s.books + s.cartoons + s.quizzes + s.learning ===
                      0 && <span>No activity</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Activity feed. data-lenis-prevent stops the parent layout's
              Lenis instance from stealing the wheel event when the
              cursor is over this list — without it, scrolling inside
              the list scrolled the WHOLE dashboard instead. */}
          <ul
            className="space-y-2 max-h-60 sm:max-h-72 overflow-y-auto pr-1"
            data-lenis-prevent
          >
            {items.map((it, i) => (
              <li
                key={`${it.at}-${i}`}
                className="flex items-start gap-2 sm:gap-3 py-2 border-b border-[#F0F0F0] last:border-b-0 min-w-0"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FFFDD0] border border-[#F4ECDA] flex items-center justify-center shrink-0">
                  {KIND_ICON[it.kind]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#2D4356] truncate">
                    <span className="text-[#D9536C]">{it.childName}</span>{" "}
                    <span className="font-medium text-[#707070]">·</span>{" "}
                    {it.title}
                  </p>
                  {it.detail && (
                    <p className="text-[11px] sm:text-xs text-[#707070] truncate">{it.detail}</p>
                  )}
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold text-[#A0A0A0] shrink-0 mt-1 sm:mt-1.5 whitespace-nowrap">
                  {timeAgo(it.at)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
