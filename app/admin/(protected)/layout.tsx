import { ReactNode } from "react";
import type { Metadata } from "next";
import { Amiri, Noto_Nastaliq_Urdu } from "next/font/google";
// Portal-only CSS — wt-admin-* utility classes + shared scrollbar
// theming. Landing route never ships these bytes.
import "@/app/portal.css";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Story from "@/models/Story";

// Admin preview tools sometimes render kid content, so keep the Urdu
// + Arabic fonts available inside the admin shell. Not preloaded —
// only kicks in when a page actually uses the CSS variable.
const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});
const naskh = Amiri({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Admin · WonderTales",
    template: "%s — Admin · WonderTales",
  },
  description: "WonderTales admin console.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    redirect("/admin");
  }

  // Compute system-health signals for the sticky admin header. Runs
  // once per admin navigation (server component render) so it stays
  // fresh without needing polling. Three parallel counts + a defensive
  // moderation lookup because the collection may not exist yet.
  await dbConnect();
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const mongoose = (await import("mongoose")).default;
  const [active, stories24h, flags] = await Promise.all([
    User.countDocuments({ role: "parent" }),
    Story.countDocuments({ createdAt: { $gte: oneDayAgo } }),
    (async () => {
      try {
        const db = mongoose.connection.db;
        if (!db) return 0;
        return db.collection("moderation_logs").countDocuments();
      } catch {
        return 0;
      }
    })(),
  ]);

  return (
    <div className={`${nastaliq.variable} ${naskh.variable} contents`}>
      <AdminShell
        userEmail={session.user?.email || ""}
        health={{ active, stories24h, flags }}
      >
        {children}
      </AdminShell>
    </div>
  );
}
