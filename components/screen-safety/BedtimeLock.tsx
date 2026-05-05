"use client";

import { useEffect, useState } from "react";
import { Moon, Star } from "lucide-react";
import { useScreenSafety } from "./useScreenSafety";

/**
 * Bedtime cutoff — when the current local time falls inside the parent-set
 * bedtime window (default 20:00 → 07:00), the child portal locks with a
 * goodnight screen. Backed by pediatric sleep research (blue light /
 * stimulation near bedtime suppresses melatonin and disrupts sleep).
 */
function parseHM(s: string): [number, number] {
  const m = /^(\d{2}):(\d{2})$/.exec(s);
  if (!m) return [20, 0];
  return [parseInt(m[1], 10), parseInt(m[2], 10)];
}

function isInsideWindow(start: string, end: string, now: Date): boolean {
  const [sh, sm] = parseHM(start);
  const [eh, em] = parseHM(end);
  const cur = now.getHours() * 60 + now.getMinutes();
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  if (startMin === endMin) return false;
  if (startMin < endMin) {
    return cur >= startMin && cur < endMin;
  }
  // Wraps midnight (e.g. 20:00 → 07:00)
  return cur >= startMin || cur < endMin;
}

export default function BedtimeLock() {
  const cfg = useScreenSafety();
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    function check() {
      setLocked(isInsideWindow(cfg.bedtimeStart, cfg.bedtimeEnd, new Date()));
    }
    check();
    const id = setInterval(check, 10_000);
    return () => clearInterval(id);
  }, [cfg.bedtimeStart, cfg.bedtimeEnd]);

  if (!locked) return null;

  return (
    <div className="fixed inset-0 z-[300] bg-gradient-to-b from-[#1B1438] via-[#3D3548] to-[#1B1438] flex items-center justify-center p-6 overflow-hidden">
      {/* Twinkling stars */}
      <div className="absolute inset-0 pointer-events-none opacity-60">
        <Star className="absolute top-12 left-16 text-[#F5C84B] fill-[#F5C84B] animate-pulse" size={20} />
        <Star className="absolute top-32 right-24 text-[#F5C84B] fill-[#F5C84B] animate-pulse" size={14} />
        <Star className="absolute top-1/2 left-1/4 text-[#F5C84B] fill-[#F5C84B] animate-pulse" size={16} />
        <Star className="absolute bottom-24 right-1/3 text-[#F5C84B] fill-[#F5C84B] animate-pulse" size={18} />
        <Star className="absolute bottom-16 left-12 text-[#F5C84B] fill-[#F5C84B] animate-pulse" size={12} />
      </div>

      <div className="relative bg-[#FDF9F0]/95 backdrop-blur rounded-[40px] border-4 border-[#F5C84B] shadow-2xl max-w-lg w-full p-10 text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F5C84B] to-[#D9536C] mx-auto mb-5 flex items-center justify-center shadow-lg">
          <Moon size={48} className="text-white" />
        </div>
        <h1 className="text-4xl font-black text-[#3D3548] mb-3">
          Goodnight! 🌙
        </h1>
        <p className="text-[#3D3548]/80 font-bold mb-2 text-lg">
          It&apos;s bedtime now.
        </p>
        <p className="text-[#3D3548]/70 font-bold mb-6">
          Your eyes and brain need rest to grow strong. WonderTales will be
          here for you in the morning!
        </p>
        <div className="bg-[#F4ECDA] rounded-2xl py-3 px-5 text-sm font-bold text-[#3D3548]">
          Come back after {cfg.bedtimeEnd}
        </div>
      </div>
    </div>
  );
}
