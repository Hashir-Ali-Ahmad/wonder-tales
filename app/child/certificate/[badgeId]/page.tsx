import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { BADGES, getBadgeById } from "@/lib/badges";
import CertificateView from "./CertificateView";

/**
 * Print-ready certificate of achievement. Server-renders the kid's
 * name, badge metadata, level, XP, and the earned-on date. The page
 * itself is styled for A4 portrait — kids (or parents) can use the
 * browser's "Print → Save as PDF" flow to take a tangible copy home
 * or post on the fridge.
 *
 * Built for FYP exhibition demo-ability: tangible artifacts judges
 * can carry away beat any number of pixels on a screen.
 */
export default async function CertificatePage({
  params,
}: {
  params: Promise<{ badgeId: string }>;
}) {
  const { badgeId } = await params;
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  const badge = getBadgeById(badgeId);
  if (!badge) notFound();

  await dbConnect();
  const child = await Child.findById(session.user.id).lean();
  if (!child) redirect("/auth/signin");

  const earnedBadges: string[] = (child as { progress?: { badges?: string[] } })
    .progress?.badges || [];

  // Gate — kid can only print certs for badges they've actually earned.
  // Anything else, redirect to achievements rather than 404 so they
  // know where to find the unlocked ones.
  if (!earnedBadges.includes(badgeId)) {
    redirect("/child/achievements");
  }

  const xp = (child as { progress?: { xp?: number } }).progress?.xp || 0;
  const level = (child as { progress?: { level?: number } }).progress?.level || 1;
  const kidName = (child as { name?: string }).name || session.user?.name || "Friend";
  const issuedDate = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Sequential certificate number — count earned badges so each cert
  // has a unique ordinal in the kid's collection ("Certificate №3").
  const certIndex = earnedBadges.indexOf(badgeId) + 1;
  const totalCerts = BADGES.length;

  return (
    <CertificateView
      badge={badge}
      kidName={kidName}
      xp={xp}
      level={level}
      issuedDate={issuedDate}
      certIndex={certIndex}
      totalCerts={totalCerts}
    />
  );
}
