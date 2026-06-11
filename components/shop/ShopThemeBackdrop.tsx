"use client";

/**
 * v6.7 ShopThemeBackdrop — paints the kid's equipped theme as a
 * full-bleed illustrated scene behind the dashboard cards. Pure
 * inline SVG/CSS so no image assets need to ship.
 *
 * Each theme is a scene the kid wants to "live inside" — not just a
 * tinted pattern. We layer the scene behind the cards and dial opacity
 * down on the parent so card text + avatars stay readable. The default
 * (no theme) renders nothing.
 *
 * Animations honour calm-mode via the `wt-theme-anim` class — calm
 * pages strip the keyframes so sensory-sensitive kids see the scene
 * but no motion.
 */

import { useStarBank } from "@/lib/shop/useStarBank";

interface Props {
  /** Restrict to a single theme by ID if a caller wants a preview. */
  forceTheme?: string;
  /** CSS opacity multiplier. Default 1. Dashboard uses 0.85. */
  opacity?: number;
}

export default function ShopThemeBackdrop({ forceTheme, opacity = 1 }: Props) {
  const { equippedTheme, loaded } = useStarBank();
  const theme = forceTheme ?? equippedTheme;

  if (!loaded && !forceTheme) return null;
  if (!theme) return null;

  const wrap: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    zIndex: 1,
    opacity,
    overflow: "hidden",
  };

  if (theme === "theme_truck_art") return <TruckArt style={wrap} />;
  if (theme === "theme_jungle") return <Jungle style={wrap} />;
  if (theme === "theme_space") return <Space style={wrap} />;
  if (theme === "theme_mosque_lights") return <MosqueLights style={wrap} />;
  return null;
}

/* ─────────────────────────  Truck Art  ─────────────────────────
   Pakistani truck art is loud, ornate, and joyful. Four corner
   medallions (concentric floral petals) + chevron borders in the
   classic red/yellow/green palette + a tiny painted truck along the
   bottom. Hot-pink + emerald accents pull from real truck panels. */
function TruckArt({ style }: { style: React.CSSProperties }) {
  return (
    <div style={style} aria-hidden>
      {/* Warm sandy backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #FEF3C7 0%, #FED7AA 60%, #FECACA 100%)",
        }}
      />
      {/* Chevron borders top + bottom — the iconic truck-art stripe */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 18,
          background:
            "repeating-linear-gradient(45deg, #DC2626 0 10px, #FBBF24 10px 20px, #059669 20px 30px, #2563EB 30px 40px, #DB2777 40px 50px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 76,
          left: 0,
          right: 0,
          height: 14,
          background:
            "repeating-linear-gradient(-45deg, #DB2777 0 8px, #FBBF24 8px 16px, #059669 16px 24px, #2563EB 24px 32px, #DC2626 32px 40px)",
        }}
      />
      {/* Four corner medallions */}
      <TruckMedallion top={28} left={8} color="#DC2626" />
      <TruckMedallion top={28} right={8} color="#059669" />
      <TruckMedallion bottom={110} left={8} color="#DB2777" />
      <TruckMedallion bottom={110} right={8} color="#2563EB" />

      {/* The little truck — bottom centre */}
      <svg
        viewBox="0 0 200 80"
        preserveAspectRatio="xMidYMax meet"
        style={{
          position: "absolute",
          bottom: 4,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(300px, 70%)",
          height: 72,
        }}
        aria-hidden
      >
        {/* Cargo body — bright red with yellow stripe */}
        <rect x="30" y="20" width="110" height="42" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
        <rect x="30" y="30" width="110" height="6" fill="#FBBF24" />
        <rect x="30" y="46" width="110" height="6" fill="#059669" />
        {/* Tiny tassels hanging */}
        <path d="M 40 62 L 40 70 M 60 62 L 60 72 M 80 62 L 80 70 M 100 62 L 100 72 M 120 62 L 120 70" stroke="#FBBF24" strokeWidth="1" />
        {/* Cab */}
        <rect x="140" y="30" width="32" height="32" rx="3" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.5" />
        <rect x="146" y="36" width="20" height="14" rx="2" fill="#BAE6FD" />
        {/* Wheels */}
        <circle cx="50" cy="68" r="8" fill="#1F2937" />
        <circle cx="50" cy="68" r="3" fill="#9CA3AF" />
        <circle cx="120" cy="68" r="8" fill="#1F2937" />
        <circle cx="120" cy="68" r="3" fill="#9CA3AF" />
        <circle cx="155" cy="68" r="8" fill="#1F2937" />
        <circle cx="155" cy="68" r="3" fill="#9CA3AF" />
        {/* Painted decorations on cargo body */}
        <circle cx="55" cy="40" r="4" fill="#FBBF24" />
        <circle cx="55" cy="40" r="2" fill="#DB2777" />
        <circle cx="85" cy="40" r="4" fill="#FBBF24" />
        <circle cx="85" cy="40" r="2" fill="#DB2777" />
        <circle cx="115" cy="40" r="4" fill="#FBBF24" />
        <circle cx="115" cy="40" r="2" fill="#DB2777" />
      </svg>

      {/* Scattered floral motifs in the middle band */}
      <Flower x="22%" y="38%" color="#DB2777" />
      <Flower x="78%" y="42%" color="#2563EB" />
      <Flower x="50%" y="22%" color="#059669" />
    </div>
  );
}

