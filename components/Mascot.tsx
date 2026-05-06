"use client";

/**
 * Wonder the Owl — WonderTales' brand mascot with expression variants.
 * Pure SVG, zero dependencies.
 */

export type OwlMood =
  | "default"   // gentle bob, neutral face
  | "waving"    // waving wing with big smile
  | "sleeping"  // closed eyes, Z's floating
  | "celebrating" // hearts/stars around, big grin
  | "thinking"  // one eyebrow raised, finger to beak
  | "proud"     // chest puffed, stars around
  | "reading";  // holding a tiny book

interface Props {
  size?: number;
  className?: string;
  mood?: OwlMood;
}

export function WonderOwl({ size = 120, className = "", mood = "default" }: Props) {
  const isSleeping = mood === "sleeping";
  const isWaving = mood === "waving";
  const isCelebrating = mood === "celebrating";
  const isThinking = mood === "thinking";
  const isProud = mood === "proud";
  const isReading = mood === "reading";

  return (
    <svg
      width={size}
      height={size}
      viewBox="-10 -10 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} owl-${mood}`}
      aria-label={`Wonder the Owl — ${mood}`}
    >
      {/* Body */}
      <ellipse cx="60" cy="72" rx="40" ry="42" fill="#E96479" />
      <ellipse cx="60" cy="72" rx="32" ry="34" fill="#FDF9F0" />

      {/* Left Wing */}
      <ellipse
        cx="22"
        cy="75"
        rx="10"
        ry="20"
        fill="#E96479"
        transform={isWaving ? "rotate(-60 22 75)" : "rotate(-20 22 75)"}
        className={isWaving ? "owl-wave-wing" : ""}
        style={{ transformOrigin: "22px 75px", transition: "transform 0.3s" }}
      />

      {/* Right Wing */}
      <ellipse
        cx="98"
        cy="75"
        rx="10"
        ry="20"
        fill="#E96479"
        transform={isProud || isCelebrating ? "rotate(50 98 75)" : "rotate(20 98 75)"}
        className={isProud ? "owl-proud-wing" : ""}
        style={{ transformOrigin: "98px 75px", transition: "transform 0.3s" }}
      />

      {/* Ear tufts */}
      <path d="M 35 32 L 28 18 L 42 28 Z" fill="#E96479" />
      <path d="M 85 32 L 92 18 L 78 28 Z" fill="#E96479" />

      {/* Eyes */}
      {isSleeping ? (
        <>
          {/* Closed curved eyelids */}
          <path d="M 33 55 Q 46 50 59 55" stroke="#4D455D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 61 55 Q 74 50 87 55" stroke="#4D455D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : isCelebrating ? (
        <>
          {/* Happy squints */}
          <path d="M 36 55 Q 46 48 56 55" stroke="#4D455D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 64 55 Q 74 48 84 55" stroke="#4D455D" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Eye whites */}
          <circle cx="46" cy="55" r="15" fill="#FFFFFF" stroke="#4D455D" strokeWidth="2" />
          <circle cx="74" cy="55" r="15" fill="#FFFFFF" stroke="#4D455D" strokeWidth="2" />
          {/* Pupils — positioned based on mood */}
          <circle
            cx={isThinking ? 50 : 48}
            cy={isThinking ? 52 : 57}
            r="6"
            fill="#4D455D"
          />
          <circle
            cx={isThinking ? 78 : 76}
            cy={isThinking ? 52 : 57}
            r="6"
            fill="#4D455D"
          />
          {/* Eye shine */}
          <circle cx="50" cy="54" r="2" fill="#FFFFFF" />
          <circle cx="78" cy="54" r="2" fill="#FFFFFF" />
          {/* Raised eyebrow for thinking */}
          {isThinking && (
            <path d="M 63 42 Q 74 38 85 42" stroke="#4D455D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </>
      )}

      {/* Beak */}
      <path
        d="M 60 65 L 55 74 L 65 74 Z"
        fill="#FFD93D"
        stroke="#E96479"
        strokeWidth="1.5"
      />

      {/* Mouth — smile variants */}
      {isCelebrating && (
        <path d="M 52 79 Q 60 88 68 79" stroke="#E96479" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}

      {/* Belly pattern */}
      {!isReading && (
        <>
          <circle cx="55" cy="85" r="2.5" fill="#FFD93D" opacity="0.6" />
          <circle cx="65" cy="90" r="2.5" fill="#FFD93D" opacity="0.6" />
          <circle cx="60" cy="95" r="2" fill="#FFD93D" opacity="0.6" />
        </>
      )}

      {/* Book (for reading mood) */}
      {isReading && (
        <>
          <rect x="48" y="82" width="24" height="16" rx="1" fill="#4D455D" />
          <rect x="48" y="82" width="12" height="16" fill="#FFD93D" />
          <line x1="60" y1="82" x2="60" y2="98" stroke="#4D455D" strokeWidth="0.5" />
          <line x1="52" y1="87" x2="57" y2="87" stroke="#4D455D" strokeWidth="0.5" />
          <line x1="52" y1="90" x2="57" y2="90" stroke="#4D455D" strokeWidth="0.5" />
          <line x1="52" y1="93" x2="56" y2="93" stroke="#4D455D" strokeWidth="0.5" />
        </>
      )}

      {/* Feet */}
      <ellipse cx="50" cy="113" rx="5" ry="3" fill="#FFD93D" />
      <ellipse cx="70" cy="113" rx="5" ry="3" fill="#FFD93D" />

      {/* Sparkle decorations (base) */}
      <text x="15" y="25" fontSize="14" fill="#FFD93D">✦</text>
      <text x="98" y="105" fontSize="10" fill="#FFD93D">✦</text>

      {/* Sleeping Z's */}
      {isSleeping && (
        <g className="owl-sleep-z">
          <text x="92" y="30" fontSize="18" fill="#4D455D" fontWeight="bold" opacity="0.6">z</text>
          <text x="100" y="20" fontSize="14" fill="#4D455D" fontWeight="bold" opacity="0.4">z</text>
          <text x="105" y="12" fontSize="10" fill="#4D455D" fontWeight="bold" opacity="0.3">z</text>
        </g>
      )}

      {/* Celebration particles */}
      {isCelebrating && (
        <g className="owl-celebrate">
          <text x="8" y="20" fontSize="16" fill="#FFD93D">★</text>
          <text x="100" y="15" fontSize="14" fill="#E96479">♥</text>
          <text x="105" y="50" fontSize="12" fill="#FFD93D">✦</text>
          <text x="5" y="50" fontSize="10" fill="#E96479">♥</text>
        </g>
      )}

      {/* Proud stars */}
      {isProud && (
        <g className="owl-proud-stars">
          <text x="10" y="15" fontSize="14" fill="#FFD93D">★</text>
          <text x="95" y="20" fontSize="14" fill="#FFD93D">★</text>
          <text x="100" y="50" fontSize="10" fill="#FFD93D">✦</text>
        </g>
      )}

      <style>{`
        .owl-default { animation: owl-bob 3s ease-in-out infinite; }
        .owl-waving { animation: owl-bob 2s ease-in-out infinite; transform-origin: center; }
        .owl-sleeping { animation: owl-breathe 4s ease-in-out infinite; }
        .owl-celebrating { animation: owl-jump 0.8s ease-in-out infinite; }
        .owl-thinking { animation: owl-subtle-tilt 4s ease-in-out infinite; }
        .owl-proud { animation: owl-puff 2.5s ease-in-out infinite; }
        .owl-reading { animation: owl-read-bob 5s ease-in-out infinite; }

        .owl-wave-wing { animation: wave-wiggle 0.6s ease-in-out infinite; }
        .owl-proud-wing { animation: proud-pulse 2.5s ease-in-out infinite; }
        .owl-sleep-z { animation: z-float 2s ease-in-out infinite; transform-origin: 100px 20px; }
        .owl-celebrate { animation: celebrate-twinkle 1.2s ease-in-out infinite; }
        .owl-proud-stars { animation: celebrate-twinkle 2s ease-in-out infinite; }

        @keyframes owl-bob {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-6px) rotate(1deg); }
        }
        @keyframes owl-breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        @keyframes owl-jump {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-12px) rotate(3deg); }
        }
        @keyframes owl-subtle-tilt {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        @keyframes owl-puff {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.04) translateY(-3px); }
        }
        @keyframes owl-read-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes wave-wiggle {
          0%, 100% { transform: rotate(-60deg); }
          50% { transform: rotate(-40deg); }
        }
        @keyframes proud-pulse {
          0%, 100% { transform: rotate(50deg) scale(1); }
          50% { transform: rotate(55deg) scale(1.05); }
        }
        @keyframes z-float {
          0%, 100% { opacity: 0.3; transform: translateY(0); }
          50% { opacity: 0.8; transform: translateY(-4px); }
        }
        @keyframes celebrate-twinkle {
          0%, 100% { opacity: 0.5; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </svg>
  );
}

/**
 * Floating mascot positioned in a page corner.
 */
export default function FloatingMascot({
  position = "bottom-right",
  size = 100,
  message,
  mood = "default",
}: {
  position?: "bottom-right" | "bottom-left" | "top-right";
  size?: number;
  message?: string;
  mood?: OwlMood;
}) {
  const positionClass = {
    "bottom-right": "bottom-6 right-6",
    "bottom-left": "bottom-6 left-6",
    "top-right": "top-24 right-6",
  }[position];

  return (
    <div className={`fixed ${positionClass} z-40 flex items-end gap-2 pointer-events-none`}>
      {message && (
        <div className="bg-white rounded-2xl rounded-br-sm px-4 py-2 shadow-xl border-2 border-[#FFD93D] max-w-[200px] mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <p className="text-sm font-bold text-[#4D455D]">{message}</p>
        </div>
      )}
      <WonderOwl size={size} mood={mood} />
    </div>
  );
}
