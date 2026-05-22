import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

/**
 * v6.8 Birthday Takeover — "I saw it" marker endpoint.
 *
 * POST /api/child/birthday-celebrate
 *   Body: { year: number }   // the current year (e.g. 2026)
 *
 * Bumps `lastBirthdayCelebrated` to the given year, so refreshing
 * the dashboard later in the day doesn't refire the cake takeover.
 * Next year on the same date, `year` will be greater than the stored
 * value and the takeover fires once again.
 *
 * Raw-driver write (Child.collection.updateOne) to bypass any stale
 * Mongoose schema cache that doesn't yet know about the new field.
 */

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const year = Number(body?.year);
  if (!Number.isInteger(year) || year < 2000 || year > 9999) {
    return NextResponse.json({ error: "Invalid year" }, { status: 400 });
  }

  await dbConnect();

  await Child.collection.updateOne(
    { _id: new mongoose.Types.ObjectId(session.user.id) },
    { $set: { lastBirthdayCelebrated: year } },
  );

  return NextResponse.json({ success: true });
}
