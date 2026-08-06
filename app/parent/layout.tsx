import { ReactNode } from "react";
import type { Metadata } from "next";
import { Amiri, Noto_Nastaliq_Urdu } from "next/font/google";
// Portal-only CSS — the entire wt-parent-bg / wt-card / wt-input /
// wt-select stack + admin scrollbars + all utility classes the parent
// dashboard uses. Not shipped on the public landing.
import "@/app/portal.css";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ParentShell from "@/components/parent/ParentShell";

// Nastaliq + Amiri registered on the parent portal so monthly report,
// child names in Urdu, and any dua/kalima previews render with the
// proper calligraphic fonts. Kept out of root layout so the landing
// doesn't ship the 234 KB Arabic subset.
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
    default: "Parent Space · WonderTales",
    template: "%s — Parent · WonderTales",
  },
  description:
    "Manage your children's WonderTales profiles, review learning progress and monthly reports, adjust screen-safety settings.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default async function ParentLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  return (
    <div className={`${nastaliq.variable} ${naskh.variable} contents`}>
      <ParentShell
        userName={session.user?.name || ""}
        userEmail={session.user?.email || ""}
        userImage={session.user?.image || ""}
      >
        {children}
      </ParentShell>
    </div>
  );
}
