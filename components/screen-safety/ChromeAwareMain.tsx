"use client";

import { usePathname } from "next/navigation";

/**
 * <main> wrapper that knows about the floating bottom chrome
 * (SoftMode toggle, CalmMode toggle, FinishBar, ReadingControls).
 * On activity pages where chrome is visible, it adds bottom padding
 * to main so page content can scroll past the chrome without ever
 * being covered by it. On dashboard/list pages chrome is hidden so
 * no padding is needed.
 */
const NO_CHROME_ROUTES = [
  "/child/dashboard",
  "/child/achievements",
  "/child/stories",
  "/child/books",
  "/child/cartoons",
  "/child/games",
  "/child/poems",
  "/child/learn",
  "/child/quiz",
  "/child/favorites",
  "/child/games/brick-breaker",
  "/child/learn/trace-test",
];

export default function ChromeAwareMain({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  // Normalise trailing slashes — /child/learn/trace-test/ should match
  // the same as /child/learn/trace-test.
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const hasChrome = !NO_CHROME_ROUTES.includes(cleanPath);

  // Dashboard/list/hub routes are locked to 100 vh — clip any incidental
  // overflow instead of triggering scrollbars. Activity routes need
  // overflow-y-auto because long lessons / story pages can be tall.
  //
  // 115px bottom padding clears the FinishBar footprint:
  //   - 110px sunset shelf (fixed, pointer-events-none)
  //   - dock pill at `bottom-2` ≈ 56px tall total (overlaps shelf)
  // Earlier we used 160px paired with a 150px shelf; the shelf was
  // visually tall enough to cut into vocab flashcards on short laptop
  // viewports (~700 px tall). Lowering the shelf to 110px gave back
  // 40-50px to every lesson page — meaningful breathing room on the
  // word-card stack. Padding propagates to inner page wrappers via
  // h-full (percentage height = parent's content box), so the
  // scrollable region naturally caps at 100vh − 115px.
  return (
    <main
      id="main-content"
      className={`flex-1 min-h-0 ${hasChrome ? "overflow-y-auto" : "overflow-hidden"}`}
      style={hasChrome ? { paddingBottom: "115px" } : undefined}
    >
      {children}
    </main>
  );
}
