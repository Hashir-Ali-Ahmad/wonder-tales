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
    const socket = getSocket();

    socket.emit("join-parent", parentId);

    socket.on("activity-update", (data: Activity) => {
      setActivities((prev) => [data, ...prev].slice(0, 20));
    });

    return () => {
      socket.off("activity-update");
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
    <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5]">
      <h2 className="text-xl font-bold text-[#4D455D] mb-6 flex items-center gap-2">
        <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
        Live Activity
      </h2>
      {/* data-lenis-prevent so the parent layout's Lenis smooth-scroll
          doesn't steal wheel events from this inner activity feed. */}
      <div
        className="space-y-4 max-h-[400px] overflow-y-auto"
        data-lenis-prevent
      >
        {activities.map((a, i) => (
          <div key={i} className="flex gap-3">
            <div className="w-2 bg-[#E96479] rounded-full flex-shrink-0"></div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#4D455D]">
                {a.childName === "System" ? a.activity : `${a.childName} ${a.activity}`}
              </p>
              {a.detail && (
                <p className="text-xs text-[#707070] truncate">{a.detail}</p>
              )}
              <p className="text-[10px] text-[#A0A0A0] mt-1 uppercase font-bold tracking-tighter">
                {formatTime(a.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
