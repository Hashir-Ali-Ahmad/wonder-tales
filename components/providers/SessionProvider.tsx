"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Wraps the app in next-auth's SessionProvider. Turns OFF the two
 * background poll behaviours (refetch-on-window-focus and refetch-
 * interval) so the /api/auth/session endpoint isn't hit repeatedly
 * during a single session. The initial mount still fetches once; the
 * kid + parent + admin dashboards call useSession() and get the
 * cached response without re-network on every focus.
 *
 * Perf impact: on a landing → sign-in → dashboard journey this saves
 * 3-5 unnecessary /api/auth/session round-trips, each of which is a
 * SSR call that hits Mongo.
 */
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
