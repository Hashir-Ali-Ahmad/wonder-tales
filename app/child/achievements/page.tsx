import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import BadgeGrid from "@/components/BadgeGrid";
import { BADGES } from "@/lib/badges";
import PremiumHero from "@/components/premium/PremiumHero";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const child = await Child.findById(session.user.id);
  if (!child) redirect("/auth/signin");

  const earned: string[] = child.progress?.badges || [];
  const pct = Math.round((earned.length / BADGES.length) * 100);

  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="achievements" density="medium" />

      <div className="max-w-5xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Trophy Hall"
          title="My Achievements"
          subtitle={`${earned.length} of ${BADGES.length} badges earned · ${pct}% complete`}
          gradient="linear-gradient(135deg, #FFD93D 0%, #FFB347 50%, #E96479 100%)"
          mascot="proud"
        />

        {/* Progress meter */}
        <div className="mt-6 mb-8">
          <div
            className="h-3 sm:h-4 rounded-full relative overflow-hidden border border-white/60"
            style={{
              background: "rgba(244, 236, 218, 0.5)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
            }}
          >
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #E96479 100%)",
                boxShadow: "0 0 12px rgba(233, 100, 121, 0.5)",
              }}
            />
          </div>
        </div>

        <BadgeGrid earned={earned} />

        {earned.length === 0 && (
          <div className="max-w-md mx-auto mt-10 text-center">
            <p className="text-base sm:text-lg font-bold text-[#707070]">
              Start learning, take a quiz, or create a story to earn your first
              badge!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
