import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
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
      <header className="max-w-5xl mx-auto flex items-center justify-between mb-8">
        <Link
          href="/child/dashboard"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-black text-[#4D455D] flex items-center gap-3">
            <Trophy className="text-[#FFD93D]" fill="currentColor" />
            My Achievements
          </h1>
          <p className="text-sm font-bold text-[#707070] mt-1">
            {earned.length} of {BADGES.length} badges earned
          </p>
        </div>
        <div className="w-20"></div>
      </header>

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
