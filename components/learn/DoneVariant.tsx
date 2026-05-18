"use client";

/**
 * DoneVariant — picks one of 5 done-modal designs based on the kid's
 * combo at the moment of completion. Kids see done-screens 50+ times
 * across all modules, so a single design gets boring fast.
 *
 * Variants (deterministic per (moduleKey, comboAtCompletion)):
 *
 *   gold        — Standard celebratory (default)
 *   perfect     — Triggered when comboAtCompletion === itemsInModule
 *                 (kid never broke their streak). Bigger sparkles +
 *                 "Perfect run!" label.
 *   balloon     — Pakistani-truck-art inspired border + balloons
 *   garden      — Soft pastel green + sprouting plants emoji set
 *   stardust    — Deep purple + extra particle field
 *
 * Caller passes title / body / primaryAction / secondaryAction.
 * Component handles the variant pick + the right border / background
 * / extra decoration per variant.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Home, RefreshCcw, Sparkles, X } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

type Variant = "gold" | "perfect" | "balloon" | "garden" | "stardust";

interface Props {
  /** Page title or English label (e.g. "You can read!"). */
  title: string;
  /** Supporting body text shown under title. */
  body: string;
  /** Where the Back-to-hub button goes. */
  backHref: string;
  /** Label for the back button (defaults to "Back"). */
  backLabel?: string;
  /** Called when the kid taps "Play again" / "Review again". */
  onReplay: () => void;
  /** Module color — drives the gold variant + button highlights. */
  color: string;
  /** Kid's combo at the moment they finished. Used to pick the
   *  variant + decide if they qualify for the "perfect run" variant. */
  combo: number;
  /** Total items in the module — comboAtCompletion === total → perfect. */
  totalItems: number;
  /** Stable string identifier for the module — drives the variant
   *  rotation so a kid doesn't see "gold" twice in a row across
   *  different modules. */
  moduleKey: string;
  /** Close callback (X button). */
  onClose: () => void;
}

// Variant pool (perfect-run wins all priority).
const NORMAL_POOL: Variant[] = ["gold", "balloon", "garden", "stardust"];

function pickVariant(opts: {
  combo: number;
  totalItems: number;
  moduleKey: string;
}): Variant {
  if (opts.combo >= opts.totalItems && opts.totalItems > 0) return "perfect";
  // Deterministic hash of moduleKey → 0..3 index into NORMAL_POOL.
  let h = 5381;
  for (let i = 0; i < opts.moduleKey.length; i++) {
    h = ((h << 5) + h + opts.moduleKey.charCodeAt(i)) >>> 0;
  }
  return NORMAL_POOL[h % NORMAL_POOL.length];
}

interface VariantStyle {
  background: string;
  accent: string;
  titleColor: string;
  decoration: React.ReactNode;
  labelPrefix?: string;
}

function getVariantStyle(v: Variant, color: string): VariantStyle {
  switch (v) {
    case "perfect":
      return {
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,217,61,0.20) 100%)",
        accent: "#F59E0B",
        titleColor: "#A16207",
        decoration: (
          <div
            className="absolute inset-0 pointer-events-none flex items-start justify-center pt-3"
            aria-hidden
          >
            <span className="text-lg animate-pulse">🌟 ✨ 🌟</span>
          </div>
        ),
        labelPrefix: "Perfect run! ",
      };
    case "balloon":
      return {
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(225,29,72,0.10) 100%)",
        accent: "#E11D48",
        titleColor: "#E11D48",
        decoration: (
          <div
            className="absolute -top-3 inset-x-0 flex justify-around text-2xl pointer-events-none"
            aria-hidden
          >
            <span>🎈</span>
            <span>🎈</span>
            <span>🎈</span>
          </div>
        ),
      };
    case "garden":
      return {
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(22,163,74,0.10) 100%)",
        accent: "#16A34A",
        titleColor: "#16A34A",
        decoration: (
          <div
            className="absolute -bottom-2 inset-x-0 flex justify-around text-xl pointer-events-none"
            aria-hidden
          >
            <span>🌸</span>
            <span>🌱</span>
            <span>🌼</span>
            <span>🌿</span>
          </div>
        ),
      };
    case "stardust":
      return {
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(124,58,237,0.14) 100%)",
        accent: "#7C3AED",
        titleColor: "#7C3AED",
        decoration: (
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden
            style={{
              background:
                "radial-gradient(circle at 20% 30%, rgba(124,58,237,0.12), transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,217,61,0.15), transparent 40%)",
            }}
          />
        ),
      };
    case "gold":
    default:
      return {
        background: `linear-gradient(135deg, rgba(255,255,255,0.97) 0%, ${color}1A 100%)`,
        accent: color,
        titleColor: color,
        decoration: null,
      };
  }
}

export default function DoneVariant({
  title,
  body,
  backHref,
  backLabel = "Back",
  onReplay,
  color,
  combo,
  totalItems,
  moduleKey,
  onClose,
}: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const variant = pickVariant({ combo, totalItems, moduleKey });
  const v = getVariantStyle(variant, color);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            zIndex: 30,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            color: "#3D3548",
          }}
        >
          <X size={18} />
        </button>
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative rounded-3xl text-center p-6 sm:p-8 overflow-hidden"
          style={{
            background: v.background,
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {v.decoration}
          <div className="relative flex flex-col items-center gap-2 z-10">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2
              className="text-2xl sm:text-3xl font-black mt-1"
              style={{ color: v.titleColor }}
            >
              {v.labelPrefix}
              {title}
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">{body}</p>
            <div className="flex items-center gap-1 mt-1" aria-hidden>
              {[1, 2, 3, ...(variant === "perfect" ? [4, 5] : [])].map((s) => (
                <Sparkles
                  key={s}
                  className="text-[#FFD93D]"
                  fill="#FFD93D"
                  size={variant === "perfect" ? 32 : 28}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 mt-5 w-full">
              <button
                onClick={onReplay}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <RefreshCcw size={16} /> Play again
              </button>
              <Link
                href={backHref}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> {backLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
