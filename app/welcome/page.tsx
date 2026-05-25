"use client";

/**
 * First-run parent onboarding — moved out of /parent/onboard so the
 * ParentShell sidebar + header don't compete with the wizard. This
 * is the first thing a freshly-signed-up parent sees, and it should
 * feel calm and focused, not look like an admin task.
 *
 * Design:
 *   • Single centered column, mobile-first.
 *   • Mascot lives INSIDE the card header (no absolute-positioned
 *     overlay that gets clipped when the form widens).
 *   • Progress dots + step states; auth gate handled in the page so
 *     a non-parent landing here is bounced to /auth/signin.
 *   • Wonder Owl mood shifts per step for emotional pacing.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Sparkles,
  User,
  Lock,
  Smile,
  ChevronRight,
  CheckCircle2,
  Heart,
} from "lucide-react";
import axios from "axios";
import { WonderOwl, type OwlMood } from "@/components/Mascot";

const AVATARS = ["🎨", "🚀", "🐱", "🦁", "🦖", "🦄", "⚽", "🍦"];

const SUGGESTED_MISSIONS = [
  { module: "alphabets/english", label: "Learn English Alphabets A–Z" },
  { module: "alphabets/urdu", label: "Learn Urdu Alphabets" },
  { module: "numbers", label: "Learn Numbers 1–10" },
  { module: "stories", label: "Create your first story" },
];

export default function ParentWelcome() {
  const router = useRouter();
  const { data: session, status } = useSession();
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

  // Auth gate: bounce non-parents back to signin.
  useEffect(() => {
    if (status === "loading") return;
    if (!session || session.user?.role === "child") {
      router.replace("/auth/signin");
    }
  }, [session, status, router]);

  // Defensive cleanup — strip body classes that the kid-portal's
  // SoftMode / PreferencesApplier may have left attached during a
  // previous /child/* visit. If they linger on /welcome they apply a
  // sepia/dim filter that looks like "a dark overlay covers the
  // screen". The components themselves now also clean up on unmount,
  // but this is a belt-and-braces sweep so a page reload while still
  // inheriting a stale class still renders clean.
  useEffect(() => {
    document.body.classList.remove("soft-mode", "calm-mode", "color-blind");
  }, []);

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
      // Non-fatal — let the parent move on.
      setStep(3);
    } finally {
      setCreating(false);
    }
  };

  const mascotMood: OwlMood =
    step === 1 ? "waving" : step === 2 ? "thinking" : "celebrating";

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center">
        <p className="text-[#A0A0A0] animate-pulse">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDD0] via-[#FFF8DC] to-[#FFE9D6] flex items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-md">
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-5 sm:mb-7">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2 sm:gap-3">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-black text-xs sm:text-sm transition-all ${
                  n === step
                    ? "bg-[#E96479] text-white scale-110 shadow-lg"
                    : n < step
                      ? "bg-green-500 text-white"
                      : "bg-white text-[#A0A0A0] border-2 border-[#E5E5E5]"
                }`}
              >
                {n < step ? <CheckCircle2 size={18} /> : n}
              </div>
              {n < 3 && (
                <div
                  className={`w-8 sm:w-10 h-1 rounded-full ${
                    n < step ? "bg-green-500" : "bg-[#E5E5E5]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-[#E5E5E5] overflow-hidden">
          {/* Mascot strip — INSIDE the card so it never gets clipped */}
          <div
            className="relative flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, #FFFBEB 0%, #FFF4D6 100%)",
              borderBottom: "1px solid #F4ECDA",
              padding: "20px 16px 0",
            }}
          >
            <WonderOwl size={88} mood={mascotMood} />
            {/* Speech-bubble label, sm+ only — on phones the mood + step
                progress already tell the parent what's happening. */}
            <div
              className="hidden sm:flex absolute left-4 bottom-3 bg-white rounded-2xl rounded-bl-sm px-3 py-2 shadow-md border-2 border-[#FFD93D] items-center gap-1.5"
              style={{ maxWidth: "55%" }}
            >
              <Sparkles
                size={14}
                className="text-[#D9536C] flex-shrink-0"
                aria-hidden
              />
              <p className="text-[11px] font-black text-[#4D455D] leading-tight">
                {step === 1
                  ? "I'm Wonder — let's get started!"
                  : step === 2
                    ? `Pick a first mission for ${child.name || "your kid"}`
                    : "All set! You're ready."}
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {step === 1 && (
              <>
                <div className="text-center mb-5 sm:mb-6">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#4D455D] mb-1">
                    Welcome to WonderTales!
                  </h1>
                  <p className="text-sm text-[#707070] font-medium">
                    Let&apos;s set up your child&apos;s account.{" "}
                    <span className="whitespace-nowrap">Takes 30 seconds.</span>
                  </p>
                  <a
                    href="/safety"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 bg-[#FFFDD0] border-2 border-[#F5C84B] hover:border-[#D9536C] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest transition-colors"
                  >
                    <Heart size={11} className="text-[#D9536C]" fill="#D9536C" />
                    15 eye-health features included
                  </a>
                </div>

                <form onSubmit={submitChild} className="space-y-4">
                  <div>
                    <label
                      htmlFor="wt-child-name"
                      className="text-[11px] font-bold text-[#707070] uppercase tracking-wider"
                    >
                      Child&apos;s Name
                    </label>
                    <div className="relative mt-1">
                      <Smile
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none"
                        size={18}
                        aria-hidden
                      />
                      <input
                        id="wt-child-name"
                        type="text"
                        required
                        autoComplete="off"
                        placeholder="Sara"
                        value={child.name}
                        onChange={(e) =>
                          setChild({ ...child, name: e.target.value })
                        }
                        className="w-full pl-11 pr-3 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium text-[#3D3548]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="wt-child-username"
                      className="text-[11px] font-bold text-[#707070] uppercase tracking-wider"
                    >
                      Magical Username
                    </label>
                    <div className="relative mt-1">
                      <User
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none"
                        size={18}
                        aria-hidden
                      />
                      <input
                        id="wt-child-username"
                        type="text"
                        required
                        autoComplete="off"
                        placeholder="sara_star"
                        value={child.username}
                        onChange={(e) =>
                          setChild({
                            ...child,
                            username: e.target.value
                              .toLowerCase()
                              .replace(/\s/g, ""),
                          })
                        }
                        className="w-full pl-11 pr-3 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium text-[#3D3548]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="wt-child-password"
                      className="text-[11px] font-bold text-[#707070] uppercase tracking-wider"
                    >
                      Simple Password
                    </label>
                    <div className="relative mt-1">
                      <Lock
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none"
                        size={18}
                        aria-hidden
                      />
                      <input
                        id="wt-child-password"
                        type="password"
                        required
                        autoComplete="new-password"
                        placeholder="Something easy to remember"
                        value={child.password}
                        onChange={(e) =>
                          setChild({ ...child, password: e.target.value })
                        }
                        className="w-full pl-11 pr-3 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium text-[#3D3548]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#707070] uppercase tracking-wider">
                      Pick an Avatar
                    </label>
                    <div className="grid grid-cols-8 gap-1.5 mt-1.5">
                      {AVATARS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => setChild({ ...child, avatar: a })}
                          aria-label={`Avatar ${a}`}
                          aria-pressed={child.avatar === a}
                          className={`aspect-square rounded-xl flex items-center justify-center text-xl sm:text-2xl transition-all ${
                            child.avatar === a
                              ? "bg-[#FFD93D] shadow-md scale-110"
                              : "bg-[#F8F9FA] opacity-60 hover:opacity-100 active:scale-95"
                          }`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={creating}
                    className="w-full bg-[#E96479] hover:bg-[#D85368] text-white py-3.5 rounded-2xl font-black text-base sm:text-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {creating ? "Creating…" : "Create Account"}{" "}
                    <ChevronRight size={20} aria-hidden />
                  </button>
                </form>
              </>
            )}

            {step === 2 && (
              <>
                <div className="text-center mb-5 sm:mb-6">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#4D455D] mb-1">
                    Assign a First Mission
                  </h1>
                  <p className="text-sm text-[#707070] font-medium">
                    Kids love feeling guided. Pick something fun for{" "}
                    <strong className="text-[#4D455D]">{child.name}</strong>.
                  </p>
                </div>

                <div className="space-y-2.5 mb-6">
                  {SUGGESTED_MISSIONS.map((m) => (
                    <button
                      key={m.module}
                      type="button"
                      onClick={() => setMission(m.module)}
                      aria-pressed={mission === m.module}
                      className={`w-full p-3.5 sm:p-4 rounded-2xl border-2 text-left font-bold text-sm transition-all flex items-center gap-2 ${
                        mission === m.module
                          ? "bg-[#FFD93D]/20 border-[#FFD93D] text-[#4D455D] shadow-md"
                          : "bg-[#F8F9FA] border-transparent text-[#707070] hover:border-[#FFD93D]/50"
                      }`}
                    >
                      <Sparkles
                        size={16}
                        className="text-[#E96479] flex-shrink-0"
                        aria-hidden
                      />
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={creating}
                    className="px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-[#F5F5F5] transition-all w-full sm:w-auto"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    onClick={submitMission}
                    disabled={creating}
                    className="flex-1 bg-[#E96479] hover:bg-[#D85368] text-white py-3 rounded-2xl font-black text-base sm:text-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {creating ? "Assigning…" : "Assign Mission"}{" "}
                    <ChevronRight size={20} aria-hidden />
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <div className="text-center py-2 sm:py-4">
                <div className="text-6xl sm:text-7xl mb-4">🎉</div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#4D455D] mb-3">
                  You&apos;re all set!
                </h1>
                <p className="text-sm sm:text-base text-[#707070] font-medium mb-6 sm:mb-8 max-w-xs mx-auto">
                  <strong className="text-[#4D455D]">{child.name}</strong> can
                  now log in with their username and password. You&apos;ll see
                  their progress live on your dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/parent/dashboard")}
                  className="bg-[#E96479] hover:bg-[#D85368] text-white px-8 py-3.5 rounded-2xl font-black text-base sm:text-lg shadow-lg active:scale-95 transition-all w-full sm:w-auto"
                >
                  Go to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