function TruckMedallion({
  top,
  bottom,
  left,
  right,
  color,
}: {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  color: string;
}) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      style={{ position: "absolute", top, bottom, left, right }}
      aria-hidden
    >
      <circle cx="32" cy="32" r="30" fill="#FEF3C7" stroke={color} strokeWidth="2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="32"
          cy="14"
          rx="5"
          ry="10"
          fill={color}
          transform={`rotate(${deg} 32 32)`}
          opacity="0.85"
        />
      ))}
      <circle cx="32" cy="32" r="6" fill="#FBBF24" stroke={color} strokeWidth="1.5" />
      <circle cx="32" cy="32" r="2" fill={color} />
    </svg>
  );
}

function Flower({ x, y, color }: { x: string; y: string; color: string }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}
      aria-hidden
    >
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="10"
          rx="3.5"
          ry="6"
          fill={color}
          transform={`rotate(${deg} 20 20)`}
          opacity="0.75"
        />
      ))}
      <circle cx="20" cy="20" r="3.5" fill="#FBBF24" />
    </svg>
  );
}

/* ─────────────────────────  Jungle  ─────────────────────────
   Sunset-lit canopy, oversized palm leaves at every corner, a
   sleepy tiger peeking from the bottom-right, two butterflies
   drifting across the middle, a warm sun in the top-left with
   radiating rays. Heavy on green + warm amber. */
