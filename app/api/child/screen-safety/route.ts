import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

const DEFAULTS = {
  maxSessionMinutes: 45,
  cooldownMinutes: 15,
  bedtimeStart: "20:00",
  bedtimeEnd: "07:00",
  eyeBreakEnabled: true,
  blinkReminderEnabled: true,
  calmMode: false,
  colorBlindMode: false,
  distanceWarningEnabled: false,
  softMode: "auto" as "auto" | "on" | "off",
};

/**
 * GET /api/child/screen-safety
 * Returns the screen-safety config for the logged-in child OR for a
 * specific child owned by the logged-in parent (?childId=...).
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const childIdParam = url.searchParams.get("childId");

  await dbConnect();

  let childId: string | null = null;
  if (session.user.role === "child") {
    childId = session.user.id;
  } else if (childIdParam) {
    const child = await Child.findOne({
      _id: childIdParam,
      parentId: session.user.id,
    }).lean();
    if (!child) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    childId = childIdParam;
  } else {
    return NextResponse.json({ error: "childId required" }, { status: 400 });
  }

  const child = await Child.findById(childId).select("screenSafety").lean() as
    | { screenSafety?: typeof DEFAULTS }
    | null;

  return NextResponse.json({ ...DEFAULTS, ...(child?.screenSafety || {}) });
}

/**
 * PATCH /api/child/screen-safety
 * - Parents update any of their own children's settings (childId required).
 * - Children can toggle their personal sensory prefs (calmMode,
 *   colorBlindMode) on their own profile — handy for the floating
 *   Calm-Mode button in the child header.
 */
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  // Children can toggle their own sensory prefs without specifying childId.
  if (session.user.role === "child") {
    const update: Record<string, unknown> = {};
    if (typeof body?.calmMode === "boolean") {
      update["screenSafety.calmMode"] = body.calmMode;
    }
    if (typeof body?.colorBlindMode === "boolean") {
      update["screenSafety.colorBlindMode"] = body.colorBlindMode;
    }
    if (
      typeof body?.softMode === "string" &&
      ["auto", "on", "off"].includes(body.softMode)
    ) {
      update["screenSafety.softMode"] = body.softMode;
    }
    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "No allowed fields" }, { status: 400 });
    }
    await dbConnect();
    const updated = await Child.findByIdAndUpdate(
      session.user.id,
      { $set: update },
      { new: true }
    );
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, screenSafety: updated.screenSafety });
  }

  if (!body?.childId) {
    return NextResponse.json({ error: "childId required" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (typeof body.maxSessionMinutes === "number" && body.maxSessionMinutes >= 1 && body.maxSessionMinutes <= 240) {
    update["screenSafety.maxSessionMinutes"] = body.maxSessionMinutes;
  }
  if (typeof body.cooldownMinutes === "number" && body.cooldownMinutes >= 1 && body.cooldownMinutes <= 60) {
    update["screenSafety.cooldownMinutes"] = body.cooldownMinutes;
  }
  if (typeof body.bedtimeStart === "string" && /^\d{2}:\d{2}$/.test(body.bedtimeStart)) {
    update["screenSafety.bedtimeStart"] = body.bedtimeStart;
  }
  if (typeof body.bedtimeEnd === "string" && /^\d{2}:\d{2}$/.test(body.bedtimeEnd)) {
    update["screenSafety.bedtimeEnd"] = body.bedtimeEnd;
  }
  if (typeof body.eyeBreakEnabled === "boolean") {
    update["screenSafety.eyeBreakEnabled"] = body.eyeBreakEnabled;
  }
  if (typeof body.blinkReminderEnabled === "boolean") {
    update["screenSafety.blinkReminderEnabled"] = body.blinkReminderEnabled;
  }
  if (typeof body.calmMode === "boolean") {
    update["screenSafety.calmMode"] = body.calmMode;
  }
  if (typeof body.colorBlindMode === "boolean") {
    update["screenSafety.colorBlindMode"] = body.colorBlindMode;
  }
  if (typeof body.distanceWarningEnabled === "boolean") {
    update["screenSafety.distanceWarningEnabled"] = body.distanceWarningEnabled;
  }
  if (
    typeof body.softMode === "string" &&
    ["auto", "on", "off"].includes(body.softMode)
  ) {
    update["screenSafety.softMode"] = body.softMode;
  }

  await dbConnect();
  const updated = await Child.findOneAndUpdate(
    { _id: body.childId, parentId: session.user.id },
    { $set: update },
    { new: true }
  );

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, screenSafety: updated.screenSafety });
}
