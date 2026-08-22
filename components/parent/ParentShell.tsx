"use client";

/**
 * Parent dashboard layout shell — wraps every /parent route.
 *
 * Two surfaces baked into one component:
 *   • Desktop (≥md): persistent left sidebar with a rich gradient
 *     backdrop, sectioned nav, glassy user card at the bottom.
 *   • Mobile (<md): the sidebar collapses into a slide-in drawer
 *     opened by a hamburger in the top header. Backdrop, X button,
 *     ESC, and route-changes all close it; body scroll is locked
 *     while open.
 *
 * The top header carries a tiny brand pill, the active page title
 * (derived from the route), a bilingual greeting, and a Free Plan
 * chip. It stays sticky so the parent always sees "where am I?".
 */

import { useEffect, useState, useMemo, type ReactNode } from "react";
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
  Sparkles,
  Crown,
  CreditCard,
} from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import ParentSmoothScroll from "@/components/premium/ParentSmoothScroll";

export type ParentPlan =
  | "free"
  | "pro-monthly"
  | "pro-onetime"
  | "pro-canceled"
  | "lifetime";

interface Props {
  children: ReactNode;
  userName: string;
  userEmail: string;
  userImage: string;
  /** Resolved server-side in app/parent/layout.tsx so the header chip is
   *  correct on first paint. */
  plan: ParentPlan;
}

interface NavItem {
  href: string;
  icon: ReactNode;
  label: string;
  matchSubpaths?: boolean;
  accent?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/parent/dashboard",
    icon: <LayoutDashboard size={18} />,
    label: "Dashboard",
    accent: "#FFD93D",
  },
  {
    href: "/parent/children",
    icon: <Users size={18} />,
    label: "Manage Kids",
    matchSubpaths: true,
    accent: "#FF9F66",
  },
  {
    href: "/parent/history",
    icon: <BookOpen size={18} />,
    label: "Story History",
    accent: "#4D96FF",
  },
  {
    href: "/parent/analytics",
    icon: <BarChart3 size={18} />,
    label: "Analytics",
    accent: "#34D399",
  },
  {
    href: "/parent/settings/screen-time",
    icon: <Heart size={18} />,
    label: "Screen Time",
    accent: "#E96479",
  },
];

const SECONDARY_NAV: NavItem[] = [
  {
    href: "/parent/billing",
    icon: <CreditCard size={18} />,
    label: "Billing",
    accent: "#FFD93D",
  },
  {
    href: "/parent/settings",
    icon: <Settings size={18} />,
    label: "Settings",
    accent: "#A78BFA",
  },
];

/** Title shown in the top header — derived from the current route so
 *  the parent always sees "where am I" without us threading a prop. */
function pageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith("/parent/children/")) {
    return { title: "Child Profile", subtitle: "Assignments & progress" };
  }
  if (pathname.startsWith("/parent/children")) {
    return { title: "Family Management", subtitle: "Add or edit kid accounts" };
  }
  if (pathname.startsWith("/parent/history")) {
    return { title: "Story History", subtitle: "Everything your kids wrote" };
  }
  if (pathname.startsWith("/parent/analytics")) {
    return { title: "Progress Analytics", subtitle: "Family learning at a glance" };
  }
  if (pathname.startsWith("/parent/settings/screen-time")) {
    return { title: "Screen Time", subtitle: "Eye-health guardrails" };
  }
  if (pathname.startsWith("/parent/billing")) {
    return { title: "Billing", subtitle: "Plan & payment details" };
  }
  if (pathname.startsWith("/parent/settings")) {
    return { title: "Settings", subtitle: "Account, plan, privacy" };
  }
  return { title: "Welcome back!", subtitle: "Your family hub" };
}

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
  const accent = item.accent || "#FFD93D";
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all ${
        active
          ? "bg-white/15 text-white font-black"
          : "text-white/80 hover:bg-white/10 hover:text-white"
      }`}
    >
      {/* Left accent bar — only visible when active */}
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full"
          style={{ backgroundColor: accent }}
        />
      )}
      <span
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          active ? "shadow-md" : "bg-white/10 group-hover:bg-white/15"
        }`}
        style={active ? { backgroundColor: accent } : undefined}
      >
        <span
          style={active ? { color: "#2D1B40" } : { color: accent }}
          className="transition-colors"
        >
          {item.icon}
        </span>
      </span>
      <span className="truncate text-sm">{item.label}</span>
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
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-[#2D1B40] shadow-md"
            style={{ backgroundColor: "#FFD93D" }}
            aria-hidden
          >
            <Sparkles size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-black text-white leading-tight">
              WonderTales
            </h2>
            <p className="text-[10px] font-black text-white/55 uppercase tracking-[0.18em] leading-tight mt-0.5">
              Parent Space
            </p>
          </div>
        </div>
      </div>

      {/* Nav sections */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto no-scrollbar space-y-5">
        <div>
          <p className="px-3 mb-2 text-[10px] font-black text-white/40 uppercase tracking-[0.22em]">
            Main
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="px-3 mb-2 text-[10px] font-black text-white/40 uppercase tracking-[0.22em]">
            Account
          </p>
          <div className="space-y-1">
            {SECONDARY_NAV.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </nav>

      {/* User card + logout */}
      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 p-3 bg-white/8 backdrop-blur border border-white/10 rounded-2xl mb-2.5">
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userImage || "/api/placeholder/40/40"}
              alt=""
              className="w-10 h-10 rounded-full border-2 border-[#FFD93D]"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FFD93D] flex items-center justify-center"
              aria-hidden
            >
              <Crown size={9} className="text-[#2D1B40]" />
            </span>
          </div>
          <div className="overflow-hidden min-w-0">
            <p className="font-black text-sm text-white truncate leading-tight">
              {userName || "Parent"}
            </p>
            <p className="text-[10px] text-white/55 font-bold truncate">
              {userEmail}
            </p>
          </div>
        </div>
        <LogoutButton
          variant="parent"
          className="flex items-center gap-3 w-full px-3 py-2.5 text-white/85 font-bold text-sm hover:bg-white/10 rounded-xl transition-all"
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
  plan,
}: Props) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);

  const { title, subtitle } = useMemo(() => pageTitle(pathname), [pathname]);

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
    <div className="flex h-screen wt-parent-bg overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex relative w-64 lg:w-72 flex-col flex-shrink-0 overflow-hidden text-white shadow-2xl"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #3D2657 0%, #2D1B40 50%, #1F1230 100%)",
        }}
      >
        {/* Decorative aurora glow */}
        <div
          className="absolute -top-32 -left-16 w-72 h-72 rounded-full bg-[#E96479]/20 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div className="relative flex flex-col h-full">
          <SidebarBody
            userName={userName}
            userEmail={userEmail}
            userImage={userImage}
            pathname={pathname}
          />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Parent navigation"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <aside
            className="relative w-72 max-w-[85vw] flex-col flex h-full shadow-2xl overflow-hidden text-white"
            style={{
              backgroundImage:
                "linear-gradient(180deg, #3D2657 0%, #2D1B40 50%, #1F1230 100%)",
              animation: "wt-drawer-in 220ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            <div
              className="absolute -top-24 -left-12 w-60 h-60 rounded-full bg-[#E96479]/20 blur-3xl pointer-events-none"
              aria-hidden
            />
            <div
              className="absolute -bottom-24 -right-12 w-72 h-72 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none"
              aria-hidden
            />
            <div className="absolute top-3 right-3 z-10">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur text-white hover:bg-white/15 active:scale-95 flex items-center justify-center"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="relative flex flex-col h-full">
              <SidebarBody
                userName={userName}
                userEmail={userEmail}
                userImage={userImage}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
            </div>
          </aside>
          <style jsx>{`
            @keyframes wt-drawer-in {
              from {
                transform: translateX(-100%);
              }
              to {
                transform: translateX(0);
              }
            }
          `}</style>
        </div>
      )}

      {/* Main content — own scroll container so the top header can be
          truly pinned. wt-admin-scrollbar applies the golden themed bar. */}
      <ParentSmoothScroll />
      <main id="main-content" className="flex-1 overflow-y-auto min-w-0 h-screen wt-admin-scrollbar">
        <div data-lenis-content>
          <TopHeader
            title={title}
            subtitle={subtitle}
            onOpenMenu={() => setOpen(true)}
            menuOpen={open}
            plan={plan}
          />
          <div className="p-4 sm:p-6 md:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                            TOP HEADER                              */
