"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface Props {
  href: string;
  icon: ReactNode;
  label: string;
  /** When true, also highlight on subroute matches (e.g. /parent/settings/screen-time matches /parent/settings) */
  matchSubpaths?: boolean;
}

/**
 * Sidebar nav link with active-state highlight.
 * Accentuates the current route with a coral border-left strip and
 * subtle background so parents always know where they are.
 */
export default function ParentSidebarLink({
  href,
  icon,
  label,
  matchSubpaths = false,
}: Props) {
  const pathname = usePathname() || "";
  const active = matchSubpaths
    ? pathname === href || pathname.startsWith(href + "/")
    : pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all relative ${
        active
          ? "bg-white/15 text-white font-black border-l-4 border-[#FFD93D] pl-3"
          : "text-white/90 hover:bg-white/10"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
