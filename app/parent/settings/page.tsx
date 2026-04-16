import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Settings, User, Mail, Shield } from "lucide-react";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "parent") {
    redirect("/auth/signin");
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#4D455D] flex items-center gap-2">
          <Settings className="text-[#E96479]" size={28} />
          Settings
        </h1>
        <p className="text-[#707070] mt-1">Manage your account and preferences.</p>
      </div>

      {/* Account Info */}
      <div className="bg-white p-8 rounded-3xl border border-[#E5E5E5]">
        <h2 className="text-lg font-bold text-[#4D455D] mb-6 flex items-center gap-2">
          <User size={20} className="text-[#E96479]" />
          Account Information
        </h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-[#FDF9F0] rounded-2xl">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FFD93D]">
              <img
                src={session.user?.image || "/api/placeholder/64/64"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="font-bold text-[#4D455D] text-lg">{session.user?.name || "Parent"}</p>
              <p className="text-sm text-[#707070] flex items-center gap-1">
                <Mail size={14} />
                {session.user?.email}
              </p>
            </div>
          </div>
          <div className="p-4 bg-[#F8F9FA] rounded-2xl">
            <p className="text-xs font-bold text-[#A0A0A0] uppercase tracking-wider mb-1">Account Type</p>
            <p className="font-bold text-[#4D455D]">Google Account (OAuth)</p>
          </div>
          <div className="p-4 bg-[#F8F9FA] rounded-2xl">
            <p className="text-xs font-bold text-[#A0A0A0] uppercase tracking-wider mb-1">Role</p>
            <p className="font-bold text-[#4D455D] capitalize">{session.user.role}</p>
          </div>
        </div>
      </div>

      {/* Subscription */}
      <div className="bg-white p-8 rounded-3xl border border-[#E5E5E5]">
        <h2 className="text-lg font-bold text-[#4D455D] mb-4 flex items-center gap-2">
          <Shield size={20} className="text-[#FFD93D]" />
          Subscription Plan
        </h2>
        <div className="flex items-center justify-between p-4 bg-[#FFD93D]/10 rounded-2xl border-2 border-[#FFD93D]/30">
          <div>
            <p className="font-black text-[#4D455D] text-lg">Free Plan</p>
            <p className="text-sm text-[#707070]">5 AI stories per month, basic modules</p>
          </div>
          <span className="bg-[#FFD93D] text-[#4D455D] px-4 py-2 rounded-xl font-black text-sm">
            Current
          </span>
        </div>
        <p className="mt-4 text-sm text-[#A0A0A0]">
          Premium plans with unlimited stories, books, and cartoons are coming soon.
        </p>
      </div>

      {/* Data & Privacy */}
      <div className="bg-white p-8 rounded-3xl border border-[#E5E5E5]">
        <h2 className="text-lg font-bold text-[#4D455D] mb-4">Data & Privacy</h2>
        <p className="text-sm text-[#707070] mb-4">
          WonderTales takes your family&apos;s privacy seriously. All child data is stored
          securely and is only accessible by you.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            disabled
            className="px-4 py-2 bg-[#F8F9FA] text-[#707070] rounded-xl font-bold text-sm border-2 border-[#E5E5E5] opacity-60 cursor-not-allowed"
          >
            Export Data (Coming Soon)
          </button>
          <button
            disabled
            className="px-4 py-2 bg-red-50 text-red-400 rounded-xl font-bold text-sm border-2 border-red-100 opacity-60 cursor-not-allowed"
          >
            Delete Account (Coming Soon)
          </button>
        </div>
      </div>
    </div>
  );
}
