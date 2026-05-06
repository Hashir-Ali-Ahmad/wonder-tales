"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

type Theme =
  | "books"
  | "cartoons"
  | "learn"
  | "quiz"
  | "poems"
  | "games"
  | "achievements";

const THEME_GLYPHS: Record<Theme, string[]> = {
  books: ["📖", "📚", "✏️", "🔖", "📝"],
  cartoons: ["🎬", "🍿", "⭐", "🎞️", "🎭"],
  learn: ["🔤", "🔢", "🔠", "✏️", "🎨"],
  quiz: ["⭐", "💡", "❓", "🏆", "🎯"],
  poems: ["🎵", "🎶", "📜", "💝", "🌸"],
  games: ["🎮", "🕹️", "🎲", "🏆", "🎯"],
  achievements: ["🏆", "🥇", "⭐", "💎", "👑"],
};

const THEME_TINT: Record<Theme, string> = {
  books: "rgba(255, 159, 102, 0.15)",
  cartoons: "rgba(192, 132, 252, 0.15)",
  learn: "rgba(96, 165, 250, 0.15)",
  quiz: "rgba(52, 211, 153, 0.15)",
  poems: "rgba(249, 168, 212, 0.15)",
  games: "rgba(129, 140, 248, 0.18)",
  achievements: "rgba(255, 217, 61, 0.18)",
};

/**
 * Floating themed glyphs drifting behind the page content. Each glyph
 * is a span animated via GSAP — gentle vertical bob, slow drift, soft
 * rotation. Calm-mode and reduced-motion users get a static, blank bg.
 *
 * Position: fixed, behind everything (z-index: 0). Does not affect layout.
 */
export default function AnimatedSectionBg({
  theme,
  density = "medium",
}: {
  theme: Theme;
  density?: "low" | "medium" | "high";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const calm = document.body.classList.contains("calm-mode");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || reduced) return;

    const container = ref.current;
    if (!container) return;

    const glyphs = container.querySelectorAll<HTMLElement>(".wt-glyph");
    const tweens: gsap.core.Tween[] = [];

    glyphs.forEach((g, i) => {
      const t1 = gsap.to(g, {
        y: gsap.utils.random(-30, -60),
        duration: gsap.utils.random(8, 16),
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: i * 0.15,
      });
      const t2 = gsap.to(g, {
        rotation: gsap.utils.random(-12, 12),
        duration: gsap.utils.random(10, 20),
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      tweens.push(t1, t2);
    });

    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, [theme]);

  const count = density === "low" ? 6 : density === "high" ? 18 : 12;
  const glyphs = THEME_GLYPHS[theme];
  const tint = THEME_TINT[theme];

  // Deterministic positions — derived from the index so SSR + client match.
  const positions = Array.from({ length: count }, (_, i) => {
    const left = ((i * 137.5) % 100); // golden-angle distribution
    const top = ((i * 211.7) % 90) + 5;
    const size = 18 + ((i * 7) % 22); // 18-40px
    return { left, top, size, glyph: glyphs[i % glyphs.length] };
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-calm-hide
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Brand-tinted gradient wash so the bg has a section-specific mood */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(70% 60% at 50% 0%, ${tint} 0%, transparent 70%), radial-gradient(60% 50% at 100% 100%, ${tint} 0%, transparent 70%)`,
        }}
      />

      {positions.map((p, i) => (
        <span
          key={i}
          className="wt-glyph absolute select-none"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            fontSize: `${p.size}px`,
            opacity: 0.18,
            filter: "saturate(0.8)",
          }}
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}
