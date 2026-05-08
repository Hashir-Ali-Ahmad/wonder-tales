"use client";

import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Home, Sun, Moon, Leaf, Zap } from "lucide-react";
import {
  useScreenSafety,
  setScreenSafety,
} from "./screen-safety/useScreenSafety";

/**
 * Single floating dock at the bottom of every activity page.
 * Combines the page-completion controls (Home + I'm Done) with the
 * comfort toggles (Soft Mode + Calm Mode) so the bottom chrome reads
 * as one coordinated pill instead of two scattered groups.
 *
 * Hidden on the dashboard, list/hub views, and fullscreen experiences.
 */
const HIDDEN_PATHS = [
  "/child/dashboard",
  "/child/games/brick-breaker",
  "/child/achievements",
  "/child/stories",
  "/child/books",
  "/child/cartoons",
  "/child/games",
  "/child/poems",
  "/child/learn",
  "/child/quiz",
  "/child/favorites",
  "/child/learn/trace-test",
];

/**
 * Cartoon player is the only activity surface where the magical shelf
 * stays off — its dark video frame would clash with a warm sunset
 * gradient. Every other reader/lesson page has cream space below the
 * content where the shelf reads as a friendly stage for the dock.
 */
function shouldShowShelf(pathname: string): boolean {
  if (pathname.startsWith("/child/cartoons/")) return false;
  return true;
}

