import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Eye, Moon, Coffee, Heart, Shield } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import ScreenTimeForm from "./ScreenTimeForm";
import ParentPageHero from "@/components/parent/ParentPageHero";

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
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <ParentPageHero
        eyebrow={
          <>
            <Heart size={11} fill="currentColor" /> AAP &amp; AAO
          </>
        }
        title="Healthy"
        accent="Screen Time"
        urdu="آنکھوں کا تحفظ"
        description="Eye-health and screen-time guardrails for every child. Defaults follow pediatric guidance from the AAP and AAO."
        gradient="linear-gradient(135deg, #5C3F4A 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-white">
            <span className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center shrink-0">
              <Shield size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                On by default
              </p>
              <p className="font-black text-base sm:text-lg leading-tight">
                15 features
              </p>
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <InfoCard
          icon={<Eye size={18} />}
          accent="#4D96FF"
          title="20-20-20 Rule"
          body="Every 20 minutes the app pauses and asks the child to look ~20 feet away for 20 seconds — recommended by the American Academy of Ophthalmology."
        />
        <InfoCard
          icon={<Coffee size={18} />}
          accent="#FFD93D"
          title="Session Limit"
          body="When the daily active-time cap is reached, the app locks for a cool-down. AAP recommends ≤1h/day for ages 3-5 and ≤2h for 6-8."
        />
        <InfoCard
          icon={<Moon size={18} />}
          accent="#7C3AED"
          title="Bedtime Lock"
          body="Locks the kid portal during sleep hours. Reduces blue-light exposure that disrupts melatonin production."
        />
      </div>

      {plain.length === 0 ? (
        <div className="wt-card relative overflow-hidden border-dashed p-6 sm:p-12 text-center">
          <p className="text-sm sm:text-base font-black text-white">
            Add a child profile first
          </p>
          <p className="text-xs sm:text-sm font-bold text-white/65 mt-1">
            Screen-time settings need a kid to apply to.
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
  accent,
  title,
  body,
}: {
  icon: React.ReactNode;
  accent: string;
  title: string;
  body: string;
}) {
  return (
    <div
      className="wt-card relative overflow-hidden p-4 sm:p-5"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(77,69,93,0.55) 0%, ${accent}25 100%)`,
      }}
    >
      <span
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: accent }}
        aria-hidden
      />
      <div className="flex items-center gap-2.5 mb-2">
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: `${accent}30`,
            color: accent,
            border: `1px solid ${accent}50`,
          }}
        >
          {icon}
        </span>
        <h3 className="font-black text-white text-sm sm:text-base">
          {title}
        </h3>
      </div>
      <p className="text-xs sm:text-sm font-bold text-white/65 leading-relaxed">
        {body}
      </p>
    </div>
  );
}
