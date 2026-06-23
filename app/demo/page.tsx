import type { Metadata } from "next";
import DemoExperience from "./DemoExperience";

export const metadata: Metadata = {
  title: "Try WonderTales — Live Demo",
  description:
    "Step inside the WonderTales kid portal — no sign-up needed. Sample dashboard, a real interactive quiz, and a printable certificate.",
};

/**
 * Public demo experience — exhibition booth + first-visitor flow.
 *
 * Unauthenticated route that renders a richly themed kid dashboard with
 * seeded data ("Ayesha", Level 7, sample badges + streak). Includes a
 * fully-working 3-question quiz that awards a sample certificate so
 * judges (and casual visitors) can experience the actual product loop
 * in under a minute without ever creating an account.
 *
 * Everything is client-side mock state — no DB calls, no auth — so the
 * page works offline, works for SEO previews, and never breaks if the
 * backend is down.
 */
export default function DemoPage() {
  return <DemoExperience />;
}
