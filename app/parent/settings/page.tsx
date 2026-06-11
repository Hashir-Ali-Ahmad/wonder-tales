import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Settings, User, Mail, Shield } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import PrivacyPanel from "@/components/parent/PrivacyPanel";
import InstallButton from "@/components/InstallButton";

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
    <div className="max-w-3xl mx-auto space-y-5 sm:space-y-8 min-w-0">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#4D455D] flex items-center gap-2">
          <Settings className="text-[#E96479] shrink-0" size={24} />
          Settings
        </h1>
        <p className="text-sm sm:text-base text-[#707070] mt-1">Manage your account and preferences.</p>
      </div>

      {/* Account Info */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
        <h2 className="text-base sm:text-lg font-bold text-[#4D455D] mb-4 sm:mb-6 flex items-center gap-2">
          <User size={18} className="text-[#E96479] shrink-0" />
          Account Information
        </h2>
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-[#FFFDD0] rounded-xl sm:rounded-2xl min-w-0">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#FFD93D] shrink-0">
              <img
                src={session.user?.image || "/api/placeholder/64/64"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-[#4D455D] text-sm sm:text-lg truncate">{session.user?.name || "Parent"}</p>
              <p className="text-xs sm:text-sm text-[#707070] flex items-center gap-1 min-w-0">
                <Mail size={12} className="shrink-0" />
                <span className="truncate">{session.user?.email}</span>
              </p>
            </div>
          </div>
          <div className="p-3 sm:p-4 bg-[#F8F9FA] rounded-xl sm:rounded-2xl">
            <p className="text-[10px] sm:text-xs font-bold text-[#A0A0A0] uppercase tracking-wider mb-1">Account Type</p>
            <p className="text-sm sm:text-base font-bold text-[#4D455D]">Google Account (OAuth)</p>
          </div>
          <div className="p-3 sm:p-4 bg-[#F8F9FA] rounded-xl sm:rounded-2xl">
            <p className="text-[10px] sm:text-xs font-bold text-[#A0A0A0] uppercase tracking-wider mb-1">Role</p>
            <p className="text-sm sm:text-base font-bold text-[#4D455D] capitalize">{session.user.role}</p>
          </div>
        </div>
      </div>

      {/* Install as PWA */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
        <h2 className="text-base sm:text-lg font-bold text-[#4D455D] mb-2">Install WonderTales</h2>
        <p className="text-xs sm:text-sm text-[#707070] mb-4">
          Install the app on your device for full-screen, offline-friendly use.
          Your kid&apos;s sessions stay separate from the browser tabs you have open.
        </p>
        <InstallButton />
      </div>

      {/* Subscription */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] min-w-0">
        <h2 className="text-base sm:text-lg font-bold text-[#4D455D] mb-3 sm:mb-4 flex items-center gap-2">
          <Shield size={18} className="text-[#FFD93D] shrink-0" />
          Subscription Plan
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 bg-[#FFD93D]/10 rounded-xl sm:rounded-2xl border-2 border-[#FFD93D]/30 min-w-0">
          <div className="min-w-0">
            <p className="font-black text-[#4D455D] text-base sm:text-lg">Free Plan</p>
            <p className="text-xs sm:text-sm text-[#707070]">5 AI stories per month, basic modules</p>
          </div>
          <span className="bg-[#FFD93D] text-[#4D455D] px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-black text-xs sm:text-sm self-start sm:self-auto shrink-0">
            Current
          </span>
        </div>
        <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-[#A0A0A0]">
          Premium plans with unlimited stories, books, and cartoons are coming soon.
        </p>
      </div>

      {/* Data & Privacy */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5]">
        <h2 className="text-base sm:text-lg font-bold text-[#4D455D] mb-2">Data & Privacy</h2>
        <p className="text-sm text-[#707070] mb-4 sm:mb-5">
          WonderTales is built for kids — under COPPA and GDPR you have the
          right to export your child&apos;s data and delete it at any time.
        </p>
        <PrivacyPanel kids={childOptions} />
      </div>
    </div>
  );
}
