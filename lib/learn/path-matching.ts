/**
 * Path-matching engine for tracing exercises.
 *
 * Given a reference SVG path (or paths, for multi-stroke letters) and the
 * sequence of pointer positions a kid drew, produces:
 *   - per-stroke hit ratio
 *   - direction correctness
 *   - composite score 0–100
 *   - star band (1 / 2 / 3) by age
 *
 * No external deps. Sampling uses native SVG path APIs in the browser
 * (SVGPathElement.getTotalLength + getPointAtLength). On the server the
 * sampler is skipped — paths are sampled lazily client-side.
 */

export interface SamplePoint {
  x: number;
  y: number;
  /** Normalised position along the path (0..1). Used for direction check. */
  t: number;
}

export interface DrawPoint {
  x: number;
  y: number;
  /** Pointer time (ms since pointer-down). Lets us reason about hesitation. */
  ms: number;
}

export interface StrokeScore {
  /** Reference points the kid passed within tolerance. */
  hits: number;
  /** Total reference points. */
  total: number;
  /** % hit. */
  hitRatio: number;
  /** % of hits whose user-time order matches the reference t order. */
  directionRatio: number;
  /** Index of first ref point hit, last ref point hit (for partial credit). */
  firstHitIndex: number;
  lastHitIndex: number;
}

export interface TraceScore {
  strokes: StrokeScore[];
  /** Mean of all strokes' hitRatio. */
  meanHitRatio: number;
  /** Mean of all strokes' directionRatio. */
  meanDirectionRatio: number;
  /** Composite 0..100. Heavily weights hit, lightly weights direction. */
  composite: number;
  /** 0 (didn't pass), 1, 2, or 3 stars. */
  stars: 0 | 1 | 2 | 3;
  /** Did the kid pass the minimum mastery threshold for their age? */
  passed: boolean;
}

