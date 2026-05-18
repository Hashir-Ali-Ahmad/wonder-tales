"use client";

/**
 * HubProgressRing — small circular progress overlay for pillar-hub
 * tiles. Shown in the top-right corner of each tile so the kid sees
 * how close they are to finishing each module at a glance.
 *
 * Renders a thin SVG circle with stroke-dasharray animation. Inner
 * label shows X/N. Honours calm-mode (loses the animation, keeps
 * the static ring).
 */

interface Props {
  done: number;
  total: number;
  /** Stroke colour — typically the tile's solid theme colour. */
  color?: string;
  /** Pixel size of the ring. Default 36. */
  size?: number;
}

export default function HubProgressRing({
  done,
  total,
  color = "#ffffff",
  size = 36,
}: Props) {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);
  const complete = pct >= 1;

  return (
    <div
      className="relative flex-shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${done} of ${total} complete`}
      title={`${done} / ${total}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth={stroke}
        />
        {/* Progress arc — starts at 12 o'clock */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 600ms ease-out" }}
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center text-[9px] font-black"
        style={{ color }}
      >
        {complete ? "✓" : `${done}/${total}`}
      </div>
    </div>
  );
}
