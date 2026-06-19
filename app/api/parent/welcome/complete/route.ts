import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";

/**
 * Mark the current parent as having completed the /welcome wizard.
 * Sets `onboardedAt` once and never touches it again — that single
 * timestamp is what gates the wizard from re-firing on later visits.
 * Idempotent: calling it twice doesn't bump the date.
 */
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role === "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await dbConnect();
  // $setOnInsert-style guard via filter: only update users that haven't
  // already been onboarded, so re-calling this endpoint is a no-op.
  await User.updateOne(
    { _id: session.user.id, onboardedAt: { $exists: false } },
    { $set: { onboardedAt: new Date() } },
  );
  return NextResponse.json({ ok: true });
}
