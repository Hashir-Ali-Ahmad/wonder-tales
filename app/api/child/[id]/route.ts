import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import ReadHistory from "@/models/ReadHistory";
import WatchHistory from "@/models/WatchHistory";
import SessionLog from "@/models/SessionLog";
import { isParentOrAdmin } from "@/lib/auth-helpers";

/**
 * PATCH /api/child/[id]
 * Parent-only — update a kid's profile fields they own. Accepts:
 *   - dob   "YYYY-MM-DD" or "" (clear)   (v6.8 birthday-takeover)
 *
 * Raw-driver write (Child.collection.updateOne) to bypass any stale
 * Mongoose schema cache that doesn't yet know about the new field.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session?.user || !isParentOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Confirm the kid belongs to this parent before any write.
  const child = await Child.findOne({ _id: id, parentId: session.user.id });
  if (!child) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updateSet: Record<string, unknown> = {};

  if (typeof body.dob === "string") {
    const dob: string = body.dob;
    // Accept empty (clears the DOB) or strict YYYY-MM-DD.
    if (dob === "" || /^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      updateSet["dob"] = dob;
      // If the parent CHANGES the DOB, also reset the celebrated marker
      // so the next match fires fresh.
      updateSet["lastBirthdayCelebrated"] = 0;
    } else {
      return NextResponse.json(
        { error: "dob must be YYYY-MM-DD or empty" },
        { status: 400 },
      );
    }
  }

  if (Object.keys(updateSet).length === 0) {
    return NextResponse.json({ error: "No supported fields" }, { status: 400 });
  }

  await Child.collection.updateOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { $set: updateSet },
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session?.user || !isParentOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;

    // Verify the child belongs to this parent
    const child = await Child.findOne({
      _id: id,
      parentId: session.user.id,
    });

    if (!child) {
      return NextResponse.json(
        { error: "Child not found or not authorized" },
        { status: 404 }
      );
    }

    // Cascade delete: every record we hold for this child. Required for
    // COPPA/GDPR right-to-erasure; also keeps the DB clean of orphans.
    await Promise.all([
      Story.deleteMany({ childId: id }),
      ReadHistory.deleteMany({ childId: id }),
      WatchHistory.deleteMany({ childId: id }),
      SessionLog.deleteMany({ childId: id }),
    ]);

    await Child.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete child error:", error);
    return NextResponse.json(
      { error: "Error deleting child profile" },
      { status: 500 }
    );
  }
}
