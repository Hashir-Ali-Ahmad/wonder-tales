"use client";

/**
 * Admin panel layout shell — wraps every /admin/(protected)/* route.
 *
 *   • Desktop (≥md): persistent left sidebar with a deep slate-purple
 *     gradient (the brand colour the admin already loved) + sectioned
 *     nav with per-link accents.
 *   • Mobile (<md):  sidebar collapses into a slide-in drawer opened
 *     by a hamburger in the top header.
 *
 * Mirrors the ParentShell pattern: drawer auto-closes on route change,
 * ESC, backdrop tap, X button; body scroll is locked while open.
 */

import { useEffect, useState, useMemo, type ReactNode } from "react";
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
  Sparkles,
  Crown,
  Building2,
  Receipt,
  DollarSign,
  Settings,
} from "lucide-react";

import AdminHealthPills from "./AdminHealthPills";

interface Props {
  children: ReactNode;
  userEmail: string;
  /** Server-computed health metrics from the (protected) layout. */
  health?: { active: number; stories24h: number; flags: number };
}

interface NavItem {
  href: string;
  icon: ReactNode;
  label: string;
  accent: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/admin/dashboard",
    icon: <LayoutDashboard size={18} />,
    label: "Dashboard",
    accent: "#FFD93D",
  },
  {
    href: "/admin/users",
    icon: <Users size={18} />,
    label: "Users",
    accent: "#4D96FF",
  },
  {
    href: "/admin/books",
    icon: <BookOpen size={18} />,
    label: "Books",
    accent: "#F59E0B",
  },
  {
    href: "/admin/cartoons",
    icon: <Film size={18} />,
    label: "Cartoons",
    accent: "#A78BFA",
  },
  {
    href: "/admin/moderation",
    icon: <Shield size={18} />,
    label: "Moderation",
    accent: "#E96479",
  },
  {
    href: "/admin/billing/customers",
    icon: <Crown size={18} />,
    label: "Customers",
    accent: "#059669",
  },
  {
    href: "/admin/billing/payments",
    icon: <Receipt size={18} />,
    label: "Payments",
    accent: "#4D96FF",
  },
  {
    href: "/admin/billing/pricing",
    icon: <DollarSign size={18} />,
    label: "Pricing",
    accent: "#7C3AED",
  },
  {
    href: "/admin/billing/requests",
    icon: <Building2 size={18} />,
    label: "Lifetime Requests",
    accent: "#B8860B",
  },
  {
    href: "/admin/billing/settings",
    icon: <Settings size={18} />,
    label: "Settings",
    accent: "#A78BFA",
  },
];

function pageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith("/admin/users")) {
    return { title: "User Management", subtitle: "Parents and children" };
  }
  if (pathname.startsWith("/admin/books")) {
    return { title: "Book Catalog", subtitle: "Editable library content" };
  }
  if (pathname.startsWith("/admin/cartoons")) {
    return { title: "Cartoon Catalog", subtitle: "Editable video content" };
  }
  if (pathname.startsWith("/admin/moderation")) {
    return { title: "Moderation Queue", subtitle: "Flagged content review" };
  }
  if (pathname.startsWith("/admin/billing/requests")) {
    return { title: "Lifetime Requests", subtitle: "Approve, deny, or grant institutional plans" };
  }
  if (pathname.startsWith("/admin/billing/customers")) {
    return { title: "Customers", subtitle: "Refund, cancel, extend, adjust caps" };
  }
  if (pathname.startsWith("/admin/billing/payments")) {
    return { title: "Payments", subtitle: "Every charge, refund, and admin action" };
  }
  if (pathname.startsWith("/admin/billing/pricing")) {
    return { title: "Pricing", subtitle: "Edit tier prices — Stripe stays in lockstep" };
  }
  if (pathname.startsWith("/admin/billing/settings")) {
    return { title: "Settings", subtitle: "System guardrails & tier limits" };
  }
  if (pathname.startsWith("/admin/billing")) {
    return { title: "Billing", subtitle: "Customers, payments, pricing" };
  }
  return { title: "Admin Dashboard", subtitle: "Platform-wide metrics" };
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
  const active =
    pathname === item.href || pathname.startsWith(item.href + "/");
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all ${
        active
          ? "bg-white/12 text-white font-black"
          : "text-white/75 hover:bg-white/8 hover:text-white"
      }`}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full"
          style={{ backgroundColor: item.accent }}
        />
      )}
      <span
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          active ? "shadow-md" : "bg-white/8 group-hover:bg-white/12"
        }`}
        style={active ? { backgroundColor: item.accent } : undefined}
      >
        <span
          style={active ? { color: "#2D2740" } : { color: item.accent }}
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
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span
            className="w-10 h-10 rounded-2xl bg-[#B8860B] text-[#FFF7D6] flex items-center justify-center shadow-md shrink-0 border border-[#FFD93D]/25"
            aria-hidden
          >
            <Crown size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-black text-white leading-tight">
              WonderTales
            </h2>
            <p className="text-[10px] font-black text-white/55 uppercase tracking-[0.2em] leading-tight mt-0.5">
              Admin Panel
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto wt-admin-scrollbar">
        <p className="px-3 mb-2 text-[10px] font-black text-white/40 uppercase tracking-[0.22em]">
          Manage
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
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 p-3 bg-white/8 backdrop-blur border border-white/10 rounded-2xl mb-2.5">
          <span
            className="w-9 h-9 rounded-xl bg-[#FFD93D]/20 text-[#FFD93D] flex items-center justify-center shrink-0 border border-[#FFD93D]/40"
            aria-hidden
          >
            <Sparkles size={16} />
          </span>
          <div className="overflow-hidden min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/55 leading-tight">
              Signed in
            </p>
            <p
              className="text-xs font-black text-white truncate"
              title={userEmail}
            >
              {userEmail}
            </p>
          </div>
        </div>
        <Link
          href="/api/auth/signout"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 text-[#E96479] font-bold text-sm hover:bg-white/8 rounded-xl transition-all"
        >
          <LogOut size={16} />
          Sign out
        </Link>
      </div>
    </>
  );
}

