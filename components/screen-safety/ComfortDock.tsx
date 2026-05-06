"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sun, Moon, Leaf, Zap } from "lucide-react";
import { useScreenSafety, setScreenSafety } from "./useScreenSafety";

const HIDDEN_ROUTES = [
  "/child/dashboard",
  "/child/achievements",
  "/child/stories",
  "/child/books",
  "/child/cartoons",
  "/child/games",
  "/child/poems",
  "/child/learn",
  "/child/quiz",
];

/**
 * Single floating pill that holds Soft Mode + Calm Mode toggles.
 * Sits at the bottom-left, visually matching FinishBar's pill so the
 * chrome row reads as a coordinated set instead of scattered buttons.
 */
export default function ComfortDock() {
  const pathname = usePathname() || "";
  const cfg = useScreenSafety();

  const [softMode, setSoftMode] = useState<"auto" | "on" | "off">("auto");
  const [softActive, setSoftActive] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("wt-soft-mode") as
      | "auto"
      | "on"
      | "off"
      | null;
    if (stored) setSoftMode(stored);
  }, []);

  useEffect(() => {
    function recompute() {
      let active = false;
      if (softMode === "on") active = true;
      else if (softMode === "off") active = false;
      else {
        const h = new Date().getHours();
        active = h >= 19 || h < 7;
      }
      setSoftActive(active);
      document.body.classList.toggle("soft-mode", active);
    }
    recompute();
    const id = setInterval(recompute, 60_000);
    return () => clearInterval(id);
  }, [softMode]);

  if (HIDDEN_ROUTES.includes(pathname)) return null;
  if (!pathname.startsWith("/child/")) return null;

  function cycleSoft() {
    const next = softMode === "auto" ? "off" : softMode === "off" ? "on" : "auto";
    setSoftMode(next);
    localStorage.setItem("wt-soft-mode", next);
  }

  return (
    <div
      className="fixed bottom-6 left-6 z-30 flex gap-1 rounded-full p-1.5 shadow-2xl border-2 border-[#FFD93D]"
      style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" }}
    >
      <button
        onClick={cycleSoft}
        title={
          softMode === "auto"
            ? `Soft Mode: Auto${softActive ? " (on)" : " (off)"}`
            : softMode === "on"
              ? "Soft Mode: On"
              : "Soft Mode: Off"
        }
        aria-label="Toggle Soft Mode"
        className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
        style={{
          background: softActive ? "#3D3548" : "transparent",
          color: softActive ? "#FFFFFF" : "#3D3548",
        }}
      >
        {softActive ? <Moon size={16} /> : <Sun size={16} />}
      </button>
      <button
        onClick={() => setScreenSafety({ calmMode: !cfg.calmMode })}
        title={cfg.calmMode ? "Calm Mode: On" : "Calm Mode: Off"}
        aria-pressed={cfg.calmMode}
        aria-label="Toggle Calm Mode"
        className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
        style={{
          background: cfg.calmMode ? "#5C8A60" : "transparent",
          color: cfg.calmMode ? "#FFFFFF" : "#3D3548",
        }}
      >
        {cfg.calmMode ? <Leaf size={16} /> : <Zap size={16} />}
      </button>
    </div>
  );
}
