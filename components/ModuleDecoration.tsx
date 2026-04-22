/**
 * Module-specific decorative SVG elements.
 * Used at the top/bottom of module pages as themed header graphics.
 */

interface Props {
  module: "english" | "urdu" | "numbers" | "colors-shapes" | "quiz" | "stories";
  className?: string;
}

export default function ModuleDecoration({ module, className = "" }: Props) {
  if (module === "english") return <EnglishDecor className={className} />;
  if (module === "urdu") return <UrduDecor className={className} />;
  if (module === "numbers") return <NumbersDecor className={className} />;
  if (module === "colors-shapes") return <ColorsShapesDecor className={className} />;
  if (module === "quiz") return <QuizDecor className={className} />;
  if (module === "stories") return <StoriesDecor className={className} />;
  return null;
}

function EnglishDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.4">
        <text x="30" y="60" fontSize="54" fontWeight="900" fill="#E96479">A</text>
        <text x="100" y="60" fontSize="40" fontWeight="900" fill="#FFD93D">B</text>
        <text x="150" y="60" fontSize="48" fontWeight="900" fill="#6BCB77">C</text>
        <text x="210" y="60" fontSize="36" fontWeight="900" fill="#4D96FF">D</text>
        <text x="260" y="60" fontSize="44" fontWeight="900" fill="#9575CD">E</text>
        <text x="320" y="60" fontSize="38" fontWeight="900" fill="#FF8F56">F</text>
      </g>
    </svg>
  );
}

function UrduDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.4">
        <text x="30" y="60" fontSize="54" fontWeight="900" fill="#E96479" style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}>ا</text>
        <text x="100" y="60" fontSize="48" fontWeight="900" fill="#FFD93D" style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}>ب</text>
        <text x="160" y="60" fontSize="42" fontWeight="900" fill="#6BCB77" style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}>پ</text>
        <text x="220" y="60" fontSize="48" fontWeight="900" fill="#4D96FF" style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}>ج</text>
        <text x="280" y="60" fontSize="44" fontWeight="900" fill="#9575CD" style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}>د</text>
      </g>
    </svg>
  );
}

function NumbersDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => (
          <text
            key={n}
            x={30 + i * 42}
            y="60"
            fontSize={40 + (i % 3) * 6}
            fontWeight="900"
            fill={["#E96479", "#FFD93D", "#6BCB77", "#4D96FF", "#9575CD", "#FF8F56"][i % 6]}
          >
            {n}
          </text>
        ))}
      </g>
    </svg>
  );
}

function ColorsShapesDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.5">
        <circle cx="40" cy="40" r="22" fill="#E96479" />
        <rect x="80" y="18" width="44" height="44" rx="4" fill="#FFD93D" />
        <polygon points="170,55 195,15 220,55" fill="#6BCB77" />
        <circle cx="260" cy="40" r="18" fill="#4D96FF" />
        <rect x="300" y="20" width="40" height="40" rx="20" fill="#9575CD" />
        <polygon points="360,55 380,15 400,55 380,70" fill="#FF8F56" />
      </g>
    </svg>
  );
}

function QuizDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <text
            key={i}
            x={30 + i * 60}
            y={40 + (i % 2) * 20}
            fontSize={28 + (i % 3) * 6}
            fill={["#FFD93D", "#E96479", "#6BCB77"][i % 3]}
          >
            ★
          </text>
        ))}
      </g>
    </svg>
  );
}

function StoriesDecor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 80" className={`w-full h-16 ${className}`} aria-hidden="true">
      <g opacity="0.5">
        {/* Books on a shelf */}
        <rect x="20" y="20" width="16" height="45" fill="#E96479" rx="2" />
        <rect x="38" y="15" width="20" height="50" fill="#FFD93D" rx="2" />
        <rect x="60" y="25" width="14" height="40" fill="#6BCB77" rx="2" />
        <rect x="76" y="18" width="18" height="47" fill="#4D96FF" rx="2" />
        <rect x="96" y="22" width="16" height="43" fill="#9575CD" rx="2" />
        <rect x="114" y="16" width="20" height="49" fill="#FF8F56" rx="2" />
        {/* Wand */}
        <line x1="200" y1="60" x2="260" y2="20" stroke="#4D455D" strokeWidth="3" strokeLinecap="round" />
        <text x="260" y="22" fontSize="24" fill="#FFD93D">✦</text>
        {/* More books */}
        <rect x="300" y="20" width="16" height="45" fill="#E96479" rx="2" />
        <rect x="318" y="25" width="14" height="40" fill="#FFD93D" rx="2" />
        <rect x="334" y="18" width="18" height="47" fill="#6BCB77" rx="2" />
      </g>
    </svg>
  );
}
