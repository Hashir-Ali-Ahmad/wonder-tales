"use client";

import { Leaf, Zap } from "lucide-react";
import { usePathname } from "next/navigation";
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
 * Floating toggle that sits at the bottom-left next to the SoftMode
 * button. Lets the child (or anyone supervising them) instantly switch
 * the whole portal into low-stimulation mode — no animations, no
 * confetti, no decorative emoji, calm background.
 */
export default function CalmModeToggle() {
  const pathname = usePathname() || "";
  const cfg = useScreenSafety();
  const active = cfg.calmMode;

  // Hidden where an inline toggle is rendered in the page header.
  if (HIDDEN_ROUTES.includes(pathname)) return null;

  return (
    <button
      onClick={() => setScreenSafety({ calmMode: !active })}
      title={active ? "Calm Mode is ON — tap to turn off" : "Calm Mode — turn off animations"}
      aria-label={active ? "Turn off Calm Mode" : "Turn on Calm Mode"}
      aria-pressed={active}
      className="fixed bottom-6 left-24 z-40 backdrop-blur border-2 rounded-full p-3 shadow-lg transition-colors"
      style={{
        background: active ? "#5C8A60" : "rgba(253,249,240,0.92)",
        borderColor: active ? "#5C8A60" : "#F5C84B",
        color: active ? "#FFFFFF" : "#3D3548",
      }}
    >
      {active ? <Leaf size={18} /> : <Zap size={18} />}
    </button>
  );
}
