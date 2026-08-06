"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import { formatShortDate } from "@/lib/format-date";

interface Activity {
  childName: string;
  activity: string;
  detail?: string;
  timestamp: string;
}

export default function LiveActivityFeed({ parentId }: { parentId: string }) {
  const [activities, setActivities] = useState<Activity[]>([
    {
      childName: "System",
      activity: "WonderTales is ready for stories.",
      timestamp: new Date().toISOString(),
    },
  ]);

  useEffect(() => {
    let cancelled = false;
    let handler: ((data: unknown) => void) | null = null;
    let socketRef: Awaited<ReturnType<typeof getSocket>> | null = null;
    (async () => {
      const socket = await getSocket();
      if (cancelled) return;
      socketRef = socket;
      socket.emit("join-parent", parentId);
      handler = (data) =>
        setActivities((prev) =>
          [data as Activity, ...prev].slice(0, 20),
        );
      socket.on("activity-update", handler);
    })();
    return () => {
      cancelled = true;
      if (socketRef && handler) socketRef.off?.("activity-update", handler);
    };
  }, [parentId]);

  const formatTime = (ts: string) => {
    const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return formatShortDate(ts);
  };

  return (
    <div className="wt-card relative overflow-hidden p-4 sm:p-6 min-w-0">
      <span
        className="absolute top-0 left-0 right-0 h-0.5 bg-green-500"
        aria-hidden
      />
      <h2 className="text-base sm:text-xl font-black text-white mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-9 h-9 rounded-xl bg-green-400/20 text-green-300 flex items-center justify-center shrink-0 border border-green-400/30 relative">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        </span>
        Live Activity
      </h2>
      {/* data-lenis-prevent so the parent layout's Lenis smooth-scroll
          doesn't steal wheel events from this inner activity feed. */}
      <div
        className="space-y-2 sm:space-y-2.5 max-h-[320px] sm:max-h-[400px] overflow-y-auto pr-1"
        data-lenis-prevent
      >
        {activities.map((a, i) => (
          <div
            key={i}
            className="wt-row relative overflow-hidden flex gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 min-w-0"
          >
            <span
              className="absolute top-0 bottom-0 left-0 w-1 bg-[#E96479]"
              aria-hidden
            />
            <div className="min-w-0 flex-1 pl-1.5">
              <p className="text-xs sm:text-sm font-black text-white break-words leading-snug">
                {a.childName === "System" ? a.activity : `${a.childName} ${a.activity}`}
              </p>
              {a.detail && (
                <p className="text-[11px] sm:text-xs font-bold text-white/65 truncate mt-0.5">
                  {a.detail}
                </p>
              )}
              <p className="text-[9px] sm:text-[10px] text-white/50 mt-1 uppercase font-black tracking-widest">
                {formatTime(a.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