export default function FinishBar() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const router = useRouter();
  const cfg = useScreenSafety();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Soft Mode local state (Auto/On/Off + body class).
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

  if (!pathname.startsWith("/child/")) return null;
  // Normalise trailing slashes so /child/learn/trace-test/ also matches.
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  if (HIDDEN_PATHS.includes(cleanPath)) return null;

  const assignmentId = searchParams.get("assignment");
  const hasMission = !!assignmentId;

  function cycleSoft() {
    const next = softMode === "auto" ? "off" : softMode === "off" ? "on" : "auto";
    setSoftMode(next);
    localStorage.setItem("wt-soft-mode", next);
  }

  // Smart "where to go after the kid finishes". Mission ⇒ dashboard
  // (so they see the mission marked complete). Otherwise return to the
  // logical parent list — story reader → /child/stories, book reader →
  // /child/books, and so on.
  function nextDestination(): string {
    if (assignmentId) return "/child/dashboard";
    if (pathname.startsWith("/child/stories/")) return "/child/stories";
    if (pathname.startsWith("/child/books/")) return "/child/books";
    if (pathname.startsWith("/child/cartoons/")) return "/child/cartoons";
    if (pathname.startsWith("/child/quiz/")) return "/child/quiz";
    if (pathname.startsWith("/child/learn/")) return "/child/learn";
    return "/child/dashboard";
  }

  async function handleDone() {
    setSubmitting(true);
    try {
      if (assignmentId) {
        await fetch(`/api/child/assignments/${assignmentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "completed" }),
        });
      }
      setDone(true);
      const dest = nextDestination();
      setTimeout(() => router.push(dest), 600);
    } catch {
      setSubmitting(false);
    }
  }

  const showShelf = shouldShowShelf(pathname);

  return (
    <>
      {/* Footer chrome shelf — clearly visible warm gradient anchor for
          the floating pill. Suppressed on full-bleed reader/player pages
          (story / book / cartoon) where content runs to the viewport edge
          and the shelf would visibly overlap. */}
      {showShelf && (
        <>
          {/* Magical horizon shelf — twilight sunset, distant hills, moon,
              floating balloons, stars and a peeking Wonder Owl. The whole
              scene reads as the "stage" the dock pill is performing on. */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 overflow-hidden"
            style={{ height: "150px" }}
          >
            {/* Sky gradient — yellow horizon → coral → deep magenta */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, #FFD93D 0%, #FF9F66 30%, #E96479 60%, rgba(108, 70, 168, 0.55) 90%, rgba(108, 70, 168, 0) 100%)",
              }}
            />

            {/* Twinkling stars layer (calm-mode hidden). Shown at every
                breakpoint — they sit in the top half of the shelf
                where the dock pill never reaches, so phones get the
                same magical sky as tablets. */}
            <div
              data-calm-hide
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(3px 3px at 8% 22%, #FFFFFF, transparent 60%), radial-gradient(2px 2px at 22% 14%, #FFFFFF, transparent 60%), radial-gradient(2.5px 2.5px at 38% 26%, #FFFFFF, transparent 60%), radial-gradient(2px 2px at 58% 18%, #FFF7C4, transparent 60%), radial-gradient(3px 3px at 74% 28%, #FFFFFF, transparent 60%), radial-gradient(2.5px 2.5px at 88% 16%, #FFF7C4, transparent 60%), radial-gradient(2px 2px at 95% 34%, #FFFFFF, transparent 60%)",
                opacity: 0.95,
              }}
            />

            {/* Moon — soft glowing disc in the upper-left, away from pill.
                Slightly smaller on phones so it stays in proportion to
                the narrower shelf width. */}
            <div
              data-calm-hide
              className="absolute w-7 h-7 sm:w-[34px] sm:h-[34px]"
              style={{
                top: "16px",
                left: "8%",
                borderRadius: "50%",
                background: "radial-gradient(circle at 35% 35%, #FFFBE6 0%, #FFE89A 70%, #FFD93D 100%)",
                boxShadow: "0 0 24px rgba(255, 245, 180, 0.7), 0 0 48px rgba(255, 217, 61, 0.4)",
              }}
            />

            {/* Floating balloons — left side. The two left balloons live
                near the left edge (16-22% on phone, 20-26% on tablets+)
                so they stay clear of the centered dock pill at every
                viewport width. Sizes scale with the breakpoint. */}
            <svg
              data-calm-hide
              className="absolute"
              style={{ left: "16%", top: "18px", width: "22px", height: "52px" }}
              viewBox="0 0 26 60"
            >
              <ellipse cx="13" cy="14" rx="11" ry="13" fill="#9333EA" />
              <path d="M13 27 L13 58" stroke="#3D3548" strokeWidth="1" fill="none" opacity="0.5" />
              <path d="M11 27 L13 30 L15 27 Z" fill="#9333EA" />
              <ellipse cx="9" cy="9" rx="3" ry="4" fill="#FFFFFF" opacity="0.45" />
            </svg>
            <svg
              data-calm-hide
              className="absolute"
              style={{ left: "26%", top: "6px", width: "18px", height: "46px" }}
              viewBox="0 0 22 55"
            >
              <ellipse cx="11" cy="12" rx="9" ry="11" fill="#34D399" />
              <path d="M11 23 L11 53" stroke="#3D3548" strokeWidth="1" fill="none" opacity="0.5" />
              <path d="M9 23 L11 26 L13 23 Z" fill="#34D399" />
              <ellipse cx="8" cy="8" rx="2.5" ry="3.5" fill="#FFFFFF" opacity="0.45" />
            </svg>

            {/* Floating balloons — right side. Mirrors the left, hugging
                the right edge so the dock pill in the centre stays
                visually clean on phones. */}
            <svg
              data-calm-hide
              className="absolute"
              style={{ right: "16%", top: "12px", width: "20px", height: "50px" }}
              viewBox="0 0 24 58"
            >
              <ellipse cx="12" cy="13" rx="10" ry="12" fill="#60A5FA" />
              <path d="M12 25 L12 56" stroke="#3D3548" strokeWidth="1" fill="none" opacity="0.5" />
              <path d="M10 25 L12 28 L14 25 Z" fill="#60A5FA" />
              <ellipse cx="9" cy="9" rx="2.5" ry="3.5" fill="#FFFFFF" opacity="0.45" />
            </svg>

            {/* Distant hills silhouette — three layered curves of decreasing
                darkness give a sense of depth like a real horizon. */}
            <svg
              className="absolute bottom-0 inset-x-0 w-full"
              viewBox="0 0 1440 80"
              preserveAspectRatio="none"
              style={{ height: "80px" }}
            >
              {/* Far hill — purple haze */}
              <path
                d="M0,80 L0,55 Q180,30 360,45 T720,40 Q900,30 1080,45 T1440,50 L1440,80 Z"
                fill="#5B3A8C"
                opacity="0.55"
              />
              {/* Mid hill — deeper purple */}
              <path
                d="M0,80 L0,65 Q200,45 480,55 T960,52 Q1200,42 1440,60 L1440,80 Z"
                fill="#3D2563"
                opacity="0.85"
              />
              {/* Near hill — almost black, with tiny tree silhouettes */}
              <path
                d="M0,80 L0,72 Q280,60 560,68 T1080,64 Q1280,58 1440,70 L1440,80 Z"
                fill="#1E0F3D"
              />
              {/* Tiny tree triangles on the near hill */}
              <g fill="#1E0F3D">
                <polygon points="180,68 173,76 187,76" />
                <polygon points="430,66 422,76 438,76" />
                <polygon points="630,66 623,76 637,76" />
                <polygon points="900,64 892,76 908,76" />
                <polygon points="1180,66 1172,76 1188,76" />
              </g>
            </svg>

            {/* Wavy top edge — sunset feathers into the cream page above */}
            <svg
              viewBox="0 0 1440 30"
              preserveAspectRatio="none"
              className="absolute top-0 inset-x-0 w-full"
              style={{ height: "30px", transform: "translateY(-99%)" }}
            >
              <path
                d="M0,30 Q360,0 720,15 T1440,30 L1440,30 L0,30 Z"
                fill="rgba(108, 70, 168, 0.18)"
              />
            </svg>
          </div>

          {/* Wonder Owl peek — perched on the bottom-right of the shelf
              so the dock has a friendly companion. Calm-mode hidden.
              Shows on every screen now (was tablet+ only); responsive
              sizes keep the owl proportional to the dock pill — 50px
              on phones, 60px on small tablets, 70px on desktop. */}
          <svg
            aria-hidden="true"
            data-calm-hide
            className="pointer-events-none fixed bottom-1 z-20 w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px]"
            style={{ right: "4%" }}
            viewBox="-10 -10 140 140"
          >
            <ellipse cx="60" cy="115" rx="38" ry="6" fill="rgba(0,0,0,0.18)" />
            <ellipse cx="60" cy="68" rx="44" ry="46" fill="#7E6BA8" />
            <ellipse cx="60" cy="76" rx="32" ry="34" fill="#FFFDD0" />
            {/* Wings */}
            <path d="M 18 60 Q 8 78, 22 100 Q 30 92, 28 70 Z" fill="#7E6BA8" />
            <path d="M 102 60 Q 112 78, 98 100 Q 90 92, 92 70 Z" fill="#7E6BA8" />
            {/* Open eyes — looking up at the dock */}
            <circle cx="50" cy="58" r="6" fill="#FFFDD0" />
            <circle cx="70" cy="58" r="6" fill="#FFFDD0" />
            <circle cx="50" cy="58" r="3" fill="#3D3548" />
            <circle cx="70" cy="58" r="3" fill="#3D3548" />
            <circle cx="51" cy="57" r="1" fill="#FFFFFF" />
            <circle cx="71" cy="57" r="1" fill="#FFFFFF" />
            {/* Beak */}
            <path
              d="M 56 72 L 64 72 L 60 80 Z"
              fill="#FFD93D"
              stroke="#D9A627"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {/* Tufts */}
            <path d="M 28 28 L 36 14 L 40 32 Z" fill="#7E6BA8" />
            <path d="M 92 28 L 84 14 L 80 32 Z" fill="#7E6BA8" />
            {/* Cheek blush */}
            <ellipse cx="40" cy="74" rx="4" ry="2.5" fill="#FF9FB4" opacity="0.6" />
            <ellipse cx="80" cy="74" rx="4" ry="2.5" fill="#FF9FB4" opacity="0.6" />
          </svg>
        </>
      )}
    <div
      className="fixed bottom-4 sm:bottom-6 z-30 pointer-events-none flex justify-center"
      style={{ left: 12, right: 12 }}
    >
      <div
        className="flex items-center gap-1 sm:gap-2 rounded-full p-1 sm:p-1.5 pointer-events-auto max-w-full"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.32) 100%)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.55)",
          boxShadow:
            "0 18px 40px -12px rgba(45, 67, 86, 0.25), 0 6px 20px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -1px 0 rgba(255, 217, 61, 0.45)",
        }}
      >
        {/* Soft Mode */}
        <button
          onClick={cycleSoft}
          aria-label="Toggle Soft Mode"
          title={
            softMode === "auto"
              ? `Soft Mode: Auto${softActive ? " (on)" : " (off)"}`
              : softMode === "on"
                ? "Soft Mode: On"
                : "Soft Mode: Off"
          }
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
          style={{
            background: softActive ? "#3D3548" : "transparent",
            color: softActive ? "#FFFFFF" : "#3D3548",
          }}
        >
          {softActive ? <Moon size={14} /> : <Sun size={14} />}
        </button>

        {/* Calm Mode */}
        <button
          onClick={() => setScreenSafety({ calmMode: !cfg.calmMode })}
          aria-pressed={cfg.calmMode}
          aria-label="Toggle Calm Mode"
          title={cfg.calmMode ? "Calm Mode: On" : "Calm Mode: Off"}
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
          style={{
            background: cfg.calmMode ? "#5C8A60" : "transparent",
            color: cfg.calmMode ? "#FFFFFF" : "#3D3548",
          }}
        >
          {cfg.calmMode ? <Leaf size={14} /> : <Zap size={14} />}
        </button>

        {/* Divider */}
        <span
          aria-hidden="true"
          className="hidden sm:block w-px h-7 bg-[#F4ECDA] flex-shrink-0"
        />

        {/* Home — icon only on phones, label on tablets+ */}
        <button
          onClick={() => router.push("/child/dashboard")}
          className="flex items-center justify-center gap-1.5 px-2 sm:px-4 w-8 h-8 sm:w-auto sm:h-10 rounded-full text-[#707070] hover:text-[#E96479] font-black text-xs sm:text-sm transition-colors flex-shrink-0"
          aria-label="Back to dashboard"
        >
          <Home size={14} className="sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Home</span>
        </button>

        {/* I'm Done — icon + short label on phones, full label on tablets+ */}
        <button
          onClick={handleDone}
          disabled={submitting}
          className="flex items-center gap-1 sm:gap-1.5 bg-[#E96479] hover:bg-[#D85368] disabled:opacity-70 text-white px-2.5 sm:px-5 h-8 sm:h-10 rounded-full font-black text-[11px] sm:text-sm shadow-lg shadow-red-200 active:scale-95 transition-all flex-shrink-0"
        >
          <Check size={14} />
          <span>
            {done
              ? "Yay!"
              : submitting
                ? "..."
                : hasMission
                  ? <><span className="sm:hidden">Done ✓</span><span className="hidden sm:inline">Done · Mission ✓</span></>
                  : <><span className="sm:hidden">Done</span><span className="hidden sm:inline">I&apos;m Done</span></>}
          </span>
        </button>
      </div>
    </div>
    </>
  );
}
