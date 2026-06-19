"use client";

/**
 * First-run parent onboarding — re-imagined as a four-step "let Wonder
 * introduce your family" flow. The owl is the host: every step opens
 * with a speech-bubble line written from Wonder's perspective, and the
 * mascot's mood shifts to match (waving / reading / thinking /
 * celebrating). Steps:
 *
 *   1. Hello & tour — what WonderTales actually is, three pillars,
 *      "let's set up your family" CTA.
 *   2. Create the first kid (name + username + password + avatar).
 *   3. Pick a first mission for them.
 *   4. Done — call /api/parent/welcome/complete to set onboardedAt
 *      and route to the dashboard.
 *
 * The server gate (app/welcome/page.tsx) already redirects parents
 * who have onboardedAt set away from this route, so this component
 * is guaranteed first-run.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  User,
  Lock,
  Smile,
  ChevronRight,
  CheckCircle2,
  Heart,
  ArrowLeft,
  BookOpen,
  Languages,
  Shield,
  Eye,
  Wand2,
} from "lucide-react";
import axios from "axios";
import { WonderOwl, type OwlMood } from "@/components/Mascot";

const AVATARS = ["🎨", "🚀", "🐱", "🦁", "🦖", "🦄", "⚽", "🍦"];

const SUGGESTED_MISSIONS = [
  {
    module: "alphabets/english",
    label: "Learn English Alphabets A–Z",
    emoji: "🔤",
    accent: "#4D96FF",
  },
  {
    module: "alphabets/urdu",
    label: "Learn Urdu Alphabets",
    emoji: "ا",
    accent: "#7C3AED",
    nastaliq: true,
  },
  {
    module: "numbers",
    label: "Learn Numbers 1–10",
    emoji: "🔢",
    accent: "#059669",
  },
  {
    module: "stories",
    label: "Create your first story",
    emoji: "✨",
    accent: "#E96479",
  },
];

type Step = 1 | 2 | 3 | 4;

export default function ParentWelcome() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [creating, setCreating] = useState(false);
  const [finalising, setFinalising] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [childData, setChildData] = useState({
    name: "",
    username: "",
    password: "",
    avatar: "🎨",
  });
  const [childId, setChildId] = useState<string | null>(null);
  const [mission, setMission] = useState(SUGGESTED_MISSIONS[0].module);

  // Strip body classes left by /child/* visits so they don't dim the
  // wizard with sepia/calm filters during a hot reload.
  useEffect(() => {
    document.body.classList.remove("soft-mode", "calm-mode", "color-blind");
  }, []);

  const submitChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const { data } = await axios.post("/api/child", childData);
      setChildId(data._id);
      setStep(3);
    } catch (e) {
      const axiosErr = e as { response?: { data?: { error?: string } } };
      setError(
        axiosErr.response?.data?.error || "Failed to create child account",
      );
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
    } catch {
      // Non-fatal — the kid is already created; the parent can assign
      // a mission later from the dashboard.
    } finally {
      setCreating(false);
      setStep(4);
    }
  };

  const goToDashboard = async () => {
    setFinalising(true);
    try {
      // Idempotent — server only sets onboardedAt if it wasn't set yet.
      await axios.post("/api/parent/welcome/complete");
    } catch {
      // If this fails the parent's account just stays "unboarded" and
      // the next visit will re-show /welcome. Annoying but not broken.
    }
    router.push("/parent/dashboard");
  };

  const mascotMood: OwlMood =
    step === 1
      ? "waving"
      : step === 2
        ? "reading"
        : step === 3
          ? "thinking"
          : "celebrating";

  const speech =
    step === 1
      ? "Hi! I'm Wonder. I'll show you around."
      : step === 2
        ? `Tell me about your first little adventurer.`
        : `Let's pick the first mission for ${childData.name || "your kid"}.`;

  return (
    <div
      className="min-h-[100dvh] flex items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFFDD0 0%, #FFF4D6 55%, #FFE0E6 100%)",
      }}
    >
      {/* Decorative twinkles in the corners — purely cosmetic, calm-
          mode/reduced-motion auto-stops them via globals.css. */}
      <span
        className="absolute top-10 left-10 wt-twinkle pointer-events-none hidden sm:block"
        aria-hidden
      >
        <Sparkles size={18} className="text-[#FFD93D]" />
      </span>
      <span
        className="absolute bottom-12 right-12 wt-twinkle pointer-events-none hidden sm:block"
        style={{ animationDelay: "1.2s" }}
        aria-hidden
      >
        <Sparkles size={22} className="text-[#E96479]" />
      </span>
      <span
        className="absolute top-1/3 right-16 wt-twinkle pointer-events-none hidden lg:block"
        style={{ animationDelay: "0.6s" }}
        aria-hidden
      >
        <Sparkles size={14} className="text-[#7C3AED]" />
      </span>

      <div className="w-full max-w-lg relative">
        {/* Step indicator — 4 dots, joined by a thin progress rail */}
        <ol
          aria-label="Onboarding progress"
          className="flex items-center justify-center gap-1.5 sm:gap-2 mb-5 sm:mb-7"
        >
          {([1, 2, 3, 4] as Step[]).map((n, i) => (
            <li key={n} className="flex items-center gap-1.5 sm:gap-2">
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-black text-xs sm:text-sm transition-all ${
                  n === step
                    ? "bg-[#E96479] text-white scale-110 shadow-lg shadow-[#E96479]/40"
                    : n < step
                      ? "bg-[#5C8A60] text-white"
                      : "bg-white text-[#A0A0A0] border-2 border-[#E5E5E5]"
                }`}
                aria-current={n === step ? "step" : undefined}
              >
                {n < step ? <CheckCircle2 size={16} /> : n}
              </div>
              {i < 3 && (
                <div
                  className={`w-6 sm:w-8 h-1 rounded-full transition-colors ${
                    n < step ? "bg-[#5C8A60]" : "bg-[#E5E5E5]"
                  }`}
                  aria-hidden
                />
              )}
            </li>
          ))}
        </ol>

        <div className="bg-white rounded-[28px] shadow-2xl border border-white overflow-hidden">
          {/* Mascot header — gradient strip with Wonder + speech bubble */}
          <div
            className="relative px-5 pt-5 pb-3 sm:px-6 sm:pt-6 sm:pb-4 border-b border-[#F4ECDA]"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #FFFBEB 0%, #FFF4D6 60%, #FFE9D6 100%)",
            }}
          >
            <div className="flex items-end gap-3 sm:gap-4">
              <div className="relative flex-shrink-0">
                <div
                  className="absolute inset-0 -m-3 rounded-full wt-aurora opacity-50"
                  aria-hidden
                />
                <div className="relative wt-float-y-slow">
                  <WonderOwl size={68} mood={mascotMood} />
                </div>
              </div>
              <div
                className="relative flex-1 bg-white rounded-2xl rounded-bl-sm px-3 py-2 sm:px-4 sm:py-2.5 shadow-sm border-2 border-[#FFD93D]"
              >
                <p className="text-xs sm:text-sm font-black text-[#3D3548] leading-snug">
                  {speech}
                </p>
              </div>
            </div>
          </div>

          {/* Step content */}
          <div className="p-5 sm:p-7">
            {step === 1 && (
              <StepIntro onContinue={() => setStep(2)} />
            )}

            {step === 2 && (
              <StepCreateChild
                childData={childData}
                setChildData={setChildData}
                creating={creating}
                error={error}
                onBack={() => setStep(1)}
                onSubmit={submitChild}
              />
            )}

            {step === 3 && (
              <StepMission
                childName={childData.name}
                mission={mission}
                setMission={setMission}
                creating={creating}
                onBack={() => setStep(2)}
                onSubmit={submitMission}
                onSkip={() => setStep(4)}
              />
            )}

            {step === 4 && (
              <StepDone
                childName={childData.name}
                finalising={finalising}
                onFinish={goToDashboard}
              />
            )}
          </div>
        </div>

        {/* Footer trust strip — quietly reinforces the brand promise
            without distracting from the step. */}
        <div className="mt-5 flex items-center justify-center gap-4 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-[#707070]">
          <span className="inline-flex items-center gap-1">
            <Shield size={11} className="text-[#5C8A60]" /> COPPA
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye size={11} className="text-[#4D96FF]" /> Eye-safe
          </span>
          <span className="inline-flex items-center gap-1">
            <Languages size={11} className="text-[#E96479]" /> Bilingual
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          STEP 1 — INTRO                            */
/* ------------------------------------------------------------------ */

function StepIntro({ onContinue }: { onContinue: () => void }) {
  return (
    <div>
      <div className="text-center mb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight tracking-tight">
          Welcome to <span className="text-[#E96479]">WonderTales</span>
        </h1>
        <p
          className="mt-2 text-lg sm:text-xl text-[#7C3AED]"
          style={{ fontFamily: "var(--font-nastaliq), serif" }}
          dir="rtl"
          lang="ur"
        >
          خوش آمدید
        </p>
        <p className="mt-3 text-sm sm:text-base font-bold text-[#707070] leading-relaxed max-w-sm mx-auto">
          A bilingual learning adventure built for Pakistani families. Let me
          show you what your kids can do here.
        </p>
      </div>

      {/* Three pillars */}
      <div className="space-y-2.5 mb-6">
        <Pillar
          icon={<BookOpen size={16} />}
          accent="#E96479"
          title="AI stories, written for them"
          body="Pick a theme + hero — Wonder writes a fresh tale every time."
        />
        <Pillar
          icon={<Wand2 size={16} />}
          accent="#7C3AED"
          title="40+ learning modules"
          body="Reading, math, Islamic studies, Pakistan studies, drawing."
        />
        <Pillar
          icon={<Languages size={16} />}
          accent="#059669"
          title="English + اردو, side by side"
          body="Real Nastaliq calligraphy, not transliterated shortcuts."
        />
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="group w-full bg-[#E96479] hover:bg-[#D85368] text-white py-3.5 rounded-2xl font-black text-base sm:text-lg shadow-lg shadow-[#E96479]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        Let&apos;s set up your family
        <ChevronRight
          size={20}
          className="group-hover:translate-x-0.5 transition-transform"
          aria-hidden
        />
      </button>
      <p className="mt-3 text-center text-[11px] font-bold text-[#A0A0A0]">
        Takes about 30 seconds.
      </p>
    </div>
  );
}

function Pillar({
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
    <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAFAFA] border border-[#F0F0F0]">
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
        style={{ backgroundColor: accent }}
        aria-hidden
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-black text-[#3D3548] text-sm leading-tight">
          {title}
        </p>
        <p className="text-xs font-bold text-[#707070] mt-0.5 leading-snug">
          {body}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       STEP 2 — CREATE CHILD                        */
/* ------------------------------------------------------------------ */

function StepCreateChild({
  childData,
  setChildData,
  creating,
  error,
  onBack,
  onSubmit,
}: {
  childData: { name: string; username: string; password: string; avatar: string };
  setChildData: (
    d: { name: string; username: string; password: string; avatar: string },
  ) => void;
  creating: boolean;
  error: string | null;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div>
      <div className="text-center mb-5">
        <h1 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
          Your first kid&apos;s account
        </h1>
        <p className="text-xs sm:text-sm text-[#707070] font-bold mt-1">
          They&apos;ll use this to log in on their own.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3.5">
        <Field
          id="wt-child-name"
          icon={<Smile size={18} />}
          label="Kid's name"
          placeholder="Sara"
          value={childData.name}
          required
          onChange={(v) => setChildData({ ...childData, name: v })}
        />

        <Field
          id="wt-child-username"
          icon={<User size={18} />}
          label="Magical username"
          placeholder="sara_star"
          value={childData.username}
          required
          onChange={(v) =>
            setChildData({
              ...childData,
              username: v.toLowerCase().replace(/\s/g, ""),
            })
          }
        />

        <Field
          id="wt-child-password"
          icon={<Lock size={18} />}
          label="Simple password"
          placeholder="Something easy to remember"
          value={childData.password}
          required
          type="password"
          autoComplete="new-password"
          onChange={(v) => setChildData({ ...childData, password: v })}
        />

        <div>
          <p className="text-[11px] font-black text-[#3D3548] uppercase tracking-[0.18em] mb-2 ml-1">
            Pick an avatar
          </p>
          <div className="grid grid-cols-8 gap-1.5">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setChildData({ ...childData, avatar: a })}
                aria-label={`Avatar ${a}`}
                aria-pressed={childData.avatar === a}
                className={`aspect-square rounded-xl flex items-center justify-center text-xl sm:text-2xl transition-all ${
                  childData.avatar === a
                    ? "bg-[#FFD93D] shadow-md scale-110 ring-2 ring-[#E96479]"
                    : "bg-[#FAFAFA] opacity-65 hover:opacity-100 active:scale-95"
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
            className="flex items-start gap-2 p-3 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl text-xs sm:text-sm font-bold"
          >
            <span className="text-base leading-none mt-0.5">😟</span>
            <span className="flex-1">{error}</span>
          </div>
        )}

        <div className="flex gap-2 sm:gap-3 pt-1">
          <button
            type="button"
            onClick={onBack}
            disabled={creating}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl font-black text-sm text-[#707070] hover:bg-[#F5F5F5] transition-colors flex-shrink-0"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <button
            type="submit"
            disabled={creating}
            className="group flex-1 bg-[#E96479] hover:bg-[#D85368] disabled:opacity-60 text-white py-3 rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-[#E96479]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {creating ? "Creating…" : "Create account"}
            <ChevronRight
              size={18}
              className="group-hover:translate-x-0.5 transition-transform"
              aria-hidden
            />
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  id,
  icon,
  label,
  placeholder,
  value,
  required,
  type = "text",
  autoComplete = "off",
  onChange,
}: {
  id: string;
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  value: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[11px] font-black text-[#3D3548] uppercase tracking-[0.18em] ml-1"
      >
        {label}
      </label>
      <div className="relative mt-1">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-11 pr-3 py-3 bg-[#FFFDD0] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] focus:bg-white outline-none font-bold text-sm text-[#3D3548] placeholder:text-[#A0A0A0] placeholder:font-medium transition-all"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         STEP 3 — MISSION                           */
/* ------------------------------------------------------------------ */

function StepMission({
  childName,
  mission,
  setMission,
  creating,
  onBack,
  onSubmit,
  onSkip,
}: {
  childName: string;
  mission: string;
  setMission: (m: string) => void;
  creating: boolean;
  onBack: () => void;
  onSubmit: () => void;
  onSkip: () => void;
}) {
  return (
    <div>
      <div className="text-center mb-5">
        <h1 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
          Pick their first mission
        </h1>
        <p className="text-xs sm:text-sm text-[#707070] font-bold mt-1">
          <strong className="text-[#3D3548]">{childName}</strong> will see this
          on their dashboard.
        </p>
      </div>

      <div className="space-y-2 mb-5">
        {SUGGESTED_MISSIONS.map((m) => {
          const isActive = mission === m.module;
          return (
            <button
              key={m.module}
              type="button"
              onClick={() => setMission(m.module)}
              aria-pressed={isActive}
              className={`group w-full flex items-center gap-3 rounded-2xl border-2 p-3 sm:p-3.5 text-left transition-all active:scale-[0.99] ${
                isActive
                  ? "text-white shadow-md -translate-y-0.5"
                  : "bg-[#FAFAFA] border-transparent text-[#3D3548] hover:bg-white hover:border-[#E5E5E5]"
              }`}
              style={
                isActive
                  ? { backgroundColor: m.accent, borderColor: m.accent }
                  : undefined
              }
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  isActive ? "bg-white/25 backdrop-blur" : "bg-white"
                }`}
                style={m.nastaliq ? { fontFamily: "var(--font-nastaliq), serif" } : undefined}
              >
                {m.emoji}
              </span>
              <span className="font-black text-sm sm:text-base flex-1 leading-tight">
                {m.label}
              </span>
              {isActive && (
                <CheckCircle2 size={18} className="shrink-0" aria-hidden />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={creating}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl font-black text-sm text-[#707070] hover:bg-[#F5F5F5] transition-colors flex-shrink-0"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          type="button"
          onClick={onSkip}
          disabled={creating}
          className="px-4 py-3 rounded-2xl font-black text-sm text-[#707070] hover:bg-[#F5F5F5] transition-colors"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={creating}
          className="group flex-1 bg-[#E96479] hover:bg-[#D85368] disabled:opacity-60 text-white py-3 rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-[#E96479]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          {creating ? "Assigning…" : "Assign mission"}
          <ChevronRight
            size={18}
            className="group-hover:translate-x-0.5 transition-transform"
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          STEP 4 — DONE                             */
/* ------------------------------------------------------------------ */

function StepDone({
  childName,
  finalising,
  onFinish,
}: {
  childName: string;
  finalising: boolean;
  onFinish: () => void;
}) {
  return (
    <div className="text-center py-3 sm:py-5">
      <div className="relative inline-block mb-3">
        <div
          className="absolute inset-0 -m-6 rounded-full wt-aurora opacity-70"
          aria-hidden
        />
        <div className="relative wt-float-y">
          <WonderOwl size={96} mood="celebrating" />
        </div>
      </div>

      <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight tracking-tight">
        You&apos;re all set!
      </h1>
      <p
        className="mt-1 text-base sm:text-lg text-[#7C3AED]"
        style={{ fontFamily: "var(--font-nastaliq), serif" }}
        dir="rtl"
        lang="ur"
      >
        مبارک ہو
      </p>
      <p className="mt-3 text-sm sm:text-base text-[#3D3548] font-bold max-w-sm mx-auto leading-relaxed">
        <strong className="text-[#E96479]">{childName || "Your kid"}</strong>{" "}
        can now log in with their username and password. You&apos;ll see their
        progress live on your dashboard.
      </p>

      <div className="mt-5 inline-flex items-center gap-1.5 bg-[#FFFDD0] border border-[#FFD93D] rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
        <Heart size={11} className="text-[#E96479] fill-[#E96479]" />
        You won&apos;t see this wizard again
      </div>

      <button
        type="button"
        onClick={onFinish}
        disabled={finalising}
        className="mt-6 group w-full bg-[#E96479] hover:bg-[#D85368] disabled:opacity-60 text-white py-3.5 rounded-2xl font-black text-base sm:text-lg shadow-lg shadow-[#E96479]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        {finalising ? "Opening dashboard…" : "Go to my dashboard"}
        <ChevronRight
          size={20}
          className="group-hover:translate-x-0.5 transition-transform"
          aria-hidden
        />
      </button>
    </div>
  );
}
