import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import BadgeGrid from "@/components/BadgeGrid";
import { BADGES } from "@/lib/badges";

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id);
  if (!child) redirect("/auth/signin");

  const earned: string[] = child.progress?.badges || [];

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="My Achievements"
          subtitle={`${earned.length} of ${BADGES.length} badges earned`}
          icon={<Trophy className="text-[#FFD93D]" fill="currentColor" />}
        />
      </div>

      <div className="max-w-5xl mx-auto">
        <BadgeGrid earned={earned} />
      </div>

      {earned.length === 0 && (
        <div className="max-w-md mx-auto mt-12 text-center">
          <p className="text-lg font-bold text-[#707070]">
            Start learning or create a story to earn your first badge!
          </p>
        </div>
      )}
    </div>
  );
}