function Jungle({ style }: { style: React.CSSProperties }) {
  return (
    <div style={style} aria-hidden>
      {/* Warm canopy backdrop. Previous bottom stop was deep emerald
          `#065F46` which, at the dashboard's 0.5 opacity, still read as
          "a dark band across the bottom of my screen". Lightened to a
          fresh forest green so the scene reads as canopy/grass, not a
          dim cave. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #FEF3C7 0%, #FDE68A 22%, #BBF7D0 60%, #34D399 100%)",
        }}
      />
      {/* Sun + rays in the upper-left */}
      <svg
        viewBox="0 0 120 120"
        style={{ position: "absolute", top: -20, left: -20, width: 160, height: 160 }}
        aria-hidden
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x="58"
            y="0"
            width="4"
            height="40"
            fill="#FBBF24"
            transform={`rotate(${i * 30} 60 60)`}
            opacity="0.55"
            className="wt-theme-anim wt-sun-pulse"
            style={{ transformOrigin: "60px 60px" }}
          />
        ))}
        <circle cx="60" cy="60" r="28" fill="#FBBF24" />
        <circle cx="60" cy="60" r="22" fill="#FCD34D" />
        {/* Sun face — closed-eye smile (sensory-friendly) */}
        <path d="M 52 58 Q 54 56 56 58" stroke="#92400E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M 64 58 Q 66 56 68 58" stroke="#92400E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M 52 66 Q 60 72 68 66" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>

      {/* Top-right palm cluster */}
      <PalmCluster top={-12} right={-30} rotation={20} scale={1.4} />
      {/* Bottom-left palm cluster */}
      <PalmCluster bottom={20} left={-40} rotation={-15} scale={1.2} />
      {/* Bottom-right palm cluster (smaller, behind tiger) */}
      <PalmCluster bottom={60} right={-30} rotation={25} scale={1} />

      {/* Sleepy tiger peeking from bottom-right */}
      <svg
        viewBox="0 0 120 120"
        style={{
          position: "absolute",
          bottom: -10,
          right: 16,
          width: 110,
          height: 110,
        }}
        aria-hidden
      >
        {/* Head */}
        <ellipse cx="60" cy="62" rx="42" ry="38" fill="#F59E0B" />
        {/* Stripes */}
        <path d="M 20 50 Q 25 56 30 50" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 18 64 Q 24 72 30 64" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 90 50 Q 95 56 100 50" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 90 64 Q 96 72 102 64" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 50 28 Q 60 22 70 28" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* Ears */}
        <circle cx="30" cy="34" r="10" fill="#F59E0B" />
        <circle cx="30" cy="34" r="5" fill="#FDBA74" />
        <circle cx="90" cy="34" r="10" fill="#F59E0B" />
        <circle cx="90" cy="34" r="5" fill="#FDBA74" />
        {/* White muzzle */}
        <ellipse cx="60" cy="78" rx="22" ry="14" fill="#FFFBEB" />
        {/* Eyes — closed crescents (the kid's tiger is sleepy 🐯💤) */}
        <path d="M 42 56 Q 48 62 54 56" stroke="#1F2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 66 56 Q 72 62 78 56" stroke="#1F2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* Nose */}
        <ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#1F2937" />
        {/* Smile */}
        <path d="M 52 80 Q 60 86 68 80" stroke="#1F2937" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Whiskers */}
        <line x1="38" y1="76" x2="22" y2="74" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="38" y1="80" x2="22" y2="82" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="82" y1="76" x2="98" y2="74" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="82" y1="80" x2="98" y2="82" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
      </svg>

      {/* Butterflies — two drifting across the middle */}
      <Butterfly
        x="32%"
        y="38%"
        color1="#EC4899"
        color2="#F472B6"
        delay={0}
      />
      <Butterfly
        x="62%"
        y="52%"
        color1="#3B82F6"
        color2="#60A5FA"
        delay={3}
      />

      <style>{`
        @keyframes jungle-flutter {
          0%, 100% { transform: translate(0, 0) rotate(0); }
          25% { transform: translate(8px, -4px) rotate(3deg); }
          50% { transform: translate(0, -8px) rotate(0); }
          75% { transform: translate(-8px, -4px) rotate(-3deg); }
        }
        @keyframes wt-sun-pulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.25; }
        }
        .wt-theme-anim.wt-sun-pulse { animation: wt-sun-pulse 4s ease-in-out infinite; }
        .jungle-butterfly { animation: jungle-flutter 5s ease-in-out infinite; }
        body.calm-mode .jungle-butterfly,
        body.calm-mode .wt-theme-anim {
          animation: none !important;
        }
      `}</style>
    </div>
  );
}

