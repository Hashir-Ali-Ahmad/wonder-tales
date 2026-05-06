import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export default async function AdminLoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user.role === "admin") {
    redirect("/admin/dashboard");
  }

  // After the redirect, any remaining session is a non-admin (parent/child)
  // who landed on the admin login — flag it so the form shows the
  // "you don't have access" hint instead of a blank login.
  return <AdminLoginForm notAuthorized={!!session} />;
}
