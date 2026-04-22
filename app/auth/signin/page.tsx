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
    <div className="min-h-screen bg-[#FDF9F0] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-[#FFD93D]">
        <div className="p-8 text-center bg-[#FFD93D] relative">
          <div className="absolute -top-8 left-1/2 -translate-x-1/2">
            <WonderOwl size={80} />
          </div>
          <h1 className="text-4xl font-bold text-[#E96479] mb-2 mt-10">WonderTales</h1>
          <p className="text-[#4D455D] font-medium italic">Magical stories and learning for kids!</p>
        </div>

        <div className="p-8">
          <div className="flex bg-[#F5F5F5] p-1 rounded-2xl mb-8">
            <button
              onClick={() => setActiveTab("parent")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                activeTab === "parent"
                  ? "bg-white text-[#E96479] shadow-sm font-bold"
                  : "text-[#707070] hover:text-[#E96479]"
              }`}
            >
              <Users size={18} />
              Parents
            </button>
            <button
              onClick={() => setActiveTab("child")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${
                activeTab === "child"
                  ? "bg-white text-[#E96479] shadow-sm font-bold"
                  : "text-[#707070] hover:text-[#E96479]"
              }`}
            >
              <User size={18} />
              Kids
            </button>
          </div>

          {activeTab === "parent" ? (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <p className="text-[#4D455D] mb-4">
                  Welcome back! Manage your kids adventures and view their progress.
                </p>
                <button
                  onClick={() => signIn("google", { callbackUrl: "/parent/dashboard" })}
                  className="w-full flex items-center justify-center gap-3 bg-white border-2 border-[#E5E5E5] hover:border-[#E96479] text-[#4D455D] py-4 px-6 rounded-2xl transition-all font-bold text-lg hover:shadow-lg active:scale-95"
                >
                  <img src="https://www.google.com/favicon.ico" className="w-6 h-6" alt="Google" />
                  Continue with Google
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleChildLogin} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm text-center font-medium">
                  {error}
                </div>
              )}
              
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#707070]">
                  <User size={20} />
                </div>
                <input
                  type="text"
                  placeholder="Your Kid Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-[#F5F5F5] border-2 border-transparent focus:border-[#FFD93D] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                  required
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#707070]">
                  <Lock size={20} />
                </div>
                <input
                  type="password"
                  placeholder="Your Kid Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-[#F5F5F5] border-2 border-transparent focus:border-[#FFD93D] focus:bg-white rounded-2xl outline-none transition-all font-medium"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#E96479] hover:bg-[#D85368] text-white py-4 px-6 rounded-2xl transition-all font-bold text-xl flex items-center justify-center gap-2 shadow-lg shadow-red-200 hover:shadow-red-300 disabled:opacity-70 active:scale-95"
              >
                {loading ? "Let's Go..." : (
                  <>
                    Magical Login <ArrowRight size={22} />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-[#F0F0F0] text-center">
            <p className="text-sm text-[#707070]">
              Need help? <a href="#" className="text-[#E96479] font-bold underline">Contact support</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
