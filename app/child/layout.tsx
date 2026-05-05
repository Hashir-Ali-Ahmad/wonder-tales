import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import FinishBar from "@/components/FinishBar";
import SoftMode from "@/components/SoftMode";
import EyeBreakReminder from "@/components/screen-safety/EyeBreakReminder";
import SessionLimiter from "@/components/screen-safety/SessionLimiter";
import BedtimeLock from "@/components/screen-safety/BedtimeLock";
import PreferencesApplier from "@/components/screen-safety/PreferencesApplier";
import CalmModeToggle from "@/components/screen-safety/CalmModeToggle";
import DistanceWarning from "@/components/screen-safety/DistanceWarning";

export default function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      <PreferencesApplier />
      {children}
      <Suspense fallback={null}>
        <FinishBar />
      </Suspense>
      <SoftMode />
      <CalmModeToggle />
      {/* Eye-health & screen-time guardrails — read child-specific config
          from /api/child/screen-safety on mount. Order matters: BedtimeLock
          (z-300) covers everything; SessionLimiter (z-200) covers content
          but not bedtime; EyeBreakReminder (z-100) is a transient modal. */}
      <EyeBreakReminder />
      <DistanceWarning />
      <SessionLimiter />
      <BedtimeLock />
    </PageTransition>
  );
}
