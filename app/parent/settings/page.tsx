import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Settings, User, Mail, Shield, Sparkles } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import PrivacyPanel from "@/components/parent/PrivacyPanel";
import InstallButton from "@/components/InstallButton";
import ParentPageHero from "@/components/parent/ParentPageHero";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  await dbConnect();
  const kids = await Child.find({ parentId: session.user.id })
    .select("_id name avatar")
    .lean();
  const childOptions = kids.map((c) => ({
    _id: String(c._id),
    name: c.name,
    avatar: c.avatar,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <ParentPageHero
        eyebrow={
          <>
            <Settings size={11} /> Account &amp; privacy
          </>
        }
        title="Account"
        accent="Settings"
        urdu="ترتیبات اور رازداری"
        description="Manage your sign-in, plan, and data-export controls. Everything is yours — no ads, no tracking, no selling."
        gradient="linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-white">
            <span className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center shrink-0">
              <Shield size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                Plan
              </p>
              <p className="font-black text-base sm:text-lg leading-tight">
                Free
              </p>
            </div>
          </div>
        }
      />

      {/* Account Info */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8 min-w-0">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#E96479]"
          aria-hidden
        />
        <h2 className="text-base sm:text-lg font-black text-white mb-4 sm:mb-6 flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#E96479]/25 text-[#FF8FA5] flex items-center justify-center shrink-0 border border-[#E96479]/40">
            <User size={18} />
          </span>
          Account Information
        </h2>
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white/10 border border-white/10 rounded-2xl min-w-0">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#FFD93D] shrink-0">
              <img
                src={session.user?.image || "/api/placeholder/64/64"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-black text-white text-sm sm:text-lg truncate">
                {session.user?.name || "Parent"}
              </p>
              <p className="text-xs sm:text-sm font-bold text-white/65 flex items-center gap-1 min-w-0 mt-0.5">
                <Mail size={12} className="shrink-0" />
                <span className="truncate">{session.user?.email}</span>
              </p>
            </div>
          </div>
          <div className="p-3 sm:p-4 bg-white/8 border border-white/10 rounded-2xl">
            <p className="text-[10px] sm:text-xs font-black text-white/45 uppercase tracking-[0.18em] mb-1">
              Account Type
            </p>
            <p className="text-sm sm:text-base font-black text-white">
              Google Account (OAuth)
            </p>
          </div>
          <div className="p-3 sm:p-4 bg-white/8 border border-white/10 rounded-2xl">
            <p className="text-[10px] sm:text-xs font-black text-white/45 uppercase tracking-[0.18em] mb-1">
              Role
            </p>
            <p className="text-sm sm:text-base font-black text-white capitalize">
              {session.user.role}
            </p>
          </div>
        </div>
      </div>

      {/* Install as PWA */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8 min-w-0">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#4D96FF]"
          aria-hidden
        />
        <h2 className="text-base sm:text-lg font-black text-white mb-2 flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#4D96FF]/25 text-[#A8C8FF] flex items-center justify-center shrink-0 border border-[#4D96FF]/40">
            <Sparkles size={18} />
          </span>
          Install WonderTales
        </h2>
        <p className="text-xs sm:text-sm font-bold text-white/65 mb-4 leading-relaxed">
          Install the app on your device for full-screen, offline-friendly use.
          Your kid&apos;s sessions stay separate from the browser tabs you have
          open.
        </p>
        <InstallButton />
      </div>

      {/* Subscription */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8 min-w-0">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD93D]"
          aria-hidden
        />
        <h2 className="text-base sm:text-lg font-black text-white mb-3 sm:mb-4 flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#FFD93D]/25 text-[#FFD93D] flex items-center justify-center shrink-0 border border-[#FFD93D]/30">
            <Shield size={18} />
          </span>
          Subscription Plan
        </h2>
        <div
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 rounded-2xl min-w-0"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(255, 217, 61, 0.18) 0%, rgba(255, 159, 102, 0.15) 100%)",
            border: "1px solid rgba(255, 217, 61, 0.40)",
          }}
        >
          <div className="min-w-0">
            <p className="font-black text-white text-base sm:text-lg">
              Free Plan
            </p>
            <p className="text-xs sm:text-sm font-bold text-white/65">
              5 AI stories per month, basic modules
            </p>
          </div>
          <span className="bg-[#FFD93D] text-[#2D2740] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm self-start sm:self-auto shrink-0 shadow-sm">
            Current
          </span>
        </div>
        <p className="mt-3 sm:mt-4 text-xs sm:text-sm font-bold text-white/45">
          Premium plans with unlimited stories, books, and cartoons are coming
          soon.
        </p>
      </div>

      {/* Data & Privacy */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#7C3AED]"
          aria-hidden
        />
        <h2 className="text-base sm:text-lg font-black text-white mb-2 flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#7C3AED]/25 text-[#C9B0FF] flex items-center justify-center shrink-0 border border-[#7C3AED]/40">
            <Shield size={18} />
          </span>
          Data &amp; Privacy
        </h2>
        <p className="text-sm font-bold text-white/65 mb-4 sm:mb-5 leading-relaxed">
          WonderTales is built for kids — under COPPA and GDPR you have the
          right to export your child&apos;s data and delete it at any time.
        </p>
        <PrivacyPanel kids={childOptions} />
      </div>
    </div>
  );
}
