"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Users, User, ArrowRight } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

export default function SignIn() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"parent" | "child">("parent");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChildLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid username or password");
      } else {
        router.push("/child/dashboard");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-[#FFFDD0] flex items-center justify-center p-4">
      <div className="max-w-sm sm:max-w-md w-full max-h-full bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-[#FFD93D] flex flex-col">
        {/* Compact yellow header with floating owl */}
        <div className="flex-shrink-0 px-5 pt-10 pb-3 sm:pb-4 text-center bg-[#FFD93D] relative">
          <div className="absolute -top-7 left-1/2 -translate-x-1/2">
            <WonderOwl size={64} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#E96479] mt-1">WonderTales</h1>
          <p className="text-[#3D3548] font-medium italic text-xs sm:text-sm">
            Magical stories &amp; learning for kids!
          </p>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
          {/* Tabs */}
          <div className="flex bg-[#F5F5F5] p-1 rounded-2xl mb-4 sm:mb-5">
            <button
              onClick={() => setActiveTab("parent")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-2.5 rounded-xl text-sm transition-all ${
                activeTab === "parent"
                  ? "bg-white text-[#E96479] shadow-sm font-black"
                  : "text-[#707070] hover:text-[#E96479] font-bold"
              }`}
            >
              <Users size={16} />
              Parents
            </button>
            <button
              onClick={() => setActiveTab("child")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-2.5 rounded-xl text-sm transition-all ${
                activeTab === "child"
                  ? "bg-white text-[#E96479] shadow-sm font-black"
                  : "text-[#707070] hover:text-[#E96479] font-bold"
              }`}
            >
              <User size={16} />
              Kids
            </button>
          </div>

          {activeTab === "parent" ? (
            <div>
              <p className="text-[#3D3548] text-xs sm:text-sm text-center mb-4">
                Manage your kids&apos; adventures and view their progress.
              </p>
              <button
                onClick={() => signIn("google", { callbackUrl: "/parent/dashboard" })}
                className="w-full flex items-center justify-center gap-3 bg-white border-2 border-[#E5E5E5] hover:border-[#E96479] text-[#3D3548] py-3 px-4 rounded-2xl transition-all font-black text-sm sm:text-base hover:shadow-lg active:scale-95"
              >
                <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                Continue with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleChildLogin} className="space-y-3">
              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs text-center font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="kid-username" className="block text-xs font-black text-[#3D3548] mb-1.5 ml-1 uppercase tracking-wider">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#707070]">
                    <User size={18} />
                  </div>
                  <input
                    id="kid-username"
                    type="text"
                    placeholder="sarah_star123"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 bg-[#F5F5F5] border-2 border-transparent focus:border-[#FFD93D] focus:bg-white rounded-2xl outline-none transition-all font-medium text-sm sm:text-base"
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="kid-password" className="block text-xs font-black text-[#3D3548] mb-1.5 ml-1 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#707070]">
                    <Lock size={18} />
                  </div>
                  <input
                    id="kid-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 bg-[#F5F5F5] border-2 border-transparent focus:border-[#FFD93D] focus:bg-white rounded-2xl outline-none transition-all font-medium text-sm sm:text-base"
                    required
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E96479] hover:bg-[#D85368] text-white py-3 px-4 rounded-2xl transition-all font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-70 active:scale-95"
              >
                {loading ? (
                  "Let's Go..."
                ) : (
                  <>
                    Magical Login <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-4 pt-3 border-t border-[#F0F0F0] text-center">
            <p className="text-[10px] sm:text-xs text-[#707070]">
              Need help?{" "}
              <a href="#" className="text-[#E96479] font-bold underline">
                Contact support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
