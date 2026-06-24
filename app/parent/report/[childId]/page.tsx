import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { BADGES, getBadgeById } from "@/lib/badges";
import ReportCardView from "./ReportCardView";

/**
 * Monthly parent report card — print-ready A4 landscape summary of a
 * kid's learning month. Pulls XP, level, streak, mastered modules,
 * badges, stars, and an English/Urdu letter breakdown straight from
 * the Child document.
 *
 * Designed for the FYP exhibition demo: judges + parents walk away
 * with a tangible printable artifact showing the app's parent-facing
 * value (oversight + progress visibility) on real paper.
 */
export default async function ParentReportPage({
  params,
}: {
  params: Promise<{ childId: string }>;
}) {
  const { childId } = await params;
  const session = await getServerSession(authOptions);

  if (!session || (session.user.role !== "parent" && session.user.role !== "admin")) {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(childId).lean();
  if (!child) notFound();

  // Authorisation — a parent can only print reports for their OWN
  // kids. Admins are allowed through for support.
  if (
    session.user.role !== "admin" &&
    String((child as { parentId?: unknown }).parentId) !== session.user.id
  ) {
    redirect("/parent/dashboard");
  }

  const c = child as {
    name?: string;
    avatar?: string;
    progress?: {
      xp?: number;
      level?: number;
      badges?: string[];
      stars?: number;
      streak?: {
        current?: number;
        longest?: number;
        shields?: number;
      };
      masteredLetters?: string[];
    };
    learningHistory?: Array<{
      module?: string;
      itemId?: string;
      completedAt?: Date;
    }>;
  };

  const xp = c.progress?.xp || 0;
  const level = c.progress?.level || 1;
  const stars = c.progress?.stars || 0;
  const streakCurrent = c.progress?.streak?.current || 0;
  const streakLongest = c.progress?.streak?.longest || 0;
  const shields = c.progress?.streak?.shields || 0;
  const earnedBadges: string[] = c.progress?.badges || [];
  const masteredLetters: string[] = c.progress?.masteredLetters || [];

  // Bucket mastered glyphs by script. The store mixes English letters
  // ("A"…"z"), Urdu glyphs (Unicode > U+0600), and numerals ("0"…"9").
  // Sorting by codepoint range is faster + safer than a lookup table.
  const englishLetters = masteredLetters.filter((g) => /^[A-Za-z]$/.test(g));
  const urduLetters = masteredLetters.filter((g) =>
    /[؀-ۿ]/.test(g),
  );
  const numbers = masteredLetters.filter((g) => /^[0-9]$/.test(g));

  // Learning history → activity-count bucket per module. The list can
  // run long over months — we only need the top 5 modules by activity
  // for the printable summary.
  const moduleCounts = new Map<string, number>();
  for (const h of c.learningHistory || []) {
    if (!h.module) continue;
    moduleCounts.set(h.module, (moduleCounts.get(h.module) || 0) + 1);
  }
  const topModules = Array.from(moduleCounts.entries())
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([module, count]) => ({ module, count }));

  // Resolve badge metadata for the earned set so the view doesn't need
  // to import the catalogue itself.
  const earnedBadgeDetails = earnedBadges
    .map((id) => getBadgeById(id))
    .filter((b): b is NonNullable<ReturnType<typeof getBadgeById>> => Boolean(b));

  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const issuedDate = now.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <ReportCardView
      kidName={c.name || "Friend"}
      avatar={c.avatar || "🦋"}
      monthLabel={monthLabel}
      issuedDate={issuedDate}
      xp={xp}
      level={level}
      stars={stars}
      streakCurrent={streakCurrent}
      streakLongest={streakLongest}
      shields={shields}
      englishMastered={englishLetters.length}
      urduMastered={urduLetters.length}
      numbersMastered={numbers.length}
      totalMastered={masteredLetters.length}
      earnedBadges={earnedBadgeDetails}
      totalBadges={BADGES.length}
      topModules={topModules}
    />
  );
}
