import { BADGES } from "@/lib/badges";
import { Lock } from "lucide-react";

interface BadgeGridProps {
  earned: string[];
}

export default function BadgeGrid({ earned }: BadgeGridProps) {
  const earnedSet = new Set(earned);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
      {BADGES.map((badge) => {
        const isEarned = earnedSet.has(badge.id);
        return (
          <div
            key={badge.id}
            className={`p-6 rounded-3xl border-4 text-center transition-all ${
              isEarned
                ? "bg-white border-[#FFD93D] shadow-xl hover:-translate-y-2"
                : "bg-gray-50 border-gray-200 opacity-60"
            }`}
          >
            <div className="relative mb-3">
              <div className={`text-6xl ${isEarned ? "animate-bounce" : "grayscale"}`}>
                {badge.emoji}
              </div>
              {!isEarned && (
                <div className="absolute top-0 right-0 w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
                  <Lock size={14} className="text-white" />
                </div>
              )}
            </div>
            <h3 className={`font-black text-sm ${isEarned ? "text-[#4D455D]" : "text-gray-500"}`}>
              {badge.name}
            </h3>
            <p className="text-xs text-[#707070] mt-1">{badge.description}</p>
          </div>
        );
      })}
    </div>
  );
}
