/**
 * Sparkline — zero-dependency inline SVG line chart for KPI cards.
 *
 * Deliberately NOT using Recharts. The parent dashboard KPI row lives
 * above the fold and Recharts is a ~90 KB parsed bundle; pulling it in
 * for a purely decorative 7-point line would regress every parent
 * Lighthouse metric we just fought back. This component renders a
 * single SVG element with a polyline and a filled area — server-safe,
 * no client JS shipped.
 *
 * Design:
 *  - normalises the value series into a viewBox with 2px top/bottom
 *    padding so the line never clips against the container's border
 *  - draws a soft area fill below the line at 15% opacity so the card
 *    reads at a glance even when the specific values are illegible
 *  - honours prefers-reduced-motion via a static render (no animation)
 *  - accepts an aria label so screen readers announce the metric it
 *    belongs to
 */
type Props = {
  values: number[];
  color: string;
  className?: string;
  /** aria-label describing what this trend is (e.g. "Stories — last 7 days") */
  label: string;
};

export default function Sparkline({ values, color, className, label }: Props) {
  if (values.length < 2) {
    // A single point can't form a line — render a flat mid-height stub
    // so the layout stays consistent instead of collapsing.
    values = [0, 0];
  }
  const width = 100;
  const height = 20;
  const paddingY = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values.map((v, i) => {
    const x = i * stepX;
    // Invert Y — SVG origin is top-left, we want big values at top.
    const y = paddingY + (height - paddingY * 2) * (1 - (v - min) / span);
    return { x, y };
  });
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label={label}
    >
      <path d={areaPath} fill={color} opacity={0.18} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