export interface ScoreOptions {
  /** Pixel tolerance for "this user point counts as a hit on this ref point". */
  tolerance: number;
  /** Minimum hit ratio to pass (1 star). Defaults to 0.5 (loose). */
  passThreshold?: number;
  /** Hit ratio for 2 stars. */
  twoStarThreshold?: number;
  /** Hit ratio for 3 stars. */
  threeStarThreshold?: number;
  /** When false, direction is ignored — most permissive. */
  enforceDirection?: boolean;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Age-banded defaults. Parents will be able to override later.
 * ────────────────────────────────────────────────────────────────────────── */
export const AGE_BAND_DEFAULTS: Record<
  "3-4" | "5-6" | "7-8",
  Required<ScoreOptions>
> = {
  "3-4": {
    tolerance: 35,
    passThreshold: 0.5,
    twoStarThreshold: 0.7,
    threeStarThreshold: 0.85,
    enforceDirection: false,
  },
  "5-6": {
    tolerance: 25,
    passThreshold: 0.6,
    twoStarThreshold: 0.78,
    threeStarThreshold: 0.9,
    enforceDirection: true,
  },
  "7-8": {
    tolerance: 18,
    passThreshold: 0.7,
    twoStarThreshold: 0.85,
    threeStarThreshold: 0.95,
    enforceDirection: true,
  },
};

/* ──────────────────────────────────────────────────────────────────────────
 * Sampling — convert an SVG path string into evenly-spaced reference points.
 * Browser-only (uses SVGPathElement.getPointAtLength).
 * ────────────────────────────────────────────────────────────────────────── */
/**
 * Strokes shorter than this many viewBox units are treated as
 * "tap targets" — a single reference sample at the midpoint, instead
 * of `count` samples spread along the stroke.
 *
 * Why: the dot of lowercase `i` and `j` is `M 100 45 L 100 55` (10
 * units long). Sampling it into 50 evenly-spaced refs meant a kid
 * tapping the dot only hit 1 / 50 refs (2 % hit ratio) and the stroke
 * failed every time — no realistic finger-stroke can sweep a 10-unit
 * line. With a single sample at the midpoint, any tap inside the
 * normal tolerance counts as 1 / 1 = 100 % and passes naturally.
 *
 * The 15-unit threshold catches the dots/tittles in our font without
 * accidentally turning real short strokes (the cross of `t`, the
 * crossbar in `A`) into one-tap targets — those are all 50+ units.
 */
const TAP_TARGET_LENGTH = 15;

export function samplePath(d: string, count = 50): SamplePoint[] {
  if (typeof document === "undefined") return [];
  const NS = "http://www.w3.org/2000/svg";
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", d);
  const total = path.getTotalLength();
  if (!total || !isFinite(total)) return [];

  if (total < TAP_TARGET_LENGTH) {
    const p = path.getPointAtLength(total / 2);
    return [{ x: p.x, y: p.y, t: 0.5 }];
  }

  const points: SamplePoint[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const p = path.getPointAtLength(t * total);
    points.push({ x: p.x, y: p.y, t });
  }
  return points;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Scoring — compare one stroke's drawn points against its reference samples.
 * ────────────────────────────────────────────────────────────────────────── */
export function scoreStroke(
  refs: SamplePoint[],
  drawn: DrawPoint[],
  opts: ScoreOptions
): StrokeScore {
  if (refs.length === 0 || drawn.length === 0) {
    return {
      hits: 0,
      total: refs.length,
      hitRatio: 0,
      directionRatio: 0,
      firstHitIndex: -1,
      lastHitIndex: -1,
    };
  }

  const tol2 = opts.tolerance * opts.tolerance;
  const hit = new Array<boolean>(refs.length).fill(false);
  /** For each ref index, the ms-time of the first user point that hit it. */
  const hitTime = new Array<number>(refs.length).fill(-1);

  for (const u of drawn) {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < refs.length; i++) {
      const r = refs[i];
      const dx = u.x - r.x;
      const dy = u.y - r.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDist) {
        bestDist = d2;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0 && bestDist <= tol2) {
      if (!hit[bestIdx]) {
        hit[bestIdx] = true;
        hitTime[bestIdx] = u.ms;
      }
    }
  }

  let hits = 0;
  let firstHitIndex = -1;
  let lastHitIndex = -1;
  for (let i = 0; i < hit.length; i++) {
    if (hit[i]) {
      hits++;
      if (firstHitIndex === -1) firstHitIndex = i;
      lastHitIndex = i;
    }
  }
  const hitRatio = hits === 0 ? 0 : hits / refs.length;

  // Direction check: walk hits in ref-index order, count how many appear in
  // monotonically-increasing user-time order. Fully right = 1.0, fully
  // backwards ≈ 0.0.
  let directionRatio = 0;
  if (opts.enforceDirection && hits > 1) {
    const seq: Array<{ idx: number; ms: number }> = [];
    for (let i = 0; i < hit.length; i++) {
      if (hit[i]) seq.push({ idx: i, ms: hitTime[i] });
    }
    let inOrder = 0;
    for (let i = 1; i < seq.length; i++) {
      if (seq[i].ms >= seq[i - 1].ms) inOrder++;
    }
    directionRatio = inOrder / (seq.length - 1);
  } else {
    // Direction not enforced — credit it as perfect so it stops penalising.
    directionRatio = 1;
  }

  return {
    hits,
    total: refs.length,
    hitRatio,
    directionRatio,
    firstHitIndex,
    lastHitIndex,
  };
}

/* ──────────────────────────────────────────────────────────────────────────
 * Composite scoring — turn per-stroke scores into a single TraceScore.
 * ────────────────────────────────────────────────────────────────────────── */
export function aggregate(
  strokes: StrokeScore[],
  opts: ScoreOptions
): TraceScore {
  const hitRatio =
    strokes.reduce((s, x) => s + x.hitRatio, 0) / Math.max(1, strokes.length);
  const dirRatio =
    strokes.reduce((s, x) => s + x.directionRatio, 0) /
    Math.max(1, strokes.length);

  // Weight: 80% hits, 20% direction. Direction is a smaller corrective —
  // a kid who follows the path well in the wrong direction still gets credit.
  const composite = Math.round((hitRatio * 0.8 + dirRatio * 0.2) * 100);

  const passed = hitRatio >= (opts.passThreshold ?? 0.5);
  const two = hitRatio >= (opts.twoStarThreshold ?? 0.78);
  const three = hitRatio >= (opts.threeStarThreshold ?? 0.9);

  let stars: 0 | 1 | 2 | 3 = 0;
  if (three && (!opts.enforceDirection || dirRatio >= 0.85)) stars = 3;
  else if (two && (!opts.enforceDirection || dirRatio >= 0.7)) stars = 2;
  else if (passed) stars = 1;

  return {
    strokes,
    meanHitRatio: hitRatio,
    meanDirectionRatio: dirRatio,
    composite,
    stars,
    passed,
  };
}

/* ──────────────────────────────────────────────────────────────────────────
 * Convenience: score one user-attempt against one reference letter (one or
 * more strokes). Sampling is done once per call — callers caching reference
 * paths can skip this with `scoreStroke` directly.
 * ────────────────────────────────────────────────────────────────────────── */
export function scoreAttempt(
  refStrokes: Array<{ d: string; samples?: SamplePoint[] }>,
  userStrokes: DrawPoint[][],
  opts: ScoreOptions,
  sampleCount = 50
): TraceScore {
  const perStroke: StrokeScore[] = [];
  for (let i = 0; i < refStrokes.length; i++) {
    const ref = refStrokes[i];
    const refs = ref.samples ?? samplePath(ref.d, sampleCount);
    const drawn = userStrokes[i] ?? [];
    perStroke.push(scoreStroke(refs, drawn, opts));
  }
  return aggregate(perStroke, opts);
}
