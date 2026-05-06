"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

/**
 * Wraps the child portal to add a smooth enter animation on every route change.
 * Fades + slightly translates up — makes navigation feel alive, not jumpy.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!ref.current) return;
    // Opacity-only fade — translating the wrapper a few pixels at the
    // start of every transition was briefly extending content past the
    // viewport and spawning a horizontal+vertical scrollbar that retracts
    // half a second later. Pure opacity has the same "feel alive" effect
    // without the flicker.
    gsap.fromTo(
      ref.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: "power2.out" }
    );
  }, [pathname]);

  return (
    <div ref={ref} style={{ willChange: "opacity" }}>
      {children}
    </div>
  );
}
