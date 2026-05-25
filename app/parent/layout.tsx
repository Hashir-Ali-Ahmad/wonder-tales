import { ReactNode } from "react";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ParentShell from "@/components/parent/ParentShell";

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
    <ParentShell
      userName={session.user?.name || ""}
      userEmail={session.user?.email || ""}
      userImage={session.user?.image || ""}
    >
      {children}
    </ParentShell>
  );
}
