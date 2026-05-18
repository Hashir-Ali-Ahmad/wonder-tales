import type { Metadata } from "next";
import JuiceLayer from "@/components/juice";
import SpeechFailureToast from "@/components/learn/SpeechFailureToast";

export const metadata: Metadata = {
  title: "Learn",
};

/**
 * Learn-pillar layout. Wraps every learn page in <JuiceLayer> so the
 * combo meter / owl companion / star rain / mystery box are
 * available across all 50+ modules without each one having to mount
 * them itself. Modules opt into the juice by calling `useJuice()`
 * from their answer handlers.
 *
 * Also mounts <SpeechFailureToast> globally — when TTS silently
 * fails (no voices loaded, proxy 5xx) the toast surfaces a single-
 * line hint so the kid doesn't think the app is broken.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <JuiceLayer>
      {children}
      <SpeechFailureToast />
    </JuiceLayer>
  );
}
