import { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard, BookOpen, Film, Shield, Users, LogOut } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s — Admin · WonderTales",
  },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    redirect("/admin");
  }

  const navItems = [
    { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/admin/books", icon: BookOpen, label: "Books" },
    { href: "/admin/cartoons", icon: Film, label: "Cartoons" },
    { href: "/admin/moderation", icon: Shield, label: "Moderation" },
    { href: "/admin/users", icon: Users, label: "Users" },
  ];

  return (
    <div className="flex min-h-screen bg-[#FFFDD0]">
      <aside className="w-60 bg-[#4D455D] text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-[#FFD93D]">WonderTales</h2>
          <p className="text-xs text-white/50 font-medium uppercase tracking-wider mt-1">Admin Panel</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-white/80 font-medium hover:bg-white/10 rounded-xl transition-all"
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="px-4 py-2 text-xs text-white/40 truncate mb-2">
            {session.user?.email}
          </div>
          <Link
            href="/api/auth/signout"
            className="flex items-center gap-3 px-4 py-3 text-[#E96479] font-medium hover:bg-white/10 rounded-xl transition-all"
          >
            <LogOut size={18} />
            Logout
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
