"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/**
 * Slim banner pinned to the top of the viewport when the browser is
 * offline. Only renders if `navigator.onLine === false`. Stays out of
 * the way on every other state.
 */
export default function OfflineBanner() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-[400] flex items-center justify-center gap-2 bg-orange-500 text-white text-xs sm:text-sm font-bold py-1.5 px-4 shadow-md"
    >
      <WifiOff size={14} />
      You&apos;re offline — only previously-viewed content is available.
    </div>
  );
}
