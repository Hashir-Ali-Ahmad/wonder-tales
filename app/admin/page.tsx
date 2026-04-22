import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import AdminLoginForm from "./AdminLoginForm";

export default async function AdminLoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user.role === "admin") {
    redirect("/admin/dashboard");
  }

  return <AdminLoginForm notAuthorized={!!session && session.user.role !== "admin"} />;
}
