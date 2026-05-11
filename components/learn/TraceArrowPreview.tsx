"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { LetterPath } from "@/lib/learn/letter-paths/english";

interface Props {
  letter: LetterPath;
  /** CSS-pixel display size — same as TraceCanvas. */
  size?: number;
  /** Replays the preview when this prop changes (e.g. user clicks "Show me"). */
  replaySignal?: number;
  /** ms delay between successive strokes in the preview. */
  strokeDelay?: number;
}

/**
 * Animated stroke-direction preview. For each stroke in the letter,
 * the path is "drawn on" via the `stroke-dashoffset` trick (GSAP), and
 * a small arrow icon travels along the path so the kid sees the
 * intended direction.
 *
 * Calm-mode and reduced-motion: no animation, paths shown instantly
 * as flat ghost lines.
 */
export default function TraceArrowPreview({
  letter,
  size = 320,
  replaySignal = 0,
  strokeDelay = 250,
}: Props) {
  const wrapperRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = wrapperRef.current;
    if (!svg) return;
    if (typeof document === "undefined") return;

    const calm = document.body.classList.contains("calm-mode");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paths = Array.from(
      svg.querySelectorAll<SVGPathElement>("[data-preview-path]")
    );
    const arrows = Array.from(
      svg.querySelectorAll<SVGGElement>("[data-preview-arrow]")
    );

    if (calm || reduced) {
      // Static reveal: show every path immediately, hide arrows.
      paths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = "0";
        p.style.opacity = "0.5";
      });
      arrows.forEach((a) => (a.style.opacity = "0"));
      return;
    }

    const tl = gsap.timeline();

    // Initial state: all paths invisible (dashoffset = full length).
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.opacity = "0.85";
    });
    arrows.forEach((a) => {
      a.style.opacity = "0";
    });

    // Animate stroke-by-stroke. Arrow cursor rides along each path
    // and fades out at the end of every stroke. For glyphChar letters
    // the yellow path itself is invisible (suppressed below in JSX),
    // so only the moving cursor signals direction — clean canvas
    // for the kid to trace on afterwards.
    paths.forEach((p, i) => {
      const arrow = arrows[i];
      const len = p.getTotalLength();
      const stepDur = Math.max(0.6, len / 220);

      tl.to(
        p,
        {
          strokeDashoffset: 0,
          duration: stepDur,
          ease: "power2.inOut",
        },
        i === 0 ? 0 : `+=${strokeDelay / 1000}`
      );

      if (arrow) {
        tl.fromTo(
          arrow,
          { opacity: 0, motionPath: { path: p, start: 0, end: 0 } },
          {
            opacity: 1,
            motionPath: {
              path: p,
              align: p,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
              start: 0,
              end: 1,
            },
            duration: stepDur,
            ease: "power2.inOut",
          },
          "<"
        );
        tl.to(arrow, { opacity: 0, duration: 0.25 }, ">");
      }
    });

    // Fade the (visible) yellow paths back at the end so the kid has
    // a faint outline reference while tracing. For glyphChar letters
    // the paths are already transparent — this is a no-op.
    tl.to(paths, { opacity: 0.18, duration: 0.4 }, "+=0.3");

    return () => {
      tl.kill();
    };
  }, [letter, replaySignal, strokeDelay]);

  // Note: motionPath plugin requires registration. We register lazily on
  // first mount; harmless if registered repeatedly.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mod = await import("gsap/MotionPathPlugin");
        if (cancelled) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        gsap.registerPlugin((mod as any).MotionPathPlugin || (mod as any).default);
      } catch {
        // If the plugin isn't available (paid GSAP feature), arrows just don't move.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Match the canvas layer's per-letter vertical shift so the animated
  // outline sits exactly where the kid will see the trace target.
  const shift = letter.verticalShift ?? 0;

  return (
    <svg
      ref={wrapperRef}
      viewBox={`0 0 ${letter.width} ${letter.height}`}
      width={size}
      height={size}
      className="pointer-events-none absolute inset-0"
      data-calm-hide
    >
      <g transform={shift ? `translate(0, ${-shift})` : undefined}>
        {letter.strokes.map((s, i) => (
          <g key={i}>
            <path
              d={s.d}
              data-preview-path
              fill="none"
              stroke="#FFD93D"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g data-preview-arrow>
              <circle r={9} fill="#FFD93D" stroke="#3D3548" strokeWidth={1.5} />
              <path
                d="M -4 0 L 4 0 M 1 -3 L 4 0 L 1 3"
                fill="none"
                stroke="#3D3548"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
