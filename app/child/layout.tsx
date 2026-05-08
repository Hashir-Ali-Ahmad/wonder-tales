import { Suspense } from "react";
import type { Metadata } from "next";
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
  title: "Kids Portal",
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
      {/* Tablet-PWA shell: lock the kid portal to 100 viewport heights.
          Pages handle their own internal layout/scroll if absolutely
          necessary, but the page itself never scrolls — better UX for
          small hands and large fingers. */}
      <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#FFFDD0]">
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
