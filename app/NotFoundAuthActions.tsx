"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Home, LogIn, BookOpen } from "lucide-react";
import type { ReactNode } from "react";

interface Target {
  href: string;
  label: string;
  icon?: ReactNode;
}

/**
 * Role-aware CTA row for the 404 page. Renders anon defaults
 * (Go home / Sign in) immediately from the parent's props, then
 * upgrades to role-aware links once useSession() resolves on the
 * client. This is a client island specifically so the server-render
 * of not-found.tsx never touches the auth stack.
 *
 * Why this matters: Next.js SSR-includes not-found.tsx in the
 * streaming HTML of every page render as a 404 fallback boundary.
 * When not-found.tsx was an async server component that awaited
 * getServerSession(), every page in the app paid for a Mongo session
 * lookup — added ~2s to the landing's TTFB. Moving the session read
 * to this client island makes not-found.tsx statically renderable,
 * and the session-based upgrade happens only when a user actually
 * lands on a 404 page.
 */
export default function NotFoundAuthActions({
  defaultHome,
  defaultSecondary,
}: {
  defaultHome: Target;
  defaultSecondary: Target;
}) {
  const { data: session, status } = useSession();
  const role = session?.user?.role;

  // Resolve the role-aware target set. While the session is loading
  // OR the visitor is anonymous, we use the props defaults (Go home
  // / Sign in). Once authenticated, we swap to role-specific links.
  let home: Target = defaultHome;
  let secondary: Target = defaultSecondary;
  if (status === "authenticated") {
    if (role === "child") {
      home = { href: "/child/dashboard", label: "Back to fun" };
      secondary = {
        href: "/child/stories",
        label: "Read a story",
        icon: <BookOpen size={16} aria-hidden />,
      };
    } else if (role === "parent" || role === "admin") {
      home = { href: "/parent/dashboard", label: "Back to dashboard" };
      secondary = {
        href: "/parent/history",
        label: "Story history",
        icon: <BookOpen size={16} aria-hidden />,
      };
    }
  }

  return (
    <div className="mt-5 flex flex-col gap-2">
      <Link
        href={home.href}
        className="inline-flex items-center justify-center gap-2 bg-[#C43D5A] hover:bg-[#B02A47] text-white px-5 py-3 rounded-2xl font-black text-base shadow-lg active:scale-95 transition-all"
      >
        <Home size={18} aria-hidden /> {home.label}
      </Link>
      <Link
        href={secondary.href}
        className="inline-flex items-center justify-center gap-2 bg-[#FFFBEB] hover:bg-[#FFF4D6] text-[#3D3548] border-2 border-[#FFD93D] px-5 py-3 rounded-2xl font-black text-sm sm:text-base active:scale-95 transition-all"
      >
        {secondary.icon || <LogIn size={16} aria-hidden />} {secondary.label}
      </Link>
    </div>
  );
}
