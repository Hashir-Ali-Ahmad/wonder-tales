/**
 * Ambient animated backgrounds for WonderTales pages.
 * Pure CSS animations — no JavaScript, no dependencies.
 * Place as the first child in a page container with `relative overflow-hidden`.
 */

export type AmbientVariant =
  | "stars"      // gentle floating stars (default child pages)
  | "clouds"     // drifting clouds
  | "sparkles"   // small twinkling sparkles
  | "bubbles";   // rising bubbles (for undersea/water contexts)

interface Props {
  variant?: AmbientVariant;
  density?: "low" | "medium" | "high";
  className?: string;
}

const COUNTS = { low: 8, medium: 15, high: 25 };

export default function AmbientBackground({
  variant = "stars",
  density = "medium",
  className = "",
}: Props) {
  const count = COUNTS[density];
  const items = Array.from({ length: count });

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
      aria-hidden="true"
    >
      {items.map((_, i) => {
        const delay = (i * 0.7) % 8;
        const duration = 8 + ((i * 3) % 12);
        const left = (i * 37) % 100;
        const top = (i * 53) % 100;
        const scale = 0.4 + ((i * 11) % 80) / 100;

        const style: React.CSSProperties = {
          left: `${left}%`,
          top: `${top}%`,
          animationDelay: `-${delay}s`,
          animationDuration: `${duration}s`,
          transform: `scale(${scale})`,
          opacity: 0.15 + ((i * 7) % 40) / 100,
        };

        if (variant === "stars") {
          return (
            <span key={i} className="ambient-star" style={style}>
              ✦
            </span>
          );
        }
        if (variant === "sparkles") {
          return (
            <span key={i} className="ambient-sparkle" style={style}>
              ✨
            </span>
          );
        }
        if (variant === "clouds") {
          return (
            <span key={i} className="ambient-cloud" style={style}>
              ☁
            </span>
          );
        }
        if (variant === "bubbles") {
          return (
            <span
              key={i}
              className="ambient-bubble"
              style={{
                ...style,
                top: "auto",
                bottom: `${top}%`,
              }}
            />
          );
        }
        return null;
      })}

      <style>{`
        .ambient-star,
        .ambient-sparkle,
        .ambient-cloud {
          position: absolute;
          font-size: 24px;
          color: #FFD93D;
          animation: ambient-float-up linear infinite;
          will-change: transform, opacity;
        }
        .ambient-sparkle { color: #FFD93D; font-size: 18px; }
        .ambient-cloud { color: #FFFFFF; font-size: 48px; opacity: 0.4; animation-name: ambient-drift; }
        .ambient-bubble {
          position: absolute;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(77, 150, 255, 0.2));
          animation: ambient-rise linear infinite;
          will-change: transform, opacity;
        }

        @keyframes ambient-float-up {
          0% { transform: translateY(0) rotate(0); opacity: 0; }
          10% { opacity: var(--op, 0.4); }
          90% { opacity: var(--op, 0.4); }
          100% { transform: translateY(-60vh) rotate(360deg); opacity: 0; }
        }
        @keyframes ambient-drift {
          0% { transform: translateX(-10vw); opacity: 0; }
          10%, 90% { opacity: 0.35; }
          100% { transform: translateX(110vw); opacity: 0; }
        }
        @keyframes ambient-rise {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 0.8; }
          100% { transform: translateY(-70vh) scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
