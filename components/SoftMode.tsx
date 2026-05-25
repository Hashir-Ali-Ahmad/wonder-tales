"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import {
  setScreenSafety,
  useScreenSafety,
} from "@/components/screen-safety/useScreenSafety";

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
 * Setting follows the kid across devices via /api/child/screen-safety
 * (softMode: "auto" | "on" | "off"). v6.6- stored only in localStorage,
 * which meant a kid who switched devices lost the parent's preference.
 * v6.7+ syncs through the same store as calm-mode / color-blind. A
 * one-shot migration moves any legacy `wt-soft-mode` localStorage key
 * into the server profile on first mount.
 */
export default function SoftMode() {
  const pathname = usePathname() || "";
  const cfg = useScreenSafety();
  const mode = cfg.softMode;
  const [isActive, setIsActive] = useState(false);

  // One-shot migration of the legacy localStorage key into the synced
  // store. Runs once per browser; harmless on subsequent loads.
  useEffect(() => {
    try {
      const legacy = localStorage.getItem("wt-soft-mode");
      if (legacy && ["auto", "on", "off"].includes(legacy)) {
        if (legacy !== mode) {
          setScreenSafety({ softMode: legacy as "auto" | "on" | "off" });
        }
        localStorage.removeItem("wt-soft-mode");
      }
    } catch {}
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    return () => {
      clearInterval(id);
      // Unmount cleanup — strip the body class so the sepia/dim
      // filter doesn't leak into routes outside the child portal
      // (e.g. /welcome, /parent/*). Without this, navigating from
      // /child/* during evening hours leaves the parent dashboard
      // looking dimmed and reads as "a dark overlay covers the page".
      document.body.classList.remove("soft-mode");
    };
  }, [mode]);

  function cycle() {
    const next = mode === "auto" ? "off" : mode === "off" ? "on" : "auto";
    setScreenSafety({ softMode: next });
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
