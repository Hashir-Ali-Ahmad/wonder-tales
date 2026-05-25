"use client";

/**
 * Parent dashboard layout shell — wraps every /parent route.
 *
 * Two surfaces baked into one component:
 *   • Desktop (≥768px): persistent left sidebar + main content. Same
 *     look the parent already knows.
 *   • Mobile (<768px): the sidebar collapses into a slide-in drawer
 *     opened by a hamburger button in the top header. Tapping a link
 *     closes the drawer; tapping the backdrop, the X button, or ESC
 *     also closes it; body scroll is locked while the drawer is open.
 *
 * Pre-fix the layout was a fixed `w-64` sidebar that always rendered,
 * which on a 320px phone stole 80% of the viewport and left the kid
 * detail / analytics pages effectively unusable.
 */

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  Heart,
  Menu,
  X,
} from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import ParentSmoothScroll from "@/components/premium/ParentSmoothScroll";

interface Props {
  children: ReactNode;
  userName: string;
  userEmail: string;
  userImage: string;
}

interface NavItem {
  href: string;
  icon: ReactNode;
  label: string;
  matchSubpaths?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/parent/dashboard",
    icon: <LayoutDashboard size={18} className="text-[#FFD93D]" />,
    label: "Dashboard",
  },
  {
    href: "/parent/children",
    icon: <Users size={18} className="text-[#FFD93D]" />,
    label: "Manage Kids",
    matchSubpaths: true,
  },
  {
    href: "/parent/history",
    icon: <BookOpen size={18} className="text-[#FFD93D]" />,
    label: "Story History",
  },
  {
    href: "/parent/analytics",
    icon: <BarChart3 size={18} className="text-[#FFD93D]" />,
    label: "Analytics",
  },
  {
    href: "/parent/settings/screen-time",
    icon: <Heart size={18} className="text-[#D9536C]" fill="#D9536C" />,
    label: "Screen Time",
  },
];

const SECONDARY_NAV: NavItem[] = [
  {
    href: "/parent/settings",
    icon: <Settings size={18} className="text-white/60" />,
    label: "Settings",
  },
];

function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = item.matchSubpaths
    ? pathname === item.href || pathname.startsWith(item.href + "/")
    : pathname === item.href;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all relative ${
        active
          ? "bg-white/15 text-white font-black border-l-4 border-[#FFD93D] pl-3"
          : "text-white/90 hover:bg-white/10"
      }`}
    >
      {item.icon}
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function SidebarBody({
  userName,
  userEmail,
  userImage,
  pathname,
  onNavigate,
}: {
  userName: string;
  userEmail: string;
  userImage: string;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="p-5 sm:p-6 border-b border-white/10">
        <h2 className="text-xl sm:text-2xl font-bold text-[#FFD93D]">
          WonderTales
        </h2>
        <p className="text-[10px] sm:text-xs text-white/50 font-medium uppercase tracking-wider mt-1">
          Parent Space
        </p>
      </div>

      <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}
        <div className="border-t border-white/10 mt-4 pt-4">
          {SECONDARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div className="p-3 sm:p-4 border-t border-white/10">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={userImage || "/api/placeholder/40/40"}
            alt=""
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-[#FFD93D] flex-shrink-0"
          />
          <div className="overflow-hidden min-w-0">
            <p className="font-bold text-sm text-white truncate">
              {userName || "Parent"}
            </p>
            <p className="text-xs text-white/50 truncate">{userEmail}</p>
          </div>
        </div>
        <LogoutButton
          variant="parent"
          className="flex items-center gap-3 w-full px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
        />
      </div>
    </>
  );
}

export default function ParentShell({
  children,
  userName,
  userEmail,
  userImage,
}: Props) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);

  // Close drawer whenever the route changes (post-navigation cleanup).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the drawer is open so the backdrop layer
  // owns the scroll, not the page underneath.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // ESC closes the drawer — keyboard-user nicety.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex h-screen bg-[#FFFDD0]">
      {/* Desktop sidebar — hidden below md */}
      <aside className="hidden md:flex w-64 bg-[#2D4356] text-white flex-col flex-shrink-0">
        <SidebarBody
          userName={userName}
          userEmail={userEmail}
          userImage={userImage}
          pathname={pathname}
        />
      </aside>

      {/* Mobile drawer — only renders when open. The fixed positioning
          + backdrop float over the main content; nothing in the layout
          flow shifts. */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Parent navigation"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          {/* Drawer panel */}
          <aside
            className="relative w-72 max-w-[85vw] bg-[#2D4356] text-white flex flex-col h-full shadow-2xl"
            style={{
              animation: "wt-drawer-in 220ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            <div className="absolute top-3 right-3 z-10">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-xl text-white/90 hover:bg-white/10 active:scale-95"
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            <SidebarBody
              userName={userName}
              userEmail={userEmail}
              userImage={userImage}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
          </aside>
          <style jsx>{`
            @keyframes wt-drawer-in {
              from { transform: translateX(-100%); }
              to { transform: translateX(0); }
            }
          `}</style>
        </div>
      )}

      {/* Main content */}
      <ParentSmoothScroll />
      <main className="flex-1 overflow-y-auto min-w-0">
        <div data-lenis-content>
          <header className="h-14 sm:h-16 bg-white border-b border-[#E5E5E5] flex items-center justify-between gap-3 px-3 sm:px-6 md:px-8 sticky top-0 z-30">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Hamburger — mobile only */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                className="md:hidden p-2 rounded-xl text-[#2D4356] hover:bg-[#FFFDD0] active:scale-95 transition-transform"
              >
                <Menu size={22} aria-hidden />
              </button>
              <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#2D4356] truncate">
                Welcome Back!
              </h1>
            </div>
            <div className="bg-[#FFD93D] text-[#2D4356] px-2.5 sm:px-4 py-1 rounded-full text-[11px] sm:text-sm font-bold shadow-sm flex-shrink-0 whitespace-nowrap">
              Free Plan
            </div>
          </header>
          <div className="p-4 sm:p-6 md:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
