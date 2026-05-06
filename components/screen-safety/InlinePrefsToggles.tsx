"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Leaf, Zap } from "lucide-react";
import { useScreenSafety, setScreenSafety } from "./useScreenSafety";

/**
 * Tiny in-header pair of toggles for Soft Mode and Calm Mode.
 * Mounted on pages where the floating bottom-left buttons would
 * obscure full-bleed content (e.g. the child dashboard grid).
 */
export default function InlinePrefsToggles() {
  const cfg = useScreenSafety();
  const calmActive = cfg.calmMode;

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

  function cycleSoft() {
    const next = softMode === "auto" ? "off" : softMode === "off" ? "on" : "auto";
    setSoftMode(next);
    localStorage.setItem("wt-soft-mode", next);
  }

  return (
    <div className="flex gap-1.5 flex-shrink-0">
      <button
        onClick={cycleSoft}
        title={
          softMode === "auto"
            ? `Soft Mode: Auto${softActive ? " (on)" : " (off)"}`
            : softMode === "on"
              ? "Soft Mode: On"
              : "Soft Mode: Off"
        }
        aria-label="Toggle soft mode"
        className="bg-white w-10 h-10 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#3D3548] flex items-center justify-center hover:border-[#F5C84B] transition-colors"
      >
        {softActive ? <Moon size={16} /> : <Sun size={16} />}
      </button>
      <button
        onClick={() => setScreenSafety({ calmMode: !calmActive })}
        title={calmActive ? "Calm Mode is ON — tap to turn off" : "Calm Mode — turn off animations"}
        aria-label={calmActive ? "Turn off Calm Mode" : "Turn on Calm Mode"}
        aria-pressed={calmActive}
        className="w-10 h-10 rounded-2xl shadow-sm border-2 flex items-center justify-center transition-colors"
        style={{
          background: calmActive ? "#5C8A60" : "#FFFFFF",
          borderColor: calmActive ? "#5C8A60" : "#E5E5E5",
          color: calmActive ? "#FFFFFF" : "#3D3548",
        }}
      >
        {calmActive ? <Leaf size={16} /> : <Zap size={16} />}
      </button>
    </div>
  );
}
