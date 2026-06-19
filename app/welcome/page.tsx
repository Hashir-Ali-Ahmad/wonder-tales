import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import User from "@/models/User";
import WelcomeClient from "./WelcomeClient";

/**
 * Server wrapper around the welcome wizard. Gates on three things,
 * in order:
 *   1. Unauthenticated / child role → /auth/signin
 *   2. Parent who has ALREADY completed onboarding (onboardedAt set)
 *      → /parent/dashboard. This is the strong gate — once a parent
 *      finishes the wizard, they never see it again, even if they
 *      later delete all their kids.
 *   3. Parent who already has children (legacy account from before
 *      the onboardedAt flag was added) → /parent/dashboard, and we
 *      back-fill onboardedAt so the next visit hits the fast path.
 *
 * Doing all gating server-side keeps the redirect to a single round
 * trip and stops the wizard ever rendering in a "wrong" state.
 */
export default async function WelcomePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role === "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const user = await User.findById(session.user.id).select(
    "onboardedAt",
  );
  if (user?.onboardedAt) {
    redirect("/parent/dashboard");
  }

  const childCount = await Child.countDocuments({ parentId: session.user.id });
  if (childCount > 0) {
    // Legacy parent — already has kids but the flag was never set
    // (e.g. signed up before this feature shipped). Back-fill so the
    // wizard never re-shows.
    await User.updateOne(
      { _id: session.user.id, onboardedAt: { $exists: false } },
      { $set: { onboardedAt: new Date() } },
    );
    redirect("/parent/dashboard");
  }

  return <WelcomeClient />;
}
