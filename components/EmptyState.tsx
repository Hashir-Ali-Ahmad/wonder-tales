"use client";

import { ReactNode } from "react";
import { WonderOwl, type OwlMood } from "./Mascot";

interface Props {
  title: string;
  description?: string;
  mood?: OwlMood;
  action?: ReactNode;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: { owl: 80, container: "p-8 rounded-3xl", title: "text-xl", desc: "text-sm" },
  md: { owl: 120, container: "p-12 rounded-[40px]", title: "text-2xl", desc: "text-base" },
  lg: { owl: 160, container: "p-16 rounded-[50px]", title: "text-3xl", desc: "text-lg" },
};

/**
 * Reusable empty state featuring the mascot.
 * Replaces generic "no data" icons with warm, on-brand messaging.
 */
export default function EmptyState({
  title,
  description,
  mood = "reading",
  action,
  size = "md",
}: Props) {
  const s = SIZES[size];

  return (
    <div className={`max-w-2xl mx-auto bg-white ${s.container} border-4 border-dashed border-[#FFD93D] text-center relative`}>
      <div className="flex justify-center mb-4">
        <WonderOwl size={s.owl} mood={mood} />
      </div>
      <h2 className={`${s.title} font-black text-[#4D455D] mb-3`}>{title}</h2>
      {description && (
        <p className={`${s.desc} font-bold text-[#707070] mb-6 max-w-md mx-auto`}>
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
