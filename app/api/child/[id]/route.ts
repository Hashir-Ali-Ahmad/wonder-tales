import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import { isParentOrAdmin } from "@/lib/auth-helpers";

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

    // Delete all stories belonging to this child
    await Story.deleteMany({ childId: id });

    // Delete the child profile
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
