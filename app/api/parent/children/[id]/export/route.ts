import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import ReadHistory from "@/models/ReadHistory";
import WatchHistory from "@/models/WatchHistory";
import SessionLog from "@/models/SessionLog";

/**
 * GET /api/parent/children/[id]/export
 * Returns a JSON dump of every record we hold for one child — profile,
 * progress, learning history, stories, read/watch history, session logs.
 * Sensitive fields (password hash) are stripped. The browser will download
 * it as a file because we set Content-Disposition: attachment.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role === "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await dbConnect();
  const child = await Child.findOne({ _id: id, parentId: session.user.id }).lean();
  if (!child) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [stories, reads, watches, sessions] = await Promise.all([
    Story.find({ childId: id }).lean(),
    ReadHistory.find({ childId: id }).lean(),
    WatchHistory.find({ childId: id }).lean(),
    SessionLog.find({ childId: id }).lean(),
  ]);

  // Strip password hash before exporting — never give it back.
  const childRecord = child as Record<string, unknown>;
  delete childRecord.password;

  const payload = {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    child: childRecord,
    stories,
    readHistory: reads,
    watchHistory: watches,
    sessionLogs: sessions,
  };

  const fileName = `wondertales-export-${(child as { name?: string }).name || "child"}-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${fileName.replace(/[^\w\-.]/g, "_")}"`,
    },
  });
}
