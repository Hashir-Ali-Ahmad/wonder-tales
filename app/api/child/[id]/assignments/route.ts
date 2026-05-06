import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import type { Assignment } from "@/types/models";

const ALLOWED_MODULES = [
  "alphabets/english",
  "alphabets/urdu",
  "numbers",
  "quiz/english_alphabet",
  "quiz/urdu_alphabet",
  "quiz/numbers",
  "stories",
];

/**
 * GET /api/child/[id]/assignments
 * Lists all assignments for a child. Parents see their own children's; children see their own.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await dbConnect();

  const child = await Child.findById(id);
  if (!child) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  // Ownership: parent must own the child, or child must be viewing themselves.
  if (session.user.role === "parent" && child.parentId.toString() !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (session.user.role === "child" && session.user.id !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const assignments = (child.assignments || []) as Assignment[];
  return NextResponse.json({ assignments });
}

/**
 * POST /api/child/[id]/assignments
 * Parent assigns a new mission to their child.
 * Body: { module, title }
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user.role !== "parent" && session.user.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const module = body?.module as string | undefined;
  const title = body?.title as string | undefined;

  if (!module || !ALLOWED_MODULES.includes(module)) {
    return NextResponse.json({ error: "Invalid module" }, { status: 400 });
  }
  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "Title required" }, { status: 400 });
  }
  if (title.length > 120) {
    return NextResponse.json({ error: "Title too long" }, { status: 400 });
  }

  await dbConnect();

  // Ownership: parent must own this child.
  const child = await Child.findOne({ _id: id, parentId: session.user.id });
  if (!child) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  // One mission at a time per child. The kid's dashboard only surfaces a
  // single pending mission, and child psychology/screen-time research backs
  // up "one focused task at a time" for ages 3-8. Parents must wait for the
  // current mission to be marked completed before queuing the next one.
  const existingPending = (child.assignments || []).find(
    (a: Assignment) => a.status === "pending"
  );
  if (existingPending) {
    return NextResponse.json(
      {
        error:
          "This child already has a pending mission. Wait until it is completed before assigning a new one.",
        code: "PENDING_MISSION_EXISTS",
        pendingTitle: existingPending.title,
      },
      { status: 409 }
    );
  }

  const newAssignment = {
    module,
    title: title.trim(),
    status: "pending" as const,
    assignedAt: new Date(),
  };

  await Child.findByIdAndUpdate(id, {
    $push: { assignments: newAssignment },
  });

  return NextResponse.json({ success: true, assignment: newAssignment }, { status: 201 });
}
