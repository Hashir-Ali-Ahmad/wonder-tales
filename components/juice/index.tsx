"use client";

/**
 * Juice layer entry — provider + the three visual overlays that
 * listen to its events. Mount `<JuiceLayer>` once near the top of
 * the learn-pillar tree and every consumer module gets owl reactions,
 * combo tracking, star rain, and mystery boxes for free.
 */

import type { ReactNode } from "react";
import { JuiceProvider } from "./JuiceProvider";
import OwlCompanion from "./OwlCompanion";
import StarRain from "./StarRain";
import MysteryBox from "./MysteryBox";

export { useJuice, JuiceProvider } from "./JuiceProvider";
export { default as OwlCompanion } from "./OwlCompanion";
export { default as ComboMeter } from "./ComboMeter";
export { default as StarRain } from "./StarRain";
export { default as MysteryBox } from "./MysteryBox";

interface Props {
  children: ReactNode;
  /** Skip mounting the persistent owl mascot (used on pages where
   *  the owl would clash with module-specific UI). Default false. */
  hideOwl?: boolean;
}

export default function JuiceLayer({ children, hideOwl }: Props) {
  return (
    <JuiceProvider>
      {children}
      {!hideOwl && <OwlCompanion />}
      <StarRain />
      <MysteryBox />
    </JuiceProvider>
  );
}
