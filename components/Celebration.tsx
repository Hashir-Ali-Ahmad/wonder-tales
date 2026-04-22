"use client";

import { useEffect, useState } from "react";

/**
 * Confetti burst for major wins (quiz 100%, badge earned, level up).
 * Pure CSS particles. Auto-cleans up after animation.
 */
export function ConfettiBurst({ trigger, duration = 2500 }: { trigger: boolean; duration?: number }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger) {
      setActive(true);
      const t = setTimeout(() => setActive(false), duration);
      return () => clearTimeout(t);
    }
  }, [trigger, duration]);

  if (!active) return null;

  const colors = ["#E96479", "#FFD93D", "#6BCB77", "#4D96FF", "#9575CD", "#FF8F56"];
  const pieces = Array.from({ length: 50 });

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden" aria-hidden="true">
      {pieces.map((_, i) => {
        const angle = (i / pieces.length) * 360;
        const distance = 200 + (i % 5) * 80;
        const color = colors[i % colors.length];
        const size = 6 + (i % 4) * 3;
        const rotation = (i * 37) % 720;
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: "50%",
              top: "40%",
              width: `${size}px`,
              height: `${size * 1.5}px`,
              backgroundColor: color,
              animationDelay: `${(i % 10) * 0.04}s`,
              ["--angle" as string]: `${angle}deg`,
              ["--distance" as string]: `${distance}px`,
              ["--rotation" as string]: `${rotation}deg`,
            }}
          />
        );
      })}
      <style>{`
        .confetti-piece {
          position: absolute;
          transform: translate(-50%, -50%);
          animation: confetti-fly 2.5s cubic-bezier(0.15, 0.85, 0.35, 1) forwards;
          border-radius: 2px;
          will-change: transform, opacity;
        }
        @keyframes confetti-fly {
          0% {
            transform: translate(-50%, -50%) rotate(0);
            opacity: 1;
          }
          70% {
            opacity: 1;
          }
          100% {
            transform:
              translate(-50%, -50%)
              translate(calc(cos(var(--angle)) * var(--distance)), calc(sin(var(--angle)) * var(--distance) + 300px))
              rotate(var(--rotation));
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Coin rain for XP earning moments — gentler than confetti.
 */
export function CoinRain({ trigger, duration = 2000 }: { trigger: boolean; duration?: number }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger) {
      setActive(true);
      const t = setTimeout(() => setActive(false), duration);
      return () => clearTimeout(t);
    }
  }, [trigger, duration]);

  if (!active) return null;

  const coins = Array.from({ length: 20 });

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden" aria-hidden="true">
      {coins.map((_, i) => (
        <span
          key={i}
          className="coin-drop"
          style={{
            left: `${10 + (i * 43) % 80}%`,
            animationDelay: `${(i * 0.08) % 1}s`,
            fontSize: `${20 + (i % 3) * 6}px`,
          }}
        >
          ⭐
        </span>
      ))}
      <style>{`
        .coin-drop {
          position: absolute;
          top: -40px;
          animation: coin-fall 2s cubic-bezier(0.4, 0, 0.6, 1) forwards;
          will-change: transform, opacity;
        }
        @keyframes coin-fall {
          0% { transform: translateY(0) rotate(0); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

/**
 * Ribbon unfurl banner for quiz completion / module mastery.
 */
export function RibbonUnfurl({
  trigger,
  text = "PERFECT!",
  duration = 2500,
}: {
  trigger: boolean;
  text?: string;
  duration?: number;
}) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger) {
      setActive(true);
      const t = setTimeout(() => setActive(false), duration);
      return () => clearTimeout(t);
    }
  }, [trigger, duration]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center" aria-hidden="true">
      <div className="ribbon-unfurl">
        <div className="ribbon-banner">
          <span className="text-3xl font-black text-white drop-shadow-md tracking-widest">
            {text}
          </span>
        </div>
      </div>
      <style>{`
        .ribbon-unfurl {
          animation: ribbon-pop 2.5s ease-out forwards;
        }
        .ribbon-banner {
          position: relative;
          background: linear-gradient(135deg, #E96479, #FFD93D, #E96479);
          padding: 20px 60px;
          clip-path: polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%, 5% 50%);
          box-shadow: 0 10px 40px rgba(233, 100, 121, 0.5);
        }
        @keyframes ribbon-pop {
          0% { transform: scale(0) rotate(-20deg); opacity: 0; }
          20% { transform: scale(1.1) rotate(0); opacity: 1; }
          30% { transform: scale(1) rotate(0); }
          80% { transform: scale(1) rotate(0); opacity: 1; }
          100% { transform: scale(0.9) translateY(-30px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
