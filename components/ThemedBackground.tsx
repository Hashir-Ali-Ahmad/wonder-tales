/**
 * Themed page backgrounds for story reader — changes based on story theme.
 * Pure SVG + CSS, zero dependencies.
 */

export type StoryTheme = "Space" | "Jungle" | "Undersea" | "Candy Land" | "Magic Forest" | string;

interface Props {
  theme?: StoryTheme;
  className?: string;
}

export default function ThemedBackground({ theme, className = "" }: Props) {
  // Normalize theme.
  const key = (theme || "").toLowerCase();

  if (key.includes("space")) return <SpaceBackground className={className} />;
  if (key.includes("jungle") || key.includes("forest")) return <JungleBackground className={className} />;
  if (key.includes("undersea") || key.includes("ocean")) return <UnderseaBackground className={className} />;
  if (key.includes("candy")) return <CandyBackground className={className} />;

  return null;
}

function SpaceBackground({ className }: { className?: string }) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden z-0 ${className}`}
      style={{
        background:
          "radial-gradient(ellipse at top, #2D1B4E 0%, #1a0d35 40%, transparent 70%)",
      }}
      aria-hidden="true"
    >
      {/* Twinkling stars */}
      {Array.from({ length: 30 }).map((_, i) => (
        <span
          key={i}
          className="space-star"
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 100}%`,
            animationDelay: `${(i * 0.3) % 4}s`,
            fontSize: `${8 + (i % 4) * 3}px`,
          }}
        >
          ✦
        </span>
      ))}
      {/* Planet */}
      <div
        className="absolute rounded-full"
        style={{
          width: "120px",
          height: "120px",
          top: "10%",
          right: "8%",
          background: "radial-gradient(circle at 30% 30%, #FFD93D 0%, #E96479 70%, #4D455D 100%)",
          boxShadow: "0 0 60px rgba(233, 100, 121, 0.4)",
          opacity: 0.6,
        }}
      />
      {/* Rocket trail */}
      <span className="space-rocket">🚀</span>
      <style>{`
        .space-star {
          position: absolute;
          color: #FFFFFF;
          animation: twinkle 3s ease-in-out infinite;
        }
        .space-rocket {
          position: absolute;
          bottom: 15%;
          left: -40px;
          font-size: 36px;
          animation: rocket-fly 20s linear infinite;
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes rocket-fly {
          0% { transform: translateX(-40px) rotate(20deg); }
          100% { transform: translateX(calc(100vw + 40px)) rotate(20deg); }
        }
      `}</style>
    </div>
  );
}

function JungleBackground({ className }: { className?: string }) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden z-0 ${className}`}
      style={{
        background:
          "linear-gradient(to bottom, #A8E6CF 0%, #6BCB77 60%, #4a9a5e 100%)",
      }}
      aria-hidden="true"
    >
      {/* Tree silhouettes at bottom */}
      <svg className="absolute bottom-0 left-0 w-full" height="200" viewBox="0 0 1200 200" preserveAspectRatio="none">
        <path
          d="M0,200 L0,140 Q50,120 80,140 L120,100 Q150,80 180,100 L220,130 Q260,110 300,130 L340,90 Q380,70 420,90 L460,130 Q500,110 540,130 L580,100 Q620,80 660,100 L700,140 Q740,120 780,140 L820,100 Q860,80 900,100 L940,130 Q980,110 1020,130 L1060,90 Q1100,70 1140,90 L1200,140 L1200,200 Z"
          fill="#2d5a3a"
          opacity="0.7"
        />
      </svg>
      {/* Floating leaves */}
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          className="jungle-leaf"
          style={{
            left: `${(i * 43) % 100}%`,
            animationDelay: `-${i * 1.3}s`,
            fontSize: `${18 + (i % 3) * 6}px`,
          }}
        >
          🍃
        </span>
      ))}
      <style>{`
        .jungle-leaf {
          position: absolute;
          top: -30px;
          animation: leaf-fall 15s linear infinite;
        }
        @keyframes leaf-fall {
          0% { transform: translateY(0) translateX(0) rotate(0); opacity: 0; }
          10% { opacity: 0.7; }
          100% { transform: translateY(110vh) translateX(50px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function UnderseaBackground({ className }: { className?: string }) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden z-0 ${className}`}
      style={{
        background:
          "linear-gradient(to bottom, #4DB6AC 0%, #4D96FF 60%, #2D4356 100%)",
      }}
      aria-hidden="true"
    >
      {/* Rising bubbles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="undersea-bubble"
          style={{
            left: `${(i * 31) % 100}%`,
            animationDelay: `-${i * 0.8}s`,
            width: `${12 + (i % 4) * 6}px`,
            height: `${12 + (i % 4) * 6}px`,
          }}
        />
      ))}
      {/* Swimming fish */}
      <span className="undersea-fish" style={{ top: "30%" }}>🐟</span>
      <span className="undersea-fish" style={{ top: "60%", animationDelay: "-10s" }}>🐠</span>
      <style>{`
        .undersea-bubble {
          position: absolute;
          bottom: -20px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), rgba(255,255,255,0.1));
          animation: bubble-up 10s linear infinite;
        }
        .undersea-fish {
          position: absolute;
          left: -60px;
          font-size: 32px;
          animation: fish-swim 18s linear infinite;
        }
        @keyframes bubble-up {
          0% { transform: translateY(0); opacity: 0; }
          20% { opacity: 0.8; }
          100% { transform: translateY(-110vh); opacity: 0; }
        }
        @keyframes fish-swim {
          0% { transform: translateX(-60px); }
          100% { transform: translateX(calc(100vw + 60px)); }
        }
      `}</style>
    </div>
  );
}

function CandyBackground({ className }: { className?: string }) {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden z-0 ${className}`}
      style={{
        background:
          "linear-gradient(135deg, #FD72AF 0%, #FFD93D 50%, #FF8F56 100%)",
      }}
      aria-hidden="true"
    >
      {/* Candy rain */}
      {Array.from({ length: 18 }).map((_, i) => {
        const candies = ["🍭", "🍬", "🍩", "🧁", "🍫"];
        return (
          <span
            key={i}
            className="candy-piece"
            style={{
              left: `${(i * 47) % 100}%`,
              animationDelay: `-${i * 1.1}s`,
              fontSize: `${20 + (i % 3) * 8}px`,
            }}
          >
            {candies[i % candies.length]}
          </span>
        );
      })}
      <style>{`
        .candy-piece {
          position: absolute;
          top: -40px;
          animation: candy-fall 12s linear infinite;
        }
        @keyframes candy-fall {
          0% { transform: translateY(0) rotate(0); opacity: 0; }
          10% { opacity: 0.6; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
