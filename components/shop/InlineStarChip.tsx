"use client";

/**
 * v6.7 InlineStarChip — small star-balance chip designed to sit inline
 * in a page header (used on /child/dashboard where the floating
 * StarHud is suppressed to avoid colliding with the hamburger menu).
 *
 * Links to /child/shop on tap. Hidden until the bank has loaded so a
 * fresh kid doesn't see a momentary "0".
 */

import Link from "next/link";
import { Star } from "lucide-react";
import { useStarBank } from "@/lib/shop/useStarBank";
import { formatStars } from "@/lib/shop/formatStars";

export default function InlineStarChip() {
  const { stars, loaded } = useStarBank();
  if (!loaded) return null;
  return (
    <Link
      href="/child/shop"
      aria-label={`${stars} stars — open shop`}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#FFD93D] active:scale-95 transition-transform"
    >
      <Star
        size={11}
        fill="#FFD93D"
        stroke="#F59E0B"
        strokeWidth={2}
        aria-hidden
      />
      {/* Fixed min-width so the chip's pill stays the same shape from
          "0" to "120k" — without this, header chrome would jitter every
          time the count crossed a digit boundary. */}
      <span
        className="font-black text-[10px] text-[#3D3548] tabular-nums text-center"
        style={{ minWidth: "1.5rem", display: "inline-block" }}
      >
        {formatStars(stars)}
      </span>
    </Link>
  );
}
