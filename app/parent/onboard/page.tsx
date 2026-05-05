"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, User, Lock, Smile, ChevronRight, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { WonderOwl, type OwlMood } from "@/components/Mascot";
import AmbientBackground from "@/components/AmbientBackground";

const AVATARS = ["🎨", "🚀", "🐱", "🦁", "🦖", "🦄", "⚽", "🍦"];

const SUGGESTED_MISSIONS = [
  { module: "alphabets/english", label: "Learn English Alphabets A-Z" },
  { module: "alphabets/urdu", label: "Learn Urdu Alphabets" },
  { module: "numbers", label: "Learn Numbers 1-10" },
  { module: "stories", label: "Create your first story" },
];

export default function ParentOnboarding() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [child, setChild] = useState({
    name: "",
    username: "",
    password: "",
    avatar: "🎨",
  });
  const [childId, setChildId] = useState<string | null>(null);
  const [mission, setMission] = useState(SUGGESTED_MISSIONS[0].module);

  const submitChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const { data } = await axios.post("/api/child", child);
      setChildId(data._id);
      setStep(2);
    } catch (e) {
      const axiosErr = e as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to create child account");
    } finally {
      setCreating(false);
    }
  };

  const submitMission = async () => {
    if (!childId) return;
    setCreating(true);
    try {
      const suggested = SUGGESTED_MISSIONS.find((m) => m.module === mission);
      await axios.post(`/api/child/${childId}/assignments`, {
        module: mission,
        title: suggested?.label || "First mission",
      });
      setStep(3);
    } catch {
      // Non-fatal: we let the parent move on even if assignment fails.
      setStep(3);
    } finally {
      setCreating(false);
    }
  };

  const mascotMood: OwlMood = step === 1 ? "waving" : step === 2 ? "thinking" : "celebrating";
  const mascotMessage =
    step === 1
      ? "Hi! I'm Wonder — let's set up your child's account!"
      : step === 2
      ? "Great! Pick a first mission so they know what to try."
      : "All done! You're ready to watch them learn.";

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12 flex items-center justify-center relative overflow-hidden">
      <AmbientBackground variant="stars" density="low" />

      {/* Mascot companion (left side on desktop) */}
      <div className="hidden md:block absolute left-8 bottom-20 z-10 pointer-events-none">
        <div className="flex items-end gap-3">
          <WonderOwl size={120} mood={mascotMood} />
          <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-xl border-2 border-[#FFD93D] max-w-[220px] mb-6">
            <p className="text-sm font-bold text-[#4D455D]">{mascotMessage}</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl w-full relative z-10">
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-4">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all ${
                  n === step
                    ? "bg-[#E96479] text-white scale-110 shadow-lg"
                    : n < step
                    ? "bg-green-500 text-white"
                    : "bg-white text-[#A0A0A0] border-2 border-[#E5E5E5]"
                }`}
              >
                {n < step ? <CheckCircle2 size={20} /> : n}
              </div>
              {n < 3 && (
                <div
                  className={`w-12 h-1 rounded-full ${
                    n < step ? "bg-green-500" : "bg-[#E5E5E5]"
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white p-10 md:p-14 rounded-[40px] shadow-xl border border-[#E5E5E5]">
          {step === 1 && (
            <>
              <div className="text-center mb-8">
                <div className="text-6xl mb-4">👋</div>
                <h1 className="text-3xl font-black text-[#4D455D] mb-2">
                  Welcome to WonderTales!
                </h1>
                <p className="text-[#707070] font-medium">
                  Let&apos;s set up your first child&apos;s account. Takes 30 seconds.
                </p>
                <a
                  href="/safety"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-4 bg-[#FDF9F0] border-2 border-[#F5C84B] hover:border-[#D9536C] text-[#3D3548] px-3 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest transition-colors"
                >
                  <span className="text-[#D9536C]">♥</span>
                  15 eye-health features included
                </a>
              </div>

              <form onSubmit={submitChild} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                    Child&apos;s Name
                  </label>
                  <div className="relative mt-1">
                    <Smile className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                    <input
                      type="text"
                      required
                      placeholder="Sara"
                      value={child.name}
                      onChange={(e) => setChild({ ...child, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                    Magical Username
                  </label>
                  <div className="relative mt-1">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                    <input
                      type="text"
                      required
                      placeholder="sara_star"
                      value={child.username}
                      onChange={(e) =>
                        setChild({ ...child, username: e.target.value.toLowerCase().replace(/\s/g, "") })
                      }
                      className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                    Simple Password
                  </label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                    <input
                      type="password"
                      required
                      placeholder="Something easy to remember"
                      value={child.password}
                      onChange={(e) => setChild({ ...child, password: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                    Pick an Avatar
                  </label>
                  <div className="flex gap-2 mt-2">
                    {AVATARS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setChild({ ...child, avatar: a })}
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                          child.avatar === a
                            ? "bg-[#FFD93D] shadow-md scale-110"
                            : "bg-[#F8F9FA] opacity-50 hover:opacity-100"
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-[#E96479] text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:scale-105 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? "Creating..." : "Create Account"} <ChevronRight size={20} />
                </button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <div className="text-center mb-8">
                <div className="text-6xl mb-4">🎯</div>
                <h1 className="text-3xl font-black text-[#4D455D] mb-2">
                  Assign a First Mission
                </h1>
                <p className="text-[#707070] font-medium">
                  Kids love feeling guided. Pick something fun for {child.name} to try.
                </p>
              </div>

              <div className="space-y-3 mb-8">
                {SUGGESTED_MISSIONS.map((m) => (
                  <button
                    key={m.module}
                    onClick={() => setMission(m.module)}
                    className={`w-full p-4 rounded-2xl border-4 text-left font-bold transition-all ${
                      mission === m.module
                        ? "bg-[#FFD93D]/20 border-[#FFD93D] text-[#4D455D] shadow-md"
                        : "bg-[#F8F9FA] border-transparent text-[#707070] hover:border-[#FFD93D]/50"
                    }`}
                  >
                    <Sparkles size={16} className="inline mr-2 text-[#E96479]" />
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(3)}
                  disabled={creating}
                  className="px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-[#F5F5F5] transition-all"
                >
                  Skip
                </button>
                <button
                  onClick={submitMission}
                  disabled={creating}
                  className="flex-1 bg-[#E96479] text-white py-3 rounded-2xl font-black text-lg shadow-lg hover:scale-105 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? "Assigning..." : "Assign Mission"} <ChevronRight size={20} />
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="text-center">
              <div className="text-7xl mb-6">🎉</div>
              <h1 className="text-3xl font-black text-[#4D455D] mb-4">
                You&apos;re all set!
              </h1>
              <p className="text-[#707070] font-medium mb-8">
                {child.name} can now log in with their username and password.
                You&apos;ll see their progress live on your dashboard.
              </p>
              <button
                onClick={() => router.push("/parent/dashboard")}
                className="bg-[#E96479] text-white px-10 py-4 rounded-2xl font-black text-lg shadow-lg hover:scale-105 transition-transform active:scale-95"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