function PalmCluster({
  top,
  bottom,
  left,
  right,
  rotation,
  scale,
}: {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  rotation: number;
  scale: number;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      style={{
        position: "absolute",
        top,
        bottom,
        left,
        right,
        width: 220 * scale,
        height: 220 * scale,
        transform: `rotate(${rotation}deg)`,
      }}
      aria-hidden
    >
      {/* 5 palm fronds radiating from a central point */}
      {[-50, -20, 10, 40, 70].map((deg, i) => (
        <g key={i} transform={`rotate(${deg} 100 100)`}>
          <path
            d="M 100 100 Q 130 80 160 50 Q 140 90 100 100 Z"
            fill="#16A34A"
            opacity="0.85"
          />
          <path
            d="M 100 100 Q 130 80 160 50"
            stroke="#15803D"
            strokeWidth="2"
            fill="none"
          />
          {/* Leaflet veins */}
          {[0.25, 0.4, 0.55, 0.7, 0.85].map((t) => {
            const x = 100 + 60 * t;
            const y = 100 - 25 * t - 25 * t * t;
            return (
              <line
                key={t}
                x1={x}
                y1={y}
                x2={x - 10}
                y2={y - 14}
                stroke="#15803D"
                strokeWidth="1.2"
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

function Butterfly({
  x,
  y,
  color1,
  color2,
  delay,
}: {
  x: string;
  y: string;
  color1: string;
  color2: string;
  delay: number;
}) {
  return (
    <svg
      width="36"
      height="32"
      viewBox="0 0 36 32"
      style={{
        position: "absolute",
        left: x,
        top: y,
        animationDelay: `${delay}s`,
      }}
      className="jungle-butterfly wt-theme-anim"
      aria-hidden
    >
      <ellipse cx="10" cy="10" rx="9" ry="6" fill={color1} />
      <ellipse cx="10" cy="22" rx="7" ry="5" fill={color2} />
      <ellipse cx="26" cy="10" rx="9" ry="6" fill={color1} />
      <ellipse cx="26" cy="22" rx="7" ry="5" fill={color2} />
      <rect x="17" y="8" width="2" height="18" rx="1" fill="#1F2937" />
      <circle cx="10" cy="9" r="2" fill="#FFFFFF" opacity="0.8" />
      <circle cx="26" cy="9" r="2" fill="#FFFFFF" opacity="0.8" />
    </svg>
  );
}

/* ─────────────────────────  Space  ─────────────────────────
   Deep navy/violet night sky, a ringed Saturn-like planet top-right,
   Earth bottom-left, crescent moon, a tiny rocket trailing across,
   plus a starfield of twinkling dots and a soft nebula glow. */
function Space({ style }: { style: React.CSSProperties }) {
  return (
    <div style={style} aria-hidden>
      {/* Twilight sky gradient. Was solid midnight navy (#1E1B4B →
          #312E81 → #4338CA) which read as "the whole page is dark"
          when sitting behind the cards. Lightened to a dusk-violet
          gradient so the scene still feels like space-at-evening but
          the warm cream of the page can still register through the
          backdrop's opacity. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 30% 20%, rgba(192,132,252,0.45), transparent 55%)," +
            "radial-gradient(ellipse at 70% 80%, rgba(125,211,252,0.40), transparent 55%)," +
            "linear-gradient(160deg, #6D5BB8 0%, #7C6FCC 50%, #A78BFA 100%)",
        }}
      />
      {/* Starfield — large + small twinkling stars */}
      <Starfield />

      {/* Saturn-like planet top-right */}
      <svg
        viewBox="0 0 160 100"
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          width: 140,
          height: 88,
        }}
        aria-hidden
      >
        {/* Back of ring */}
        <ellipse cx="80" cy="50" rx="64" ry="14" fill="none" stroke="#FBBF24" strokeWidth="3" opacity="0.7" />
        <ellipse cx="80" cy="50" rx="64" ry="14" fill="none" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" strokeDasharray="6 4" />
        {/* Planet body */}
        <circle cx="80" cy="50" r="30" fill="#F97316" />
        <ellipse cx="80" cy="42" rx="26" ry="6" fill="#EA580C" opacity="0.7" />
        <ellipse cx="80" cy="58" rx="24" ry="5" fill="#FB923C" opacity="0.6" />
        <ellipse cx="74" cy="46" rx="6" ry="3" fill="#FED7AA" opacity="0.8" />
        {/* Front of ring — passes in front of planet */}
        <path d="M 16 50 Q 80 75 144 50" stroke="#FCD34D" strokeWidth="3.5" fill="none" />
        <path d="M 24 52 Q 80 73 136 52" stroke="#F59E0B" strokeWidth="1.5" fill="none" opacity="0.7" />
      </svg>

      {/* Crescent moon middle-left */}
      <svg
        viewBox="0 0 80 80"
        style={{ position: "absolute", top: "38%", left: 14, width: 64, height: 64 }}
        aria-hidden
      >
        <circle cx="40" cy="40" r="28" fill="#FEF3C7" />
        <circle cx="50" cy="36" r="26" fill="#312E81" />
        <circle cx="34" cy="34" r="3" fill="#FDE68A" opacity="0.7" />
        <circle cx="28" cy="48" r="2" fill="#FDE68A" opacity="0.7" />
      </svg>

      {/* Earth bottom-left */}
      <svg
        viewBox="0 0 100 100"
        style={{
          position: "absolute",
          bottom: 24,
          left: 16,
          width: 96,
          height: 96,
        }}
        aria-hidden
      >
        <circle cx="50" cy="50" r="40" fill="#2563EB" />
        {/* Continents as soft blobs */}
        <path d="M 20 40 Q 30 30 42 36 Q 48 42 38 50 Q 30 56 22 50 Z" fill="#16A34A" />
        <path d="M 56 28 Q 68 26 72 38 Q 70 50 60 46 Q 52 38 56 28 Z" fill="#16A34A" />
        <path d="M 44 62 Q 56 60 64 70 Q 60 80 48 78 Q 38 72 44 62 Z" fill="#15803D" />
        {/* Soft glow */}
        <circle cx="50" cy="50" r="42" fill="none" stroke="#BFDBFE" strokeWidth="3" opacity="0.4" />
      </svg>

      {/* Rocket flying diagonally with trail */}
      <svg
        viewBox="0 0 240 240"
        style={{
          position: "absolute",
          top: "30%",
          left: "30%",
          width: 220,
          height: 220,
        }}
        aria-hidden
      >
        {/* Trail */}
        <path
          d="M 30 200 Q 80 160 130 110"
          stroke="#FCD34D"
          strokeWidth="3"
          fill="none"
          strokeDasharray="4 6"
          opacity="0.7"
        />
        <g transform="translate(130 110) rotate(-45)">
          {/* Rocket body */}
          <rect x="-7" y="-22" width="14" height="32" rx="3" fill="#F8FAFC" />
          <path d="M -7 -22 Q 0 -34 7 -22 Z" fill="#DC2626" />
          {/* Window */}
          <circle cx="0" cy="-12" r="3.5" fill="#3B82F6" />
          <circle cx="0" cy="-12" r="1.5" fill="#BFDBFE" />
          {/* Fins */}
          <path d="M -7 4 L -14 14 L -7 10 Z" fill="#DC2626" />
          <path d="M 7 4 L 14 14 L 7 10 Z" fill="#DC2626" />
          {/* Flame */}
          <path
            d="M -4 10 Q 0 22 4 10"
            fill="#FBBF24"
            className="wt-theme-anim space-flame"
          />
        </g>
      </svg>

      <style>{`
        @keyframes space-twinkle {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        @keyframes space-flame {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.4); }
        }
        .space-star { animation: space-twinkle 2.4s ease-in-out infinite; }
        .space-flame { animation: space-flame 0.5s ease-in-out infinite; transform-origin: center top; }
        body.calm-mode .space-star,
        body.calm-mode .space-flame,
        body.calm-mode .wt-theme-anim {
          animation: none !important;
        }
      `}</style>
    </div>
  );
}

function Starfield() {
  // Deterministic-ish star positions so they don't move on every render.
  const stars = [
    { x: 10, y: 14, r: 1.5, d: 0 },
    { x: 22, y: 8, r: 2, d: 0.4 },
    { x: 36, y: 24, r: 1, d: 0.8 },
    { x: 48, y: 14, r: 1.8, d: 1.2 },
    { x: 58, y: 32, r: 1.2, d: 0.2 },
    { x: 14, y: 38, r: 1, d: 1.5 },
    { x: 8, y: 64, r: 2, d: 0.9 },
    { x: 24, y: 72, r: 1.4, d: 1.8 },
    { x: 36, y: 84, r: 1.6, d: 0.6 },
    { x: 52, y: 90, r: 1, d: 2.1 },
    { x: 64, y: 70, r: 1.2, d: 1.1 },
    { x: 78, y: 64, r: 1.8, d: 1.7 },
    { x: 88, y: 82, r: 1, d: 0.3 },
    { x: 96, y: 56, r: 1.4, d: 1.4 },
    { x: 90, y: 38, r: 1.2, d: 0.5 },
    { x: 70, y: 18, r: 1.6, d: 1 },
    { x: 80, y: 28, r: 1, d: 2.2 },
    { x: 44, y: 56, r: 0.8, d: 1.9 },
    { x: 18, y: 50, r: 1.2, d: 0.7 },
    { x: 28, y: 62, r: 1.6, d: 2 },
  ];
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      aria-hidden
    >
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r * 0.4}
          fill="#FEF3C7"
          className="space-star wt-theme-anim"
          style={{ animationDelay: `${s.d}s` }}
        />
      ))}
    </svg>
  );
}

/* ─────────────────────────  Mosque of Lights  ─────────────────────────
   Evening at a mosque. Sunset-purple sky, a big crescent moon with its
   companion star, four minaret + dome silhouettes along the bottom,
   each topped with a tiny crescent, and a chain of twinkling string
   lights swooping between the minarets. */
function MosqueLights({ style }: { style: React.CSSProperties }) {
  return (
    <div style={style} aria-hidden>
      {/* Sunset sky. Was indigo-at-top (#312E81) which made the top of
          the page feel cave-dark behind the cards. Brightened to a warm
          dusk so the gradient reads as evening glow, not midnight. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #818CF8 0%, #C084FC 30%, #F472B6 60%, #FBBF24 90%, #FCD34D 100%)",
        }}
      />

      {/* Stars in the sky — small still ones */}
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        style={{ position: "absolute", top: 0, left: 0, right: 0, width: "100%", height: "55%" }}
        aria-hidden
      >
        {[
          [12, 12], [24, 8], [40, 14], [58, 6], [76, 12], [88, 18],
          [10, 24], [32, 22], [48, 26], [68, 20], [82, 26],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={0.5}
              fill="#FEF3C7"
              className="mosque-twinkle wt-theme-anim"
              style={{ animationDelay: `${(i * 0.3) % 3}s` }}
            />
          </g>
        ))}
      </svg>

      {/* Big crescent moon + companion star in upper-right */}
      <svg
        viewBox="0 0 100 100"
        style={{ position: "absolute", top: 18, right: 18, width: 110, height: 110 }}
        aria-hidden
      >
        <circle cx="50" cy="50" r="32" fill="#FEF3C7" />
        <circle cx="62" cy="44" r="30" fill="#5B21B6" />
        {/* Companion star */}
        <path
          d="M 88 32 L 90 38 L 96 40 L 90 42 L 88 48 L 86 42 L 80 40 L 86 38 Z"
          fill="#FCD34D"
          className="mosque-twinkle wt-theme-anim"
        />
      </svg>

      {/* String lights — two swooping garlands between the minarets */}
      <svg
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 96,
          width: "100%",
          height: 120,
        }}
        aria-hidden
      >
        <path
          d="M 30 30 Q 150 100 300 50 Q 450 100 570 30"
          stroke="#FCD34D"
          strokeWidth="1"
          fill="none"
          opacity="0.6"
        />
        {[
          [60, 50], [120, 80], [180, 92], [240, 80], [300, 50],
          [360, 80], [420, 92], [480, 80], [540, 50],
        ].map(([x, y], i) => (
          <g key={i} className="mosque-bulb wt-theme-anim" style={{ animationDelay: `${(i * 0.2) % 2}s` }}>
            <circle cx={x} cy={y} r="7" fill="#FCD34D" opacity="0.4" />
            <circle cx={x} cy={y} r="3" fill="#FEF3C7" />
            <line x1={x} y1={y - 5} x2={x} y2={y - 12} stroke="#FCD34D" strokeWidth="0.6" />
          </g>
        ))}
      </svg>

      {/* Minarets + domes along the bottom */}
      <svg
        viewBox="0 0 600 200"
        preserveAspectRatio="xMidYMax slice"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          width: "100%",
          height: 180,
        }}
        aria-hidden
      >
        {/* Ground */}
        <rect x="0" y="170" width="600" height="30" fill="#1E1B4B" />

        {/* Left tall minaret */}
        <Minaret x={60} domeR={14} height={130} />
        {/* Big central mosque silhouette */}
        <g>
          {/* Main dome */}
          <circle cx="300" cy="100" r="42" fill="#1E1B4B" />
          <rect x="258" y="100" width="84" height="70" fill="#1E1B4B" />
          <path d="M 296 58 L 300 50 L 304 58 Q 300 56 296 58 Z" fill="#1E1B4B" />
          {/* Dome crescent finial */}
          <path
            d="M 300 48 Q 304 46 304 42 Q 300 44 296 42 Q 300 48 300 48 Z"
            fill="#FCD34D"
          />
          <circle cx="300" cy="50" r="2" fill="#FCD34D" />
          {/* Doors/arch windows */}
          <path d="M 286 138 Q 290 122 294 138 Z" fill="#FCD34D" opacity="0.85" />
          <path d="M 297 138 Q 301 122 305 138 Z" fill="#FCD34D" opacity="0.85" />
          <path d="M 308 138 Q 312 122 316 138 Z" fill="#FCD34D" opacity="0.85" />
        </g>
        {/* Right tall minaret */}
        <Minaret x={420} domeR={14} height={130} />
        {/* Smaller minaret far right */}
        <Minaret x={540} domeR={11} height={100} />
      </svg>

      <style>{`
        @keyframes mosque-twinkle {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        @keyframes mosque-bulb {
          0%, 100% { opacity: 0.85; filter: brightness(1); }
          50% { opacity: 1; filter: brightness(1.4); }
        }
        .mosque-twinkle { animation: mosque-twinkle 3s ease-in-out infinite; }
        .mosque-bulb { animation: mosque-bulb 2.2s ease-in-out infinite; }
        body.calm-mode .mosque-twinkle,
        body.calm-mode .mosque-bulb,
        body.calm-mode .wt-theme-anim {
          animation: none !important;
        }
      `}</style>
    </div>
  );
}

