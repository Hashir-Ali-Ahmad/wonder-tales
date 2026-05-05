import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import SessionLog from "@/models/SessionLog";
import Child from "@/models/Child";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * POST /api/child/session-log
 * Body (child only):
 *   { activeMinutes?: number, breaksTaken?: number, eyeBreaksTaken?: number, sessionsCount?: number }
 * Upserts today's log for the logged-in child. Each numeric field is
 * stored as the absolute max-so-far for that day so duplicate calls are
 * idempotent.
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const date = todayStr();

  await dbConnect();
  const existing = await SessionLog.findOne({
    childId: session.user.id,
    date,
  });

  const next = {
    activeMinutes: Math.max(
      existing?.activeMinutes || 0,
      typeof body.activeMinutes === "number" ? body.activeMinutes : 0
    ),
    breaksTaken: Math.max(
      existing?.breaksTaken || 0,
      typeof body.breaksTaken === "number" ? body.breaksTaken : 0
    ),
    eyeBreaksTaken: Math.max(
      existing?.eyeBreaksTaken || 0,
      typeof body.eyeBreaksTaken === "number" ? body.eyeBreaksTaken : 0
    ),
    sessionsCount: Math.max(
      existing?.sessionsCount || 0,
      typeof body.sessionsCount === "number" ? body.sessionsCount : 0
    ),
  };

  await SessionLog.findOneAndUpdate(
    { childId: session.user.id, date },
    { $set: next },
    { upsert: true, new: true }
  );

  return NextResponse.json({ success: true, ...next });
}

/**
 * GET /api/child/session-log?childId=...&days=7
 * Parent-only — returns the last N days of logs for one of their kids,
 * filling missing days with zeros so the UI can render a clean bar chart.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role === "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const childId = url.searchParams.get("childId");
  const days = Math.max(
    1,
    Math.min(parseInt(url.searchParams.get("days") || "7", 10), 30)
  );
  if (!childId) {
    return NextResponse.json({ error: "childId required" }, { status: 400 });
  }

  await dbConnect();
  const owned = await Child.exists({ _id: childId, parentId: session.user.id });
  if (!owned) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const today = new Date();
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }

  const logs = await SessionLog.find({
    childId,
    date: { $in: dates },
  }).lean();

  const byDate = new Map<string, any>(
    logs.map((l: any) => [l.date, l])
  );

  const series = dates.map((d) => {
    const l = byDate.get(d);
    return {
      date: d,
      activeMinutes: l?.activeMinutes || 0,
      breaksTaken: l?.breaksTaken || 0,
      eyeBreaksTaken: l?.eyeBreaksTaken || 0,
      sessionsCount: l?.sessionsCount || 0,
    };
  });

  return NextResponse.json({ series });
}
