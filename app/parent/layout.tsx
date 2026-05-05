import { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, BookOpen, BarChart3, Settings, Heart } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

export default async function ParentLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7F8]">
      {/* Sidebar — trustworthy deep teal (parent chrome, not kid content) */}
      <aside className="w-64 bg-[#2D4356] text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-[#FFD93D]">WonderTales</h2>
          <p className="text-xs text-white/50 font-medium uppercase tracking-wider mt-1">
            Parent Space
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link
            href="/parent/dashboard"
            className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <LayoutDashboard size={18} className="text-[#FFD93D]" />
            Dashboard
          </Link>
          <Link
            href="/parent/children"
            className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <Users size={18} className="text-[#FFD93D]" />
            Manage Kids
          </Link>
          <Link
            href="/parent/history"
            className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <BookOpen size={18} className="text-[#FFD93D]" />
            Story History
          </Link>
          <Link
            href="/parent/analytics"
            className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <BarChart3 size={18} className="text-[#FFD93D]" />
            Analytics
          </Link>
          <Link
            href="/parent/settings/screen-time"
            className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <Heart size={18} className="text-[#D9536C]" fill="#D9536C" />
            Screen Time
          </Link>

          <div className="border-t border-white/10 mt-4 pt-4">
            <Link
              href="/parent/settings"
              className="flex items-center gap-3 px-4 py-3 text-white/90 font-medium hover:bg-white/10 rounded-xl transition-all"
            >
              <Settings size={18} className="text-white/60" />
              Settings
            </Link>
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

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-[#2D4356]">Welcome Back!</h1>
          <div className="flex items-center gap-4">
            <div className="bg-[#FFD93D] text-[#2D4356] px-4 py-1 rounded-full text-sm font-bold shadow-sm">
              Free Plan
            </div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
