"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";

// Routes where the floating button is unnecessary or obscures content.
// The dashboard renders its own inline toggle inside the hamburger menu;
// list/hub pages should also stay clean. Activity pages (story reader,
// quiz, learn modules) keep the floating toggle as a quick access point.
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
 * Soft / Bedtime mode — applies a warm, blue-light-reduced filter to the
 * page after dusk (auto, 19:00–06:59) or when the child/parent toggles
 * it manually. Backed by AAO and pediatric sleep research linking
 * blue-light exposure near bedtime to melatonin suppression.
 *
 * Stored in localStorage as "wt-soft-mode": "auto" | "on" | "off".
 * Auto is the default.
 */
export default function SoftMode() {
  const pathname = usePathname() || "";
  const [mode, setMode] = useState<"auto" | "on" | "off">("auto");
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("wt-soft-mode") as
      | "auto"
      | "on"
      | "off"
      | null;
    if (stored) setMode(stored);
  }, []);

  useEffect(() => {
    function recompute() {
      let active = false;
      if (mode === "on") active = true;
      else if (mode === "off") active = false;
      else {
        const h = new Date().getHours();
        active = h >= 19 || h < 7;
      }
      setIsActive(active);
      document.body.classList.toggle("soft-mode", active);
    }
    recompute();
    const id = setInterval(recompute, 60_000);
    return () => clearInterval(id);
  }, [mode]);

  function cycle() {
    const next = mode === "auto" ? "off" : mode === "off" ? "on" : "auto";
    setMode(next);
    localStorage.setItem("wt-soft-mode", next);
  }

  const label =
    mode === "auto"
      ? `Soft Mode: Auto${isActive ? " (on)" : " (off)"}`
      : mode === "on"
        ? "Soft Mode: On"
        : "Soft Mode: Off";

  // Pages with their own inline toggle hide the floating one to avoid
  // obscuring their content (e.g. dashboard cards).
  if (HIDDEN_ROUTES.includes(pathname)) return null;

  return (
    <button
      onClick={cycle}
      title={label}
      aria-label={label}
      className="fixed bottom-6 left-6 z-40 bg-white/90 backdrop-blur border-2 border-[#FFD93D] hover:border-[#D9536C] rounded-full p-3 shadow-lg text-[#3D3548] transition-colors"
    >
      {isActive ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
