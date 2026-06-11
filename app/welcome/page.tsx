import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import WelcomeClient from "./WelcomeClient";

/**
 * Server wrapper around the welcome wizard. Gates on:
 *   • Unauthenticated / child role → /auth/signin
 *   • Parent who ALREADY has children → /parent/dashboard
 *
 * Previously the client-side WelcomeClient only handled the auth
 * gate, so a parent with kids who manually navigated to /welcome
 * (or got cached after onboarding) saw the first-run wizard again
 * and was confused about which step they were on. Doing the check
 * here means the redirect is single round-trip and the wizard is
 * truly first-run only.
 */
export default async function WelcomePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role === "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const childCount = await Child.countDocuments({ parentId: session.user.id });
  if (childCount > 0) {
    redirect("/parent/dashboard");
  }

  return <WelcomeClient />;
}
