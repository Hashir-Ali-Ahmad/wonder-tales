"use client";

/**
 * SavingIndicator — tiny HUD chip that shows when the mastery queue
 * has pending items waiting to sync. Sits in the page header (or
 * anywhere a module wants), only visible while > 0 items are queued.
 *
 * Wired to the `subscribePending` API of `lib/learn/masteryQueue.ts`.
 */

import { useEffect, useState } from "react";
import { CloudOff } from "lucide-react";
import { subscribePending } from "@/lib/learn/masteryQueue";

export default function SavingIndicator() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const unsubscribe = subscribePending(setCount);
    return unsubscribe;
  }, []);

  if (count === 0) return null;

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-800 shadow-sm"
      role="status"
      aria-live="polite"
      title={`${count} mastery update${count === 1 ? "" : "s"} waiting to sync`}
    >
      <CloudOff size={11} />
      Saving…
    </span>
  );
}
