import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

/**
 * PATCH /api/child/assignments/[assignmentId]
 * Child marks their own assignment as completed.
 * (Parent can also complete/cancel on behalf — same endpoint.)
 * Body: { status: "completed" }
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await params;
  const body = await req.json().catch(() => null);
  const status = body?.status;
  if (status !== "completed") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  await dbConnect();

  // Find the child document that holds this assignment.
  // For children: must be their own. For parents: must belong to one of their children.
  const query =
    session.user.role === "child"
      ? { _id: session.user.id, "assignments._id": assignmentId }
      : { parentId: session.user.id, "assignments._id": assignmentId };

  const updated = await Child.findOneAndUpdate(
    query,
    { $set: { "assignments.$.status": "completed" } },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

/**
 * DELETE /api/child/assignments/[assignmentId]
 * Parent removes an assignment (cancel mission).
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ assignmentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user.role !== "parent" && session.user.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await params;
  await dbConnect();

  const updated = await Child.findOneAndUpdate(
    { parentId: session.user.id, "assignments._id": assignmentId },
    { $pull: { assignments: { _id: assignmentId } } },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
