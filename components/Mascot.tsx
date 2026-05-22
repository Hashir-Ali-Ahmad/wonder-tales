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

/**
 * v6.7 — outfit IDs match `lib/shop/catalog.ts`. The owl renders an
 * additional SVG group on top of its base sprite when one of these is
 * set. Empty string / undefined = no outfit. Unknown IDs are ignored
 * (forward-compat: shipping a new outfit shouldn't crash older clients).
 */
export type OwlOutfit =
  | ""
  | "owl_prayer_cap"
  | "owl_flag_scarf"
  | "owl_grad_cap"
  | "owl_iqbal_glasses"
  | "owl_eid_lights";

interface Props {
  size?: number;
  className?: string;
  mood?: OwlMood;
  outfit?: OwlOutfit;
}

export function WonderOwl({
  size = 120,
  className = "",
  mood = "default",
  outfit = "",
}: Props) {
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
      <ellipse cx="60" cy="72" rx="32" ry="34" fill="#FFFDD0" />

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

      {/* v6.7 outfit overlay — single SVG group, rendered last so it
          stacks above the eyes/beak. Tilted slightly with the owl bob
          via inheriting transforms from the parent <svg>'s class. */}
      {outfit === "owl_prayer_cap" && (
        <g aria-hidden>
          <ellipse cx="60" cy="32" rx="22" ry="9" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M 38 32 Q 60 14 82 32 Z" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
          <ellipse cx="60" cy="22" rx="6" ry="3" fill="#16A34A" opacity="0.85" />
        </g>
      )}

      {outfit === "owl_flag_scarf" && (
        <g aria-hidden>
          <path d="M 22 88 Q 60 100 98 88 L 98 96 Q 60 108 22 96 Z" fill="#01411C" stroke="#0a3" strokeWidth="0.8" />
          <rect x="22" y="90" width="14" height="14" fill="#FFFFFF" />
          <text x="29" y="101" fontSize="9" textAnchor="middle" fill="#01411C">☪</text>
          <path d="M 32 104 Q 28 112 26 118" stroke="#01411C" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 30 108 Q 26 114 24 120" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {outfit === "owl_grad_cap" && (
        <g aria-hidden>
          <ellipse cx="60" cy="30" rx="14" ry="4" fill="#111827" />
          <polygon points="38,28 82,28 82,32 38,32" fill="#1F2937" />
          <polygon points="36,28 60,16 84,28 60,24" fill="#111827" />
          <circle cx="60" cy="22" r="2.4" fill="#FFD93D" />
          <path d="M 60 22 Q 72 24 80 36" stroke="#FFD93D" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 80 36 L 78 42 L 82 42 Z" fill="#FFD93D" />
        </g>
      )}

      {outfit === "owl_iqbal_glasses" && (
        <g aria-hidden>
          <circle cx="46" cy="62" r="9" fill="rgba(220,220,255,0.25)" stroke="#1F2937" strokeWidth="2" />
          <circle cx="74" cy="62" r="9" fill="rgba(220,220,255,0.25)" stroke="#1F2937" strokeWidth="2" />
          <line x1="55" y1="62" x2="65" y2="62" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <line x1="37" y1="60" x2="32" y2="58" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <line x1="83" y1="60" x2="88" y2="58" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {outfit === "owl_eid_lights" && (
        <g aria-hidden className="owl-eid-lights">
          <circle cx="22" cy="22" r="3" fill="#FFD93D" />
          <circle cx="40" cy="10" r="3" fill="#F87171" />
          <circle cx="60" cy="6" r="3" fill="#34D399" />
          <circle cx="80" cy="10" r="3" fill="#60A5FA" />
          <circle cx="98" cy="22" r="3" fill="#FFD93D" />
          <path d="M 22 22 Q 40 14 60 6 Q 80 14 98 22" stroke="#FCD34D" strokeWidth="1" fill="none" strokeDasharray="2 3" opacity="0.6" />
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
        .owl-eid-lights circle { animation: eid-twinkle 2s ease-in-out infinite; }
        .owl-eid-lights circle:nth-child(2) { animation-delay: 0.3s; }
        .owl-eid-lights circle:nth-child(3) { animation-delay: 0.6s; }
        .owl-eid-lights circle:nth-child(4) { animation-delay: 0.9s; }
        .owl-eid-lights circle:nth-child(5) { animation-delay: 1.2s; }
        @keyframes eid-twinkle {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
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
