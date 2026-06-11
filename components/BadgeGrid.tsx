"use client";

import { BADGES } from "@/lib/badges";
import { Lock, Sparkles } from "lucide-react";
import GlassCard from "@/components/premium/GlassCard";
import EntranceStagger from "@/components/premium/EntranceStagger";

interface BadgeGridProps {
  earned: string[];
}

export default function BadgeGrid({ earned }: BadgeGridProps) {
  const earnedSet = new Set(earned);

  return (
    <EntranceStagger
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
      amount={24}
    >
      {BADGES.map((badge) => {
        const isEarned = earnedSet.has(badge.id);
        return (
          <GlassCard
            key={badge.id}
            tint={
              isEarned
                ? "rgba(255, 217, 61, 0.32)"
                : "rgba(160, 160, 160, 0.1)"
            }
            noLift={!isEarned}
            className={`p-3 sm:p-5 lg:p-6 text-center min-w-0 ${!isEarned ? "opacity-65" : ""}`}
            style={
              isEarned
                ? {
                    boxShadow:
                      "0 22px 44px -12px rgba(217, 83, 108, 0.28), 0 4px 14px -4px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 0 0 1px rgba(255, 217, 61, 0.45)",
                  }
                : {}
            }
          >
            {isEarned && (
              <div
                className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center gap-1 bg-[#FFD93D] text-[#3D3548] px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider sm:tracking-widest"
                data-calm-hide
              >
                <Sparkles size={9} /> Earned
              </div>
            )}
            <div className="relative mb-2 sm:mb-3 mt-1 sm:mt-2">
              <div
                className={`text-4xl sm:text-5xl lg:text-6xl drop-shadow-md ${
                  isEarned ? "animate-bounce" : "grayscale"
                }`}
                data-calm-hide={isEarned}
              >
                {badge.emoji}
              </div>
              {!isEarned && (
                <div className="absolute top-0 right-1/2 translate-x-6 sm:translate-x-8 w-7 h-7 sm:w-8 sm:h-8 bg-gray-500/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-md">
                  <Lock size={12} className="text-white" />
                </div>
              )}
            </div>
            <h3
              className={`font-black text-xs sm:text-sm md:text-base leading-tight ${
                isEarned ? "text-[#3D3548]" : "text-gray-500"
              }`}
            >
              {badge.name}
            </h3>
            <p className="text-[10px] sm:text-xs text-[#707070] mt-1 line-clamp-2 leading-snug">
              {badge.description}
            </p>
          </GlassCard>
        );
      })}
    </EntranceStagger>
  );
}
