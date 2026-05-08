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
  // 160px bottom padding clears the entire FinishBar footprint:
  //   - 150px sunset shelf (fixed, pointer-events-none)
  //   - dock pill at `bottom-4` ≈ 66px tall total
  // Earlier we used 112px which only cleared the dock — content would
  // scroll INTO the upper half of the shelf gradient and read as
  // "stuck behind the footer". Padding propagates to inner page
  // wrappers via h-full (percentage height = parent's content box),
  // so the scrollable region naturally caps at 100vh − 160px.
  return (
    <main
      className={`flex-1 min-h-0 ${hasChrome ? "overflow-y-auto" : "overflow-hidden"}`}
      style={hasChrome ? { paddingBottom: "160px" } : undefined}
    >
      {children}
    </main>
  );
}