function Minaret({
  x,
  domeR,
  height,
}: {
  x: number;
  domeR: number;
  height: number;
}) {
  const baseY = 170;
  const topY = baseY - height;
  const shaftW = domeR * 0.7;
  return (
    <g>
      {/* Shaft */}
      <rect
        x={x - shaftW / 2}
        y={topY + domeR}
        width={shaftW}
        height={height - domeR}
        fill="#1E1B4B"
      />
      {/* Mid balcony */}
      <rect
        x={x - shaftW}
        y={topY + height * 0.45}
        width={shaftW * 2}
        height="4"
        fill="#0F0B2E"
      />
      {/* Dome */}
      <circle cx={x} cy={topY + domeR} r={domeR} fill="#1E1B4B" />
      <rect x={x - shaftW * 0.6} y={topY + domeR} width={shaftW * 1.2} height="6" fill="#1E1B4B" />
      {/* Spire + crescent */}
      <line x1={x} y1={topY + domeR - 4} x2={x} y2={topY - 6} stroke="#1E1B4B" strokeWidth="1.5" />
      <path
        d={`M ${x} ${topY - 6} Q ${x + 4} ${topY - 8} ${x + 4} ${topY - 12} Q ${x} ${topY - 10} ${x - 4} ${topY - 12} Q ${x} ${topY - 6} ${x} ${topY - 6} Z`}
        fill="#FCD34D"
      />
    </g>
  );
}
