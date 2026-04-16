import { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, Users, BookOpen, BarChart3, Settings } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ParentLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E5E5] flex flex-col">
        <div className="p-6 border-b border-[#E5E5E5] bg-[#FFD93D]/10">
          <h2 className="text-2xl font-bold text-[#E96479]">WonderTales</h2>
          <p className="text-xs text-[#707070] font-medium uppercase tracking-wider mt-1">Parent Space</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link href="/parent/dashboard" className="flex items-center gap-3 px-4 py-3 text-[#4D455D] font-bold hover:bg-[#F5F5F5] rounded-xl transition-all group">
            <LayoutDashboard size={20} className="text-[#E96479]" />
            Dashboard
          </Link>
          <Link href="/parent/children" className="flex items-center gap-3 px-4 py-3 text-[#4D455D] font-bold hover:bg-[#F5F5F5] rounded-xl transition-all group">
            <Users size={20} className="text-[#E96479]" />
            Manage Kids
          </Link>
          <Link href="/parent/history" className="flex items-center gap-3 px-4 py-3 text-[#4D455D] font-bold hover:bg-[#F5F5F5] rounded-xl transition-all group">
            <BookOpen size={20} className="text-[#E96479]" />
            Story History
          </Link>
          <Link href="/parent/analytics" className="flex items-center gap-3 px-4 py-3 text-[#4D455D] font-bold hover:bg-[#F5F5F5] rounded-xl transition-all group">
            <BarChart3 size={20} className="text-[#E96479]" />
            Analytics
          </Link>
          <Link href="/parent/settings" className="flex items-center gap-3 px-4 py-3 text-[#4D455D] font-bold hover:bg-[#F5F5F5] rounded-xl transition-all group border-t border-[#F0F0F0] mt-4 pt-4">
            <Settings size={20} className="text-[#707070]" />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-[#E5E5E5]">
          <div className="flex items-center gap-3 p-3 bg-[#FDF9F0] rounded-2xl mb-4 border border-[#FFD93D]/30">
            <img src={session.user?.image || "/api/placeholder/40/40"} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-[#E96479]" />
            <div className="overflow-hidden">
              <p className="font-bold text-sm text-[#4D455D] truncate">{session.user?.name}</p>
              <p className="text-xs text-[#707070] truncate">{session.user?.email}</p>
            </div>
          </div>
          <LogoutButton variant="parent" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-[#4D455D]">Welcome Back!</h1>
          <div className="flex items-center gap-4">
            <div className="bg-[#FFD93D] text-[#E96479] px-4 py-1 rounded-full text-sm font-bold shadow-sm">
              Free Plan
            </div>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
