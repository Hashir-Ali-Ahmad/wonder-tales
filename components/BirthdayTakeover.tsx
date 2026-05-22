"use client";

/**
 * v6.8 BirthdayTakeover — once-per-year cake screen.
 *
 * Mounted on the dashboard with the kid's DOB + last-celebrated year
 * passed in from the server component. If today matches the DOB's
 * month + day AND the stored year is less than the current year, the
 * full-screen takeover fires, the kid taps Continue, the API marks
 * this year as celebrated, and the takeover dismounts.
 *
 * Visuals:
 *   • Soft warm gradient overlay
 *   • Wonder Owl wearing a party hat, dancing (`celebrating` mood)
 *   • Big bilingual greeting: "Happy Birthday {name}!" + "{name}
 *     سالگرہ مبارک"
 *   • Cake + sparkles
 *   • Continuous confetti rain along the top edge until dismissed
 *
 * Calm-mode (body.calm-mode) strips the confetti + animations but
 * still shows the cake + greeting — the kid never misses their day.
 */

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles, Cake } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";

interface Props {
  /** "YYYY-MM-DD" — empty / missing → component is a no-op. */
  dob: string;
  /** Last year for which the takeover already fired. 0 means never. */
  lastBirthdayCelebrated: number;
  /** Kid's display name, used in the greeting. */
  name: string;
}

function todayParts(): { year: number; month: number; day: number } {
  const d = new Date();
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
  };
}

function isBirthdayToday(dob: string): boolean {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return false;
  const [, mStr, dStr] = dob.split("-");
  const m = Number(mStr);
  const d = Number(dStr);
  const today = todayParts();
  return today.month === m && today.day === d;
}

export default function BirthdayTakeover({
  dob,
  lastBirthdayCelebrated,
  name,
}: Props) {
  const today = todayParts();
  const shouldFire =
    isBirthdayToday(dob) && lastBirthdayCelebrated < today.year;

  const [open, setOpen] = useState(shouldFire);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (shouldFire) {
      // Tiny delay so the dashboard paints first — better moment of
      // surprise than slamming the cake screen on cold load.
      const t = window.setTimeout(() => {
        playFanfare();
      }, 350);
      return () => window.clearTimeout(t);
    }
    // shouldFire is computed from props that won't change during mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismiss = useCallback(async () => {
    setOpen(false);
    try {
      await fetch("/api/child/birthday-celebrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ year: today.year }),
      });
    } catch {
      // If the network's down the kid still gets the cake — the year
      // marker just won't update, which means they'd see it twice in
      // the worst case. Acceptable; the page reload + retry will fix it.
    }
  }, [today.year]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Happy Birthday ${name}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9500,
        background:
          "radial-gradient(ellipse at top, #FFE4B5 0%, #FFD1DC 50%, #C7A8E7 100%)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      {/* Continuous confetti rain across the top */}
      <div data-calm-hide aria-hidden style={{ position: "absolute", inset: 0 }}>
        <ConfettiBurst trigger={open} duration={6000} />
      </div>

      {/* Floating balloons in the corners */}
      <div
        data-calm-hide
        aria-hidden
        style={{
          position: "absolute",
          top: "max(16px, env(safe-area-inset-top, 16px))",
          left: 12,
          display: "flex",
          gap: 14,
          fontSize: 28,
          animation: "wt-balloon-drift 5s ease-in-out infinite",
        }}
      >
        <span>🎈</span>
        <span style={{ animationDelay: "1s" }}>🎈</span>
      </div>
      <div
        data-calm-hide
        aria-hidden
        style={{
          position: "absolute",
          top: "max(16px, env(safe-area-inset-top, 16px))",
          right: 12,
          display: "flex",
          gap: 14,
          fontSize: 28,
          animation: "wt-balloon-drift 5s ease-in-out infinite",
          animationDelay: "0.4s",
        }}
      >
        <span>🎈</span>
        <span>🎈</span>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          maxWidth: 480,
        }}
      >
        {/* Owl + party hat */}
        <div style={{ position: "relative" }}>
          <WonderOwl mood="celebrating" size={140} />
          {/* Inline party hat — positioned over the owl's head */}
          <svg
            viewBox="0 0 60 60"
            width="56"
            height="56"
            aria-hidden
            style={{
              position: "absolute",
              top: -10,
              left: "50%",
              transform: "translateX(-50%) rotate(-12deg)",
            }}
          >
            <polygon points="30,4 12,52 48,52" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
            <circle cx="22" cy="22" r="3.5" fill="#FBBF24" />
            <circle cx="36" cy="36" r="3.5" fill="#38BDF8" />
            <circle cx="30" cy="14" r="2.5" fill="#A7F3D0" />
            <circle cx="30" cy="4" r="4" fill="#FBBF24" />
            <path d="M 30 4 L 30 -4" stroke="#FBBF24" strokeWidth="2" />
            <path d="M 27 -4 Q 30 -8 33 -4" fill="#FBBF24" />
          </svg>
        </div>

        <h1
          className="font-black text-[#E11D48] mt-4 leading-tight"
          style={{
            fontSize: "clamp(1.75rem, 6vw, 2.5rem)",
            textShadow: "0 2px 6px rgba(255,255,255,0.8)",
          }}
        >
          Happy Birthday, {name}!
        </h1>
        <p
          className="font-urdu font-black text-[#7C2D12] mt-1"
          style={{
            fontSize: "clamp(1.25rem, 5vw, 1.75rem)",
            lineHeight: 1.8,
            textShadow: "0 1px 3px rgba(255,255,255,0.7)",
          }}
        >
          {name} سالگرہ مبارک
        </p>

        {/* Cake + sparkles row */}
        <div
          data-calm-hide
          aria-hidden
          style={{
            marginTop: "1rem",
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: "clamp(3rem, 10vw, 4.5rem)",
            animation: "wt-cake-bounce 1.6s ease-in-out infinite",
          }}
        >
          <Sparkles size={28} fill="#FBBF24" stroke="#F59E0B" />
          <Cake size={64} fill="#F472B6" stroke="#BE185D" strokeWidth={1.5} />
          <Sparkles size={28} fill="#FBBF24" stroke="#F59E0B" />
        </div>

        <p className="font-bold text-[#7C2D12] mt-4 text-sm sm:text-base">
          Wonder the Owl baked something just for you — go enjoy your day!
        </p>

        <button
          type="button"
          onClick={dismiss}
          className="mt-6 inline-flex items-center justify-center gap-2 bg-[#E11D48] hover:bg-[#BE185D] text-white px-6 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 transition-transform"
        >
          Let&apos;s celebrate 🎉
        </button>
      </div>

      <style>{`
        @keyframes wt-balloon-drift {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-12px) rotate(4deg); }
        }
        @keyframes wt-cake-bounce {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.05) translateY(-6px); }
        }
        body.calm-mode [data-calm-hide] { animation: none !important; }
      `}</style>
    </div>,
    document.body,
  );
}
