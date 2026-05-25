"use client";

/**
 * Admin panel layout shell — wraps every /admin/(protected)/* route.
 *
 *   • Desktop (≥768px): persistent left sidebar + main content.
 *   • Mobile (<768px):  sidebar collapses into a slide-in drawer
 *                       opened by a hamburger in the top header.
 *
 * Mirrors the ParentShell pattern: drawer auto-closes on route change,
 * ESC, backdrop tap, X button; body scroll is locked while open.
 */

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  Film,
  Shield,
  Users,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface Props {
  children: ReactNode;
  userEmail: string;
}

interface NavItem {
  href: string;
  icon: ReactNode;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
  { href: "/admin/books", icon: <BookOpen size={18} />, label: "Books" },
  { href: "/admin/cartoons", icon: <Film size={18} />, label: "Cartoons" },
  { href: "/admin/moderation", icon: <Shield size={18} />, label: "Moderation" },
  { href: "/admin/users", icon: <Users size={18} />, label: "Users" },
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
  const active = pathname === item.href || pathname.startsWith(item.href + "/");
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
        active
          ? "bg-white/15 text-white font-black border-l-4 border-[#FFD93D] pl-3"
          : "text-white/80 hover:bg-white/10"
      }`}
    >
      {item.icon}
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function SidebarBody({
  userEmail,
  pathname,
  onNavigate,
}: {
  userEmail: string;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="p-5 sm:p-6 border-b border-white/10">
        <h2 className="text-xl font-bold text-[#FFD93D]">WonderTales</h2>
        <p className="text-[10px] sm:text-xs text-white/50 font-medium uppercase tracking-wider mt-1">
          Admin Panel
        </p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div
          className="px-4 py-2 text-xs text-white/40 truncate mb-2"
          title={userEmail}
        >
          {userEmail}
        </div>
        <Link
          href="/api/auth/signout"
          onClick={onNavigate}
          className="flex items-center gap-3 px-4 py-3 text-[#E96479] font-medium hover:bg-white/10 rounded-xl transition-all"
        >
          <LogOut size={18} />
          Logout
        </Link>
      </div>
    </>
  );
}

export default function AdminShell({ children, userEmail }: Props) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex min-h-screen bg-[#FFFDD0]">
      {/* Desktop sidebar — hidden below md */}
      <aside className="hidden md:flex w-60 bg-[#4D455D] text-white flex-col flex-shrink-0 sticky top-0 h-screen">
        <SidebarBody userEmail={userEmail} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <aside
            className="relative w-72 max-w-[85vw] bg-[#4D455D] text-white flex flex-col h-full shadow-2xl"
            style={{
              animation: "wt-admin-drawer-in 220ms cubic-bezier(0.32, 0.72, 0, 1)",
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
              userEmail={userEmail}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
          </aside>
          <style jsx>{`
            @keyframes wt-admin-drawer-in {
              from { transform: translateX(-100%); }
              to { transform: translateX(0); }
            }
          `}</style>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Mobile-only top header with hamburger */}
        <header className="md:hidden h-14 bg-white border-b border-[#E5E5E5] flex items-center gap-3 px-3 sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="p-2 rounded-xl text-[#4D455D] hover:bg-[#FFFDD0] active:scale-95"
          >
            <Menu size={22} aria-hidden />
          </button>
          <h1 className="text-base font-bold text-[#4D455D] truncate">
            Admin Panel
          </h1>
        </header>
        <div className="p-4 sm:p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
