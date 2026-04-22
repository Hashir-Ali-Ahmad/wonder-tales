/**
 * Story card background art — themed SVG pattern.
 * Renders instantly (no network, no external images).
 * Used on list pages where cards must appear immediately.
 *
 * The actual AI-generated cover image is reserved for the story reader page
 * where the user has time to wait for it to load.
 */

interface Props {
  theme?: string;
}

export default function StoryCardArt({ theme }: Props) {
  const key = (theme || "").toLowerCase();

  if (key.includes("space")) return <SpacePattern />;
  if (key.includes("jungle") || key.includes("forest")) return <JunglePattern />;
  if (key.includes("undersea") || key.includes("ocean")) return <UnderseaPattern />;
  if (key.includes("candy")) return <CandyPattern />;
  return <DefaultPattern />;
}

function SpacePattern() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="space-bg" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#4D455D" />
          <stop offset="100%" stopColor="#1a0d35" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#space-bg)" />
      <circle cx="320" cy="130" r="55" fill="#E96479" opacity="0.8" />
      <circle cx="310" cy="120" r="12" fill="#FFD93D" opacity="0.6" />
      <circle cx="80" cy="80" r="22" fill="#9575CD" opacity="0.7" />
      {Array.from({ length: 25 }).map((_, i) => (
        <circle
          key={i}
          cx={(i * 37) % 400}
          cy={(i * 53) % 500}
          r={0.8 + (i % 3) * 0.6}
          fill="#FFFFFF"
          opacity={0.4 + (i % 4) * 0.15}
        />
      ))}
      <text x="60" y="260" fontSize="20" fill="#FFD93D" opacity="0.7">✦</text>
      <text x="330" y="380" fontSize="14" fill="#FFD93D" opacity="0.7">✦</text>
      <text x="220" y="450" fontSize="16" fill="#FFD93D" opacity="0.7">✦</text>
    </svg>
  );
}

function JunglePattern() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="jungle-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8E6CF" />
          <stop offset="60%" stopColor="#6BCB77" />
          <stop offset="100%" stopColor="#2d5a3a" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#jungle-bg)" />
      <circle cx="330" cy="80" r="32" fill="#FFD93D" opacity="0.8" />
      <g opacity="0.6">
        <ellipse cx="80" cy="240" rx="50" ry="80" fill="#2d5a3a" />
        <rect x="70" y="280" width="20" height="60" fill="#4a3b2a" />
        <ellipse cx="200" cy="200" rx="60" ry="100" fill="#2d5a3a" />
        <rect x="190" y="250" width="20" height="80" fill="#4a3b2a" />
        <ellipse cx="340" cy="260" rx="55" ry="85" fill="#2d5a3a" />
        <rect x="330" y="300" width="20" height="70" fill="#4a3b2a" />
      </g>
      <path d="M0,400 Q200,380 400,400 L400,500 L0,500 Z" fill="#2d5a3a" opacity="0.7" />
      <text x="50" y="130" fontSize="24" opacity="0.7">🍃</text>
      <text x="290" y="170" fontSize="20" opacity="0.6">🍃</text>
      <text x="150" y="340" fontSize="18" opacity="0.6">🌿</text>
    </svg>
  );
}

function UnderseaPattern() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="sea-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4DB6AC" />
          <stop offset="50%" stopColor="#4D96FF" />
          <stop offset="100%" stopColor="#2D4356" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#sea-bg)" />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle
          key={i}
          cx={(i * 43) % 400}
          cy={(i * 67) % 500}
          r={3 + (i % 4) * 2}
          fill="#FFFFFF"
          opacity={0.3 + (i % 4) * 0.15}
        />
      ))}
      <g opacity="0.5">
        <path d="M 50 500 Q 40 440 50 380 Q 60 340 50 300" stroke="#6BCB77" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M 350 500 Q 340 430 355 370 Q 345 320 355 280" stroke="#6BCB77" strokeWidth="10" fill="none" strokeLinecap="round" />
      </g>
      <text x="120" y="180" fontSize="32" opacity="0.8">🐠</text>
      <text x="260" y="280" fontSize="28" opacity="0.8">🐟</text>
      <text x="180" y="380" fontSize="22" opacity="0.6">🐚</text>
      <path d="M0,460 Q100,440 200,460 Q300,480 400,450 L400,500 L0,500 Z" fill="#2D4356" opacity="0.6" />
    </svg>
  );
}

function CandyPattern() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="candy-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FD72AF" />
          <stop offset="50%" stopColor="#FFD93D" />
          <stop offset="100%" stopColor="#FF8F56" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#candy-bg)" />
      <text x="60" y="120" fontSize="40" opacity="0.7">🍭</text>
      <text x="280" y="100" fontSize="32" opacity="0.7">🍬</text>
      <text x="320" y="220" fontSize="38" opacity="0.7">🧁</text>
      <text x="80" y="300" fontSize="34" opacity="0.7">🍩</text>
      <text x="220" y="360" fontSize="40" opacity="0.7">🍫</text>
      <text x="150" y="180" fontSize="28" opacity="0.6">🍭</text>
      <text x="340" y="380" fontSize="30" opacity="0.6">🍬</text>
      {Array.from({ length: 15 }).map((_, i) => (
        <rect
          key={i}
          x={(i * 47) % 380}
          y={(i * 71) % 480}
          width={6}
          height={2}
          fill={["#E96479", "#FFFFFF", "#6BCB77", "#4D96FF"][i % 4]}
          opacity={0.7}
          transform={`rotate(${i * 37} ${(i * 47) % 380} ${(i * 71) % 480})`}
        />
      ))}
    </svg>
  );
}

function DefaultPattern() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="default-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E96479" />
          <stop offset="100%" stopColor="#4D455D" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#default-bg)" />
      {Array.from({ length: 20 }).map((_, i) => (
        <text
          key={i}
          x={(i * 41) % 400}
          y={(i * 57) % 500}
          fontSize={12 + (i % 4) * 6}
          fill="#FFD93D"
          opacity={0.4 + (i % 3) * 0.2}
        >
          ✦
        </text>
      ))}
    </svg>
  );
}
