"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Menu,
  X,
  Trophy,
  Star,
  Sun,
  Moon,
  Leaf,
  Zap,
  LogOut,
  Flame,
} from "lucide-react";
import { useScreenSafety, setScreenSafety } from "./useScreenSafety";

interface Props {
  xp: number;
  streak: number;
}

/**
 * Hamburger menu for the child dashboard header.
 * Reveals a full-screen panel with stats (streak, XP, achievements link)
 * + accessibility toggles (Soft Mode, Calm Mode) + Logout. Keeps the
 * header itself slim — only the avatar + name + level chip stay visible.
 */
export default function DashboardMenu({ xp, streak }: Props) {
  const cfg = useScreenSafety();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Soft mode — synced via screenSafety so the kid keeps their pick
  // across devices. Body class still toggles locally.
  const softMode = cfg.softMode;
  const [softActive, setSoftActive] = useState(false);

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

  // Lock background scroll while panel is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function cycleSoft() {
    const next = softMode === "auto" ? "off" : softMode === "off" ? "on" : "auto";
    setScreenSafety({ softMode: next });
  }

  const panel = open ? (
    /* Panel padding intentionally mirrors the dashboard wrapper
       (`p-3 md:p-5`) so the close X button lands at the EXACT same
       coordinate as the hamburger it replaced — opening the menu
       should feel like the button stays put while the page swaps
       out beneath it. */
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] bg-[#FFFDD0] flex flex-col p-3 md:p-5"
    >
          <header className="flex items-center mb-3 flex-shrink-0 h-10">
            <h2 className="text-xl font-black text-[#E96479]">Menu</h2>
          </header>
          {/* X close button — fixed to the EXACT same top/right offset
              as the dashboard hamburger so the two icons swap in place
              instead of jumping vertically when the menu opens. */}
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="fixed top-3 right-3 md:top-5 md:right-5 z-[10000] bg-white w-10 h-10 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#3D3548] flex items-center justify-center hover:border-[#F5C84B] transition-colors"
          >
            <X size={20} />
          </button>

          {/* Scroll container — uses the .no-scrollbar utility so the
              global coral pill scrollbar doesn't punch through the
              menu's rounded panel on mobile. Scroll still works via
              swipe / wheel; just no visible bar. */}
          <div
            className="space-y-4 no-scrollbar"
            style={{ flex: 1, minHeight: 0, overflowY: "auto" }}
          >
            {/* Stats */}
            <section>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#707070] mb-2">
                Your Progress
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <StatCard
                  icon={<Star className="text-[#FFD93D] fill-[#FFD93D]" size={18} />}
                  label="Total XP"
                  value={xp.toLocaleString()}
                />
                <StatCard
                  icon={<Flame className="text-orange-500" size={18} />}
                  label="Day streak"
                  value={String(streak)}
                />
              </div>
            </section>

            {/* Quick links */}
            <section>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#707070] mb-2">
                Quick Links
              </h3>
              <Link
                href="/child/achievements"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 bg-white border-2 border-[#E5E5E5] hover:border-[#E96479] rounded-xl p-2.5 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FFD93D]/30 flex items-center justify-center text-[#E96479] flex-shrink-0">
                  <Trophy size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-[#3D3548] text-sm">Achievements</p>
                  <p className="text-[11px] font-bold text-[#707070] truncate">
                    Badges and trophies you&apos;ve earned
                  </p>
                </div>
              </Link>
            </section>

            {/* Eye-friendly toggles */}
            <section>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#707070] mb-2">
                Comfort
              </h3>
              <div className="space-y-2">
                <ToggleRow
                  icon={
                    softActive ? (
                      <Moon size={18} className="text-indigo-500" />
                    ) : (
                      <Sun size={18} className="text-[#F5C84B]" />
                    )
                  }
                  title={
                    softMode === "auto"
                      ? `Soft Mode — Auto${softActive ? " (active now)" : ""}`
                      : softMode === "on"
                        ? "Soft Mode — On"
                        : "Soft Mode — Off"
                  }
                  subtitle="Warm tint reduces blue light"
                  active={softActive}
                  onClick={cycleSoft}
                  activeColor="#F5C84B"
                />
                <ToggleRow
                  icon={
                    cfg.calmMode ? (
                      <Leaf size={18} className="text-white" />
                    ) : (
                      <Zap size={18} className="text-[#5C8A60]" />
                    )
                  }
                  title={cfg.calmMode ? "Calm Mode — On" : "Calm Mode — Off"}
                  subtitle="Removes animations + decorations"
                  active={cfg.calmMode}
                  onClick={() => setScreenSafety({ calmMode: !cfg.calmMode })}
                  activeColor="#5C8A60"
                />
              </div>
            </section>
          </div>

          {/* Logout pinned to bottom */}
          <button
            onClick={() => signOut({ callbackUrl: "/auth/signin" })}
            className="flex-shrink-0 mt-3 flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-xl font-black text-base shadow-lg transition-colors active:scale-95"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
  ) : null;

  return (
    <>
      {/* Hamburger is fixed-positioned to top-right of the VIEWPORT
          (not the dashboard header) so its coordinate is independent
          of however tall the surrounding header content is. The close
          X inside the panel uses the IDENTICAL fixed coordinates, so
          opening / closing the menu swaps icons in place without the
          button ever appearing to jump. */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="fixed top-3 right-3 md:top-5 md:right-5 z-50 bg-white w-10 h-10 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#3D3548] flex items-center justify-center hover:border-[#F5C84B] transition-colors"
      >
        <Menu size={20} />
      </button>
      {/* Render the menu through a portal so it lives directly under
          <body>. This escapes any transformed/scrollable ancestor (e.g.
          PageTransition uses CSS transform), which would otherwise cause
          our position:fixed to be clipped to that ancestor's box. */}
      {mounted && panel ? createPortal(panel, document.body) : null}
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white border-2 border-[#E5E5E5] rounded-xl p-2.5 min-w-0">
      <div className="flex items-center gap-1.5 mb-0.5 min-w-0">
        <span className="flex-shrink-0">{icon}</span>
        <span className="text-[10px] font-bold text-[#707070] uppercase tracking-wider truncate">
          {label}
        </span>
      </div>
      <div className="text-xl font-black text-[#3D3548] tabular-nums">{value}</div>
    </div>
  );
}

function ToggleRow({
  icon,
  title,
  subtitle,
  active,
  onClick,
  activeColor,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active: boolean;
  onClick: () => void;
  activeColor: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className="w-full flex items-center gap-2.5 bg-white border-2 rounded-xl p-2.5 transition-colors text-left min-w-0"
      style={{ borderColor: active ? activeColor : "#E5E5E5" }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: active ? activeColor : "#FFFDD0" }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-[#3D3548] text-sm truncate">{title}</p>
        <p className="text-[11px] font-bold text-[#707070] truncate">{subtitle}</p>
      </div>
      <span
        className="relative inline-block shrink-0"
        style={{
          width: 38,
          height: 22,
          borderRadius: 9999,
          background: active ? activeColor : "#E5E5E5",
          transition: "background 0.2s",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: active ? 18 : 2,
            width: 18,
            height: 18,
            background: "#FFFFFF",
            borderRadius: 9999,
            transition: "left 0.2s",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          }}
        />
      </span>
    </button>
  );
}
