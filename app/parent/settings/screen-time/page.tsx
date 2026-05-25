import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Eye, Moon, Coffee, Heart } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import ScreenTimeForm from "./ScreenTimeForm";

export default async function ScreenTimePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const children = await Child.find({ parentId: session.user.id })
    .select("_id name avatar screenSafety")
    .lean();

  const plain = children.map((c: any) => ({
    _id: String(c._id),
    name: c.name,
    avatar: c.avatar || "👶",
    screenSafety: {
      maxSessionMinutes: c.screenSafety?.maxSessionMinutes ?? 45,
      cooldownMinutes: c.screenSafety?.cooldownMinutes ?? 15,
      bedtimeStart: c.screenSafety?.bedtimeStart ?? "20:00",
      bedtimeEnd: c.screenSafety?.bedtimeEnd ?? "07:00",
      eyeBreakEnabled: c.screenSafety?.eyeBreakEnabled ?? true,
      blinkReminderEnabled: c.screenSafety?.blinkReminderEnabled ?? true,
      calmMode: c.screenSafety?.calmMode ?? false,
      colorBlindMode: c.screenSafety?.colorBlindMode ?? false,
      distanceWarningEnabled: c.screenSafety?.distanceWarningEnabled ?? false,
    },
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#2D4356] flex items-center gap-2">
          <Heart className="text-[#D9536C] flex-shrink-0" size={24} />
          Healthy Screen Time
        </h1>
        <p className="text-sm sm:text-base text-[#707070] mt-1">
          Eye-health and screen-time guardrails for your kids. Defaults follow
          AAP and AAO pediatric guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <InfoCard
          icon={<Eye className="text-[#D9536C]" size={20} />}
          title="20-20-20 Rule"
          body="Every 20 minutes the app pauses and asks the child to look ~20 feet away for 20 seconds — recommended by the American Academy of Ophthalmology."
        />
        <InfoCard
          icon={<Coffee className="text-[#D9536C]" size={20} />}
          title="Session Limit"
          body="When the daily active-time cap is reached, the app locks for a cool-down. AAP recommends ≤1h/day for ages 3-5 and ≤2h for 6-8."
        />
        <InfoCard
          icon={<Moon className="text-[#D9536C]" size={20} />}
          title="Bedtime Lock"
          body="Locks the kid portal during sleep hours. Reduces blue-light exposure that disrupts melatonin production."
        />
      </div>

      {plain.length === 0 ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center border-2 border-dashed border-[#E5E5E5]">
          <p className="text-sm sm:text-base text-[#707070] font-bold">
            Add a child profile first to configure screen-time settings.
          </p>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {plain.map((c) => (
            <ScreenTimeForm key={c._id} child={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function InfoCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5E5E5]">
      <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
        {icon}
        <h3 className="font-bold text-[#2D4356] text-sm sm:text-base">{title}</h3>
      </div>
      <p className="text-xs sm:text-sm text-[#707070]">{body}</p>
    </div>
  );
}
