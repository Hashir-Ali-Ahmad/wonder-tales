import { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard, Users, BookOpen, BarChart3, Settings, Heart } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import ParentSidebarLink from "@/components/ParentSidebarLink";
import ParentSmoothScroll from "@/components/premium/ParentSmoothScroll";

export const metadata: Metadata = {
  title: {
    default: "Parent Space",
    template: "%s — Parent · WonderTales",
  },
};

export default async function ParentLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  return (
    // h-screen (NOT min-h-screen) — main is `flex-1 overflow-y-auto`
    // and only triggers scroll when its height is *constrained*. With
    // min-h-screen the flex container grew with its content, dragging
    // <main> taller than the viewport, so `overflow-y-auto` had nothing
    // to clip and the wheel/trackpad scroll did nothing.
    //
    // Cream background (was the cool-gray #F4F7F8) keeps the parent
    // chrome consistent with the rest of the site — pure / cool white
    // backgrounds are harsher on the eyes during long sessions reviewing
    // a kid's progress.
    <div className="flex h-screen bg-[#FFFDD0]">
      {/* Sidebar — trustworthy deep teal (parent chrome, not kid content) */}
      <aside className="w-64 bg-[#2D4356] text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-[#FFD93D]">WonderTales</h2>
          <p className="text-xs text-white/50 font-medium uppercase tracking-wider mt-1">
            Parent Space
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <ParentSidebarLink
            href="/parent/dashboard"
            icon={<LayoutDashboard size={18} className="text-[#FFD93D]" />}
            label="Dashboard"
          />
          <ParentSidebarLink
            href="/parent/children"
            matchSubpaths
            icon={<Users size={18} className="text-[#FFD93D]" />}
            label="Manage Kids"
          />
          <ParentSidebarLink
            href="/parent/history"
            icon={<BookOpen size={18} className="text-[#FFD93D]" />}
            label="Story History"
          />
          <ParentSidebarLink
            href="/parent/analytics"
            icon={<BarChart3 size={18} className="text-[#FFD93D]" />}
            label="Analytics"
          />
          <ParentSidebarLink
            href="/parent/settings/screen-time"
            icon={<Heart size={18} className="text-[#D9536C]" fill="#D9536C" />}
            label="Screen Time"
          />

          <div className="border-t border-white/10 mt-4 pt-4">
            <ParentSidebarLink
              href="/parent/settings"
              icon={<Settings size={18} className="text-white/60" />}
              label="Settings"
            />
          </div>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl mb-3">
            <img
              src={session.user?.image || "/api/placeholder/40/40"}
              alt="Avatar"
              className="w-10 h-10 rounded-full border-2 border-[#FFD93D]"
            />
            <div className="overflow-hidden">
              <p className="font-bold text-sm text-white truncate">{session.user?.name}</p>
              <p className="text-xs text-white/50 truncate">{session.user?.email}</p>
            </div>
          </div>
          <LogoutButton
            variant="parent"
            className="flex items-center gap-3 w-full px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          />
        </div>
      </aside>

      {/* Main Content. The inner <div data-lenis-content> is mandatory:
          ParentSmoothScroll passes `content: main.firstElementChild` to
          Lenis, which transforms that element. Without a single wrapping
          child, Lenis was transforming the sticky <header> alone — the
          actual page content stayed put and scroll appeared completely
          broken on the parent dashboard. */}
      <ParentSmoothScroll />
      <main className="flex-1 overflow-y-auto">
        <div data-lenis-content>
          <header className="h-16 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-8 sticky top-0 z-10">
            <h1 className="text-xl font-bold text-[#2D4356]">Welcome Back!</h1>
            <div className="flex items-center gap-4">
              <div className="bg-[#FFD93D] text-[#2D4356] px-4 py-1 rounded-full text-sm font-bold shadow-sm">
                Free Plan
              </div>
            </div>
          </header>
          <div className="p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
