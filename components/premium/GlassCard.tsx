"use client";

import Link from "next/link";
import type { ReactNode, MouseEvent } from "react";
import { useRef } from "react";

interface Props {
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  className?: string;
  /** Extra inline style merged onto the card. */
  style?: React.CSSProperties;
  /** Soft brand tint for the inner glow / hover ring. */
  tint?: string;
  /** Disable the lift-on-hover micro-interaction. */
  noLift?: boolean;
  children: ReactNode;
}

/**
 * Glassmorphic surface used by every kid hub page. Translucent fill,
 * backdrop-blur, white hairline border + lit-edge highlight, layered
 * shadows, and a subtle 3D tilt-on-hover that follows the cursor.
 *
 * If `href` is given, renders as <Link>. Otherwise <div>.
 * Calm-mode strips the tilt + ring via the parent's body.calm-mode rules.
 */
export default function GlassCard({
  href,
  onClick,
  className = "",
  style,
  tint = "rgba(217, 83, 108, 0.18)",
  noLift = false,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  function handleMove(e: MouseEvent<HTMLElement>) {
    if (noLift) return;
    if (typeof document !== "undefined" && document.body.classList.contains("calm-mode")) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * -6; // up to 6deg tilt
    const ry = (px - 0.5) * 8;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    el.style.setProperty("--shine-x", `${px * 100}%`);
    el.style.setProperty("--shine-y", `${py * 100}%`);
  }

  function handleLeave() {
    if (noLift) return;
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.setProperty("--shine-x", "50%");
    el.style.setProperty("--shine-y", "50%");
  }

  const baseStyle: React.CSSProperties = {
    background:
      "linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.52) 100%)",
    backdropFilter: "blur(18px) saturate(180%)",
    WebkitBackdropFilter: "blur(18px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.6)",
    boxShadow:
      "0 18px 36px -14px rgba(45, 67, 86, 0.25), 0 4px 14px -4px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
    borderRadius: "24px",
    transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease",
    transformStyle: "preserve-3d",
    position: "relative",
    overflow: "hidden",
    ...style,
  };

  const inner = (
    <>
      {/* Brand-tinted shine that follows the cursor — calm-hidden via CSS */}
      <span
        aria-hidden="true"
        data-calm-hide
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(280px circle at var(--shine-x, 50%) var(--shine-y, 50%), ${tint}, transparent 60%)`,
          opacity: 0.85,
          mixBlendMode: "soft-light",
        }}
      />
      {children}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        ref={ref as React.Ref<HTMLAnchorElement>}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`block group ${className}`}
        style={baseStyle}
      >
        {inner}
      </Link>
    );
  }

  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={`group ${className}`}
      style={baseStyle}
    >
      {inner}
    </div>
  );
}
