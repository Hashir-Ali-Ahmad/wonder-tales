"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  /** Path to navigate to when the back button is tapped. */
  backHref: string;
  /** Page title (large, bold, truncates). */
  title: string;
  /** Optional subtitle (smaller, only shows on tablets+). */
  subtitle?: string;
  /** Optional icon shown before the title (lucide icon, etc.). */
  icon?: ReactNode;
  /** Optional element rendered to the right of the title (e.g. a help button). */
  rightSlot?: ReactNode;
  /** Optional interceptor for the back button — used by modules with
   *  partial progress to surface an "Are you sure?" confirm sheet
   *  before navigating away. Call `e.preventDefault()` to block
   *  navigation. */
  onBackClick?: (e: React.MouseEvent) => void;
}

/**
 * Standard responsive page header for every child portal page.
 * Layout: [Back arrow] [Icon] [Title (truncates) + subtitle] [right slot]
 *
 * On phones the back button is icon-only ("Back" label hidden) and the
 * subtitle disappears so the title gets all the room it can. Title is
 * `truncate` not `wrap`, so awkward two-line wraps like "Books / Library"
 * never happen — content overflows ellipsis instead.
 */
export default function PageHeader({
  backHref,
  title,
  subtitle,
  icon,
  rightSlot,
  onBackClick,
}: Props) {
  return (
    <header className="flex-shrink-0 flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
      <Link
        href={backHref}
        onClick={onBackClick}
        aria-label="Back"
        className="flex-shrink-0 flex items-center justify-center sm:justify-start gap-1.5 bg-white w-10 h-10 sm:w-auto sm:h-10 sm:px-4 rounded-xl sm:rounded-2xl font-bold text-sm text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
      >
        <ArrowLeft size={18} />
        <span className="hidden sm:inline">Back</span>
      </Link>

      <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-3">
        {icon && (
          <span className="flex-shrink-0 [&_svg]:w-5 [&_svg]:h-5 sm:[&_svg]:w-7 sm:[&_svg]:h-7">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h1
            id="main-content"
            tabIndex={-1}
            className="text-lg sm:text-2xl md:text-3xl font-black text-[#4D455D] leading-tight truncate outline-none"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="hidden sm:block text-xs sm:text-sm text-[#707070] font-bold truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
    </header>
  );
}