/* ------------------------------------------------------------------ */

function TopHeader({
  title,
  subtitle,
  onOpenMenu,
  menuOpen,
  plan,
}: {
  title: string;
  subtitle: string;
  onOpenMenu: () => void;
  menuOpen: boolean;
  plan: ParentPlan;
}) {
  // Opaque on purpose — no `backdrop-filter`. A sticky blurred header over
  // a Lenis-driven scroll container has to re-blur its whole backdrop on
  // every animation frame, and the dashboard hero sitting underneath is
  // full of large `blur-3xl` blobs, which makes that readback expensive.
  // Solid fill keeps the sticky header compositor-only.
  return (
    <header
      className="h-14 sm:h-16 flex items-center justify-between gap-3 px-3 sm:px-6 md:px-8 sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "#2F2943",
        borderColor: "rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="md:hidden w-10 h-10 rounded-2xl bg-white/10 border border-white/15 text-white hover:border-[#FFD93D] active:scale-95 transition-all flex items-center justify-center shadow-sm shrink-0"
        >
          <Menu size={20} aria-hidden />
        </button>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base md:text-lg font-black text-white truncate leading-tight">
            {title}
          </h1>
          <p className="hidden sm:block text-[10px] md:text-xs font-bold text-white/60 truncate leading-tight">
            {subtitle}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <PlanChip plan={plan} />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*                            PLAN CHIP                               */
/* ------------------------------------------------------------------ */

/**
 * Header chip showing the account's real plan. Links to /parent/billing
 * so it doubles as the upgrade entry point for Free users.
 *
 * Was hardcoded to "Free Plan" before the payments layer shipped — a
 * Lifetime customer would still see "FREE PLAN" in the header while the
 * billing page correctly showed their institutional plan.
 */
function PlanChip({ plan }: { plan: ParentPlan }) {
  const style: Record<ParentPlan, { label: string; cls: string; Icon: typeof Sparkles }> = {
    free: {
      label: "Free Plan",
      cls: "bg-white/12 text-white/85 border border-white/20 hover:bg-white/20",
      Icon: Sparkles,
    },
    "pro-monthly": {
      label: "Pro",
      cls: "bg-[#FFD93D] text-[#2D2740] hover:bg-[#FFC107]",
      Icon: Sparkles,
    },
    "pro-onetime": {
      label: "Pro",
      cls: "bg-[#FFD93D] text-[#2D2740] hover:bg-[#FFC107]",
      Icon: Sparkles,
    },
    "pro-canceled": {
      label: "Pro · Ending",
      cls: "bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/30",
      Icon: Sparkles,
    },
    lifetime: {
      label: "Lifetime",
      cls: "bg-[#B8860B] text-[#FFF7D6] border border-[#FFD93D]/30 hover:bg-[#A0760A]",
      Icon: Crown,
    },
  };
  const { label, cls, Icon } = style[plan] ?? style.free;

  return (
    <Link
      href="/parent/billing"
      title={plan === "free" ? "You're on the Free plan — see upgrade options" : "Manage your plan"}
      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest whitespace-nowrap shadow-sm transition-colors active:scale-95 ${cls}`}
    >
      <Icon size={11} />
      {label}
    </Link>
  );
}
