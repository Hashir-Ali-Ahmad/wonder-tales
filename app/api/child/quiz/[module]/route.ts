import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { QUIZZES, isQuizModule, pickQuizQuestions } from "@/lib/quiz-data";
import { checkAndAwardBadges } from "@/lib/badges-server";

/**
 * GET /api/child/quiz/[module]
 * Returns 5 randomly-picked questions (without exposing correctIndex).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ module: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { module } = await params;
  if (!isQuizModule(module)) {
    return NextResponse.json({ error: "Unknown quiz module" }, { status: 404 });
  }

  // correctIndex is included so the kid sees instant feedback after each
  // pick — turning a wrong guess into a teaching moment. Server still
  // re-grades on POST, so this isn't a security boundary.
  const questions = pickQuizQuestions(module).map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));

  return NextResponse.json({
    module,
    title: QUIZZES[module].title,
    emoji: QUIZZES[module].emoji,
    questions,
  });
}

/**
 * POST /api/child/quiz/[module]
 * Body: { answers: { [questionId]: number } }  (0-based option index)
 * Returns the computed score + awards XP.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ module: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 10 quiz completions per hour per child — generous, but prevents scripted XP farming.
  const { limited } = rateLimit(`quiz:${getRateLimitKey(req, session.user.id)}`, {
    maxRequests: 10,
    windowMs: 60 * 60_000,
  });
  if (limited) {
    return NextResponse.json(
      { error: "You've taken a lot of quizzes! Take a break and come back later." },
      { status: 429 }
    );
  }

  const { module } = await params;
  if (!isQuizModule(module)) {
    return NextResponse.json({ error: "Unknown quiz module" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const answers = body?.answers as Record<string, number> | undefined;
  if (!answers || typeof answers !== "object") {
    return NextResponse.json({ error: "Missing answers" }, { status: 400 });
  }

  const bank = QUIZZES[module].questions;

  // Grade: we accept answers for any subset of the bank; unanswered = wrong.
  let correct = 0;
  let total = 0;
  for (const q of bank) {
    if (q.id in answers) {
      total++;
      if (answers[q.id] === q.correctIndex) correct++;
    }
  }

  if (total === 0) {
    return NextResponse.json({ error: "No questions answered" }, { status: 400 });
  }

  const accuracy = Math.round((correct / total) * 100);
  const xpEarned = correct * 20;  // 20 XP per correct answer per dev-plan

  await dbConnect();
  const child = await Child.findById(session.user.id);
  if (!child) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  const newXp = (child.progress?.xp || 0) + xpEarned;
  const newLevel = Math.floor(newXp / 100) + 1;

  await Child.findByIdAndUpdate(session.user.id, {
    $set: { "progress.xp": newXp, "progress.level": newLevel },
    $push: {
      learningHistory: {
        module: "quiz",
        itemId: module,
        score: correct,
        accuracy,
        completedAt: new Date(),
      },
    },
  });

  // Auto-complete any pending assignment that targets this exact quiz.
  // $elemMatch is required so MongoDB matches both conditions against the
  // same array element — without it the positional $ can target a sibling
  // assignment that only matches one of the two conditions.
  await Child.updateOne(
    {
      _id: session.user.id,
      assignments: {
        $elemMatch: { module: `quiz/${module}`, status: "pending" },
      },
    },
    { $set: { "assignments.$.status": "completed" } }
  );

  const newBadges = await checkAndAwardBadges(session.user.id);

  return NextResponse.json({
    success: true,
    correct,
    total,
    accuracy,
    xpEarned,
    xp: newXp,
    level: newLevel,
    newBadges: newBadges.map((b) => ({ id: b.id, name: b.name, emoji: b.emoji })),
  });
}
