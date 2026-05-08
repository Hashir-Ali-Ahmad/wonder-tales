import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

// Mastery rule for v1: any passing attempt (≥ 1 star — same as `passed`)
// marks a glyph mastered. We aligned mastery with the "passed" gate so
// that whenever the kid sees the "Next" button (only shown on passed),
// the green ✓ also lands on that letter's grid card. Splitting passed
// from mastered confused kids who saw "Next" but no check, so they
// thought tracing didn't count. We can promote stricter "deep mastery"
// (e.g. gold ✓ for 3 sessions ≥ 2 stars) on top of this without
// breaking the schema.
const MASTERY_SESSIONS_REQUIRED = 1;
const MASTERY_MIN_STARS = 1;

interface AttemptDoc {
  attempts: number;
  bestScore: number;
  bestStars: number;
  sessionsAtTwoStars: number;
  lastAt?: Date;
  masteredAt?: Date;
}

/**
 * Map a glyph to the module name that the badge engine + parent
 * dashboard already understand. Digits → "numbers", non-Latin chars →
 * "urdu_alphabet", everything else → "english_alphabet" (covers both
 * uppercase and lowercase since they target the same badge bucket).
 */
function inferLearningModule(glyph: string): string {
  if (/^[0-9]$/.test(glyph)) return "numbers";
  if (/^[A-Za-z]$/.test(glyph)) return "english_alphabet";
  return "urdu_alphabet";
}

/**
 * POST /api/child/learn/trace-attempt
 * Body: { glyph: string, stars: 0..3, score: 0..100 }
 *
 * Records one tracing attempt for the logged-in child. The glyph is
 * marked mastered (`masteredAt` set, glyph added to `masteredLetters[]`)
 * the first time the kid scores ≥ 2 stars. Idempotent on the mastery
 * flag — once mastered, repeated attempts just bump `attempts` / `bestScore`.
 *
 * Implementation note: uses MongoDB's atomic `$set` + `$addToSet`
 * operators in a single update, NOT `child.save()` after in-memory
 * mutation. The save-based approach was silently losing prior writes
 * when consecutive attempts came in (mongoose Map / nested-doc edge case),
 * leaving the grid stuck at 0% progress.
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const glyph = typeof body?.glyph === "string" ? body.glyph : null;
  const stars = Number(body?.stars);
  const score = Number(body?.score);

  if (!glyph || glyph.length > 4 || isNaN(stars) || isNaN(score)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  if (stars < 0 || stars > 3 || score < 0 || score > 100) {
    return NextResponse.json({ error: "Out of range" }, { status: 400 });
  }

  await dbConnect();

  // 1. Read just the fields we need to compute the new attempt state.
  const existing = await Child.findById(session.user.id)
    .select("progress.letterAttempts progress.masteredLetters")
    .lean();
  if (!existing) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  const lean = existing as {
    progress?: {
      letterAttempts?: Record<string, AttemptDoc> | Map<string, AttemptDoc>;
      masteredLetters?: string[];
    };
  };

  // .lean() turns Mongoose Maps into plain objects, so a direct property
  // lookup works either way.
  const attemptsObj =
    (lean.progress?.letterAttempts as Record<string, AttemptDoc>) || {};
  const prev: AttemptDoc =
    attemptsObj[glyph] ?? {
      attempts: 0,
      bestScore: 0,
      bestStars: 0,
      sessionsAtTwoStars: 0,
    };

  const next: AttemptDoc = {
    attempts: prev.attempts + 1,
    bestScore: Math.max(prev.bestScore, score),
    bestStars: Math.max(prev.bestStars, stars),
    sessionsAtTwoStars:
      stars >= MASTERY_MIN_STARS
        ? prev.sessionsAtTwoStars + 1
        : prev.sessionsAtTwoStars,
    lastAt: new Date(),
    masteredAt: prev.masteredAt,
  };

  let justMastered = false;
  if (
    !prev.masteredAt &&
    next.sessionsAtTwoStars >= MASTERY_SESSIONS_REQUIRED
  ) {
    next.masteredAt = new Date();
    justMastered = true;
  }

  // 2. Atomic update — MongoDB-side, can't race with another concurrent
  // attempt on a different glyph.
  const updateOps: Record<string, unknown> = {
    $set: {
      [`progress.letterAttempts.${glyph}`]: next,
    },
  };
  if (next.masteredAt) {
    updateOps.$addToSet = { "progress.masteredLetters": glyph };
  }

  // Tracing was previously invisible to the parent dashboard's "Today"
  // snapshot and to the badge engine — neither read `letterAttempts`
  // (they read `learningHistory`). Push a single entry per *passing*
  // attempt so:
  //   • TodaySnapshot shows "Learned A · english_alphabet" today
  //   • badges-server's uniqueByModule counts each glyph once toward
  //     english_master / urdu_star / number_ninja
  // We deliberately push only on `passed` (not every attempt) so a
  // kid retrying a tough letter doesn't spam 20 entries into the array.
  const passed = stars >= MASTERY_MIN_STARS;
  if (passed) {
    const learningModule = inferLearningModule(glyph);
    updateOps.$push = {
      learningHistory: {
        module: learningModule,
        itemId: glyph,
        score,
        accuracy: score,
        completedAt: new Date(),
      },
    };
  }

  await Child.updateOne({ _id: session.user.id }, updateOps);

  // 3. Read back the canonical mastered list so the client renders
  // exactly what's in the DB (not just what we hoped to write).
  const after = await Child.findById(session.user.id)
    .select("progress.masteredLetters")
    .lean();
  const masteredLetters =
    (after as { progress?: { masteredLetters?: string[] } } | null)?.progress
      ?.masteredLetters ?? [];

  return NextResponse.json({
    success: true,
    glyph,
    attempt: next,
    mastered: !!next.masteredAt,
    justMastered,
    masteredLetters,
  });
}

/**
 * GET /api/child/learn/trace-attempt
 * Returns the kid's current mastery state — used by alphabet/number grids
 * to render the green ✓ on each mastered cell.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const child = await Child.findById(session.user.id)
    .select("progress.letterAttempts progress.masteredLetters")
    .lean();

  type ProgressLean = {
    letterAttempts?: Record<string, unknown>;
    masteredLetters?: string[];
  };
  const progress = (child as { progress?: ProgressLean } | null)?.progress;

  return NextResponse.json({
    masteredLetters: progress?.masteredLetters ?? [],
    letterAttempts: progress?.letterAttempts ?? {},
  });
}
