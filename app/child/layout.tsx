import { Suspense } from "react";
import type { Metadata } from "next";
import { Amiri, Noto_Nastaliq_Urdu } from "next/font/google";
// Portal-only CSS — kid-portal juice animations, calm/soft-mode
// toggles, color-blind mode, and the Urdu/Arabic font utility classes.
// Not shipped on the public landing route.
import "@/app/portal.css";

// Nastaliq + Amiri register HERE (portal-only) instead of the root
// layout. Because next/font's @font-face declarations ship only in
// CSS chunks that reference these `variable` names, the landing route
// never sees the 234 KB Nastaliq subset. Kid alphabet + story reader
// still get the beautiful workbook-grade calligraphy.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});
const naskh = Amiri({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});
import PageTransition from "@/components/PageTransition";
import FinishBar from "@/components/FinishBar";
import EyeBreakReminder from "@/components/screen-safety/EyeBreakReminder";
import SessionLimiter from "@/components/screen-safety/SessionLimiter";
import BedtimeLock from "@/components/screen-safety/BedtimeLock";
import PreferencesApplier from "@/components/screen-safety/PreferencesApplier";
import DistanceWarning from "@/components/screen-safety/DistanceWarning";
import ChromeAwareMain from "@/components/screen-safety/ChromeAwareMain";
import OfflineBanner from "@/components/OfflineBanner";
import SpeakingIndicator from "@/components/SpeakingIndicator";
import ChildSocketInit from "@/components/screen-safety/ChildSocketInit";

export const metadata: Metadata = {
  title: {
    default: "Kids Portal · WonderTales",
    template: "%s · Kids · WonderTales",
  },
  description:
    "Bilingual learning games, stories, quizzes and drawing for Pakistani kids ages 3–8. English + Urdu, offline-friendly, screen-time safe.",
  // Portal routes must not surface in Google — they require a
  // child login and hold personalized progress data. Combining
  // robots.ts's Disallow with a per-response noindex header
  // (robots.none) is belt + braces so a shared preview link
  // never gets indexed even if a crawler ignores robots.txt.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      <PreferencesApplier />
      <ChildSocketInit />
      <OfflineBanner />
      {/* Font variables applied here on the kid portal shell so the
          font-family definitions land in the kid portal's CSS bundle,
          not the landing's. */}
      <div
        className={`${nastaliq.variable} ${naskh.variable} h-screen w-screen overflow-hidden flex flex-col bg-[#FFFDD0]`}
      >
        {/* ChromeAwareMain pads its bottom on routes where floating
            chrome is visible (FinishBar, SoftMode, CalmMode, ReadingControls)
            so page content always scrolls cleanly above the chrome —
            nothing gets covered. Dashboard/list pages get zero padding
            since chrome is hidden there. */}
        <ChromeAwareMain>{children}</ChromeAwareMain>
      </div>
      <Suspense fallback={null}>
        <FinishBar />
      </Suspense>
      <EyeBreakReminder />
      <DistanceWarning />
      <SessionLimiter />
      <BedtimeLock />
      <SpeakingIndicator />
    </PageTransition>
  );
}