export default function AdminShell({ children, userEmail, health }: Props) {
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
    <div className="flex h-screen wt-admin-bg overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex relative w-60 lg:w-64 flex-col flex-shrink-0 h-screen overflow-hidden text-white shadow-2xl"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #5C5470 0%, #4D455D 50%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-32 -left-16 w-72 h-72 rounded-full bg-[#E96479]/15 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-[#7C3AED]/20 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div className="relative flex flex-col h-full">
          <SidebarBody userEmail={userEmail} pathname={pathname} />
        </div>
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
            className="relative w-72 max-w-[85vw] flex-col flex h-full shadow-2xl overflow-hidden text-white"
            style={{
              backgroundImage:
                "linear-gradient(180deg, #5C5470 0%, #4D455D 50%, #3D3548 100%)",
              animation:
                "wt-admin-drawer-in 220ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            <div
              className="absolute -top-24 -left-12 w-60 h-60 rounded-full bg-[#E96479]/15 blur-3xl pointer-events-none"
              aria-hidden
            />
            <div
              className="absolute -bottom-24 -right-12 w-72 h-72 rounded-full bg-[#7C3AED]/20 blur-3xl pointer-events-none"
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
                userEmail={userEmail}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
            </div>
          </aside>
          <style jsx>{`
            @keyframes wt-admin-drawer-in {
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

      {/* Main content — its own scroll container so the top header
          can be `sticky top-0` and actually stay pinned. Uses the
          wt-admin-scrollbar utility for a slate-purple themed bar. */}
      <main id="main-content" className="flex-1 overflow-y-auto min-w-0 h-screen wt-admin-scrollbar">
        <TopHeader
          title={title}
          subtitle={subtitle}
          onOpenMenu={() => setOpen(true)}
          menuOpen={open}
          health={health}
        />
        {/* No global filter strip here.
            It was a generic RANGE + Search bar that applied to nothing —
            every page that actually needs filtering (payments, customers,
            requests) ships its own bar wired to that page's real query
            params. Two stacked filter rows read as one broken control. */}
        <div className="p-4 sm:p-6 md:p-8">{children}</div>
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
  health,
}: {
  title: string;
  subtitle: string;
  onOpenMenu: () => void;
  menuOpen: boolean;
  health?: { active: number; stories24h: number; flags: number };
}) {
  // Opaque, no `backdrop-filter`. A sticky blurred header sitting over
  // a scroll container has to re-sample its whole backdrop every frame,
  // which is expensive over the gradient-heavy pages beneath. A solid
  // fill keeps this compositor-only.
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
        {health && (
          <AdminHealthPills
            active={health.active}
            stories24h={health.stories24h}
            flags={health.flags}
          />
        )}
        {/* Muted gold — kid-brand #FFD93D at full saturation reads too
            loud on the admin chrome. #B8860B (dark goldenrod) keeps the
            "gold = elevated privilege" cue without competing with the
            kids' vivid palette. */}
        <div className="inline-flex items-center gap-1.5 bg-[#B8860B] text-[#FFF7D6] px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest whitespace-nowrap shadow-sm border border-[#FFD93D]/25">
          <Crown size={11} />
          Admin
        </div>
      </div>
    </header>
  );
}
