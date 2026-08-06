"use client";

import { useEffect, useState } from "react";
import AmbientBackground from "@/components/AmbientBackground";
import BadgeCelebration from "@/components/BadgeCelebration";
import StreakCelebration from "@/components/StreakCelebration";
import BirthdayTakeover from "@/components/BirthdayTakeover";
import KidsTour from "@/components/KidsTour";
import ShopThemeBackdrop from "@/components/shop/ShopThemeBackdrop";

/**
 * DashboardOverlays — hydration-deferred celebration overlays.
 *
 * Static imports on purpose. An earlier version wrapped each overlay
 * in `next/dynamic({ ssr: false })`. On throttled 4G, each dynamic
 * chunk triggered its own network fetch during hydration — the extra
 * request overhead outweighed the parse-time saving, and TBT went up.
 *
 * The current shape: import everything into one bundle, but gate the
 * initial render behind an idle callback. React commits `null` on
 * mount, then flips visible after LCP has already painted. Kids never
 * see the flash because these are aria-hidden decoration + one-shot
 * celebration modals — none of them are meant to be on the first
 * frame.
 */

type Props = {
  earnedBadges: string[];
  badgeCatalog: Record<
    string,
    { title: string; emoji: string; description?: string }
  >;
  streak: number;
  dob: string;
  lastBirthdayCelebrated: number;
  name: string;
};

export default function DashboardOverlays({
  earnedBadges,
  badgeCatalog,
  streak,
  dob,
  lastBirthdayCelebrated,
  name,
}: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    type IdleReq = (cb: () => void, opts?: { timeout: number }) => number;
    type IdleCancel = (id: number) => void;
    const w = window as unknown as {
      requestIdleCallback?: IdleReq;
      cancelIdleCallback?: IdleCancel;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setMounted(true), {
        timeout: 800,
      });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setMounted(true), 200);
    return () => window.clearTimeout(t);
  }, []);

  if (!mounted) return null;

  return (
    <>
      <div className="calm-hide" aria-hidden="true">
        <AmbientBackground variant="stars" density="medium" />
      </div>
      <ShopThemeBackdrop opacity={0.5} />
      <BadgeCelebration earned={earnedBadges} catalog={badgeCatalog} />
      <StreakCelebration streak={streak} />
      <BirthdayTakeover
        dob={dob}
        lastBirthdayCelebrated={lastBirthdayCelebrated}
        name={name}
      />
      <KidsTour />
    </>
  );
}
