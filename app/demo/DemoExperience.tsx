"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Star,
  BookOpen,
  Library,
  Film,
  Gamepad2,
  Palette,
  Trophy,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Printer,
  Flame,
  Shield,
  PlayCircle,
  Wand2,
  Volume2,
  Map,
  RotateCcw,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

/**
 * Multi-activity demo. Each screen is a self-contained mini-experience
 * that judges (or any visitor) can poke without signing up:
 *   - dashboard   — landing pad with activity tiles + greeting
 *   - quiz        — 3-question bilingual quiz → certificate
 *   - alphabet    — tap letters to hear them spoken (browser TTS)
 *   - story       — sample bilingual story page with read-aloud
 *   - pakistan    — interactive provinces card with facts
 *   - certificate — A4 landscape printable cert with the kid's score
 */
type Screen =
  | "dashboard"
  | "quiz"
  | "alphabet"
  | "story"
  | "pakistan"
  | "certificate";

const DEMO_KID = {
  name: "Ayesha",
  avatar: "🦋",
  level: 7,
  xp: 240,
  streak: 5,
  shields: 2,
  earnedBadges: 3,
  totalBadges: 8,
};

interface DemoQ {
  id: string;
  prompt: string;
  promptUrdu?: string;
  emoji: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ: DemoQ[] = [
  {
    id: "q1",
    prompt: "Which letter does Giraffe start with?",
    promptUrdu: "زرافہ",
    emoji: "🦒",
    options: ["A — Apple", "G — Giraffe", "K — Kite"],
    correctIndex: 1,
    explanation: "Giraffe starts with the letter G — just like Garden and Goat!",
  },
  {
    id: "q2",
    prompt: "What is 4 + 3?",
    promptUrdu: "چار جمع تین کتنے ہوتے ہیں؟",
    emoji: "🧮",
    options: ["6", "7", "8"],
    correctIndex: 1,
    explanation: "4 + 3 = 7. Count it on your fingers — one, two, three, four… five, six, seven!",
  },
  {
    id: "q3",
    prompt: "Which province has Lahore as its capital?",
    promptUrdu: "لاہور کس صوبے کا دارالحکومت ہے؟",
    emoji: "🇵🇰",
    options: ["Sindh", "Punjab", "Balochistan"],
    correctIndex: 1,
    explanation: "Lahore is the capital of Punjab — the largest province by population.",
  },
];

export default function DemoExperience() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);

  function startQuiz() {
    setQIndex(0);
    setAnswers({});
    setRevealed(false);
    setScreen("quiz");
  }

  function answer(idx: number) {
    if (revealed) return;
    const q = QUIZ[qIndex];
    setAnswers((a) => ({ ...a, [q.id]: idx }));
    setRevealed(true);
  }

  function nextQuestion() {
    setRevealed(false);
    if (qIndex < QUIZ.length - 1) {
      setQIndex((i) => i + 1);
    } else {
      setScreen("certificate");
    }
  }

  function resetDemo() {
    setQIndex(0);
    setAnswers({});
    setRevealed(false);
    setScreen("dashboard");
  }

  const correct = QUIZ.filter((q, i) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="min-h-[100dvh] bg-[#FFFDD0] text-[#3D3548]">
      {/* === Demo mode ribbon === */}
      <DemoRibbon onReset={resetDemo} />

      {/* === Screen switcher === */}
      <div className="max-w-6xl mx-auto px-3 sm:px-5 md:px-8 pb-12 pt-3 sm:pt-5">
        {screen === "dashboard" && (
          <DashboardScreen
            onStartQuiz={startQuiz}
            onOpen={(s) => setScreen(s)}
          />
        )}
        {screen === "quiz" && (
          <QuizScreen
            qIndex={qIndex}
            question={QUIZ[qIndex]}
            total={QUIZ.length}
            selected={answers[QUIZ[qIndex].id]}
            revealed={revealed}
            onAnswer={answer}
            onNext={nextQuestion}
            onBack={() => setScreen("dashboard")}
          />
        )}
        {screen === "alphabet" && (
          <AlphabetScreen onBack={() => setScreen("dashboard")} />
        )}
        {screen === "story" && (
          <StoryScreen onBack={() => setScreen("dashboard")} />
        )}
        {screen === "pakistan" && (
          <PakistanScreen onBack={() => setScreen("dashboard")} />
        )}
        {screen === "certificate" && (
          <CertificateScreen
            correct={correct}
            total={QUIZ.length}
            onBack={() => setScreen("dashboard")}
          />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          DEMO RIBBON                               */
/* ------------------------------------------------------------------ */

function DemoRibbon({ onReset }: { onReset: () => void }) {
  return (
    <div className="sticky top-0 z-40 bg-gradient-to-r from-[#FFD93D] via-[#FFB347] to-[#E96479] text-[#3D3548] shadow-md">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 py-2 flex items-center gap-2 sm:gap-4">
        <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#3D3548] text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shrink-0">
          <Sparkles size={11} className="text-[#FFD93D]" /> Live Demo
        </span>
        <p className="flex-1 min-w-0 text-[11px] sm:text-sm font-black leading-tight truncate">
          You&apos;re exploring as <span className="text-[#3D3548]">Ayesha</span> 👋 — meet
          Wonder, take a sample quiz, print a real certificate.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="hidden sm:inline-flex items-center gap-1.5 bg-white/80 hover:bg-white text-[#3D3548] px-3 py-1 rounded-full font-black text-xs shadow-sm transition-colors"
        >
          Reset
        </button>
        <Link
          href="/auth/signin"
          className="inline-flex items-center gap-1 sm:gap-1.5 bg-[#3D3548] hover:bg-[#2A2433] text-white px-3 sm:px-4 py-1.5 rounded-full font-black text-[11px] sm:text-xs shadow-md transition-colors shrink-0"
        >
          Sign up
          <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       DASHBOARD SCREEN                             */
/* ------------------------------------------------------------------ */

function DashboardScreen({
  onStartQuiz,
  onOpen,
}: {
  onStartQuiz: () => void;
  onOpen: (s: "alphabet" | "story" | "pakistan") => void;
}) {
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Greeting header */}
      <header className="flex items-center gap-3 sm:gap-4 pr-2">
        <XPRing xp={DEMO_KID.xp} level={DEMO_KID.level} avatar={DEMO_KID.avatar} />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#707070] flex items-center gap-2 leading-none">
            Good afternoon
            <span
              className="text-base sm:text-lg normal-case tracking-normal text-[#7C3AED]"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              سہ پہر بخیر
            </span>
          </p>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#3D3548] leading-tight mt-1">
            Hi, <span className="text-[#E96479]">{DEMO_KID.name}</span>
            <span className="text-[#FFD93D] ml-1">!</span>
          </h1>
          <div className="flex gap-1.5 items-center mt-2 flex-wrap">
            <Chip>
              <Sparkles size={10} className="text-[#FFD93D]" /> Lvl {DEMO_KID.level}
            </Chip>
            <Chip background="bg-[#FFD93D]/30 text-[#3D3548]">
              <Star size={10} fill="#FFD93D" stroke="#F59E0B" /> {DEMO_KID.xp} XP
            </Chip>
            <Chip background="bg-[#E96479]/15 text-[#E96479]">
              <Flame size={10} /> {DEMO_KID.streak}-day streak
            </Chip>
            <Chip background="bg-[#5C8A60]/15 text-[#5C8A60]">
              <Shield size={10} /> {DEMO_KID.shields} shields
            </Chip>
          </div>
        </div>
      </header>

      {/* === Live activities — the four interactive demo experiences === */}
      <section>
        <header className="flex items-end justify-between gap-3 mb-3 mt-1">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#E96479]">
              <Wand2 size={11} /> Try these now — no sign-up
            </p>
            <h2 className="text-lg sm:text-xl font-black text-[#3D3548] mt-0.5">
              Four ways to meet Wonder
            </h2>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <ActivityTile
            onClick={onStartQuiz}
            emoji="🎯"
            eyebrow="Daily Challenge"
            title="3-question Wonder Quiz"
            sub="Bilingual · earn a printable certificate"
            gradient="linear-gradient(135deg, #FFD93D 0%, #FFB347 50%, #FF8F56 100%)"
            cta="Start quiz"
          />
          <ActivityTile
            onClick={() => onOpen("alphabet")}
            emoji="🔤"
            eyebrow="Alphabet Sounds"
            title="Tap a letter — hear it aloud"
            sub="Live text-to-speech · English + Urdu"
            gradient="linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)"
            cta="Open"
          />
          <ActivityTile
            onClick={() => onOpen("story")}
            emoji="📖"
            eyebrow="Wonder Story"
            title="The Brave Lion & the Lost Kite"
            sub="Bilingual story page · read aloud by Wonder"
            gradient="linear-gradient(135deg, #E96479 0%, #FF8F56 50%, #FFD93D 100%)"
            cta="Read"
          />
          <ActivityTile
            onClick={() => onOpen("pakistan")}
            emoji="🇵🇰"
            eyebrow="Pakistan Studies"
            title="Provinces & their capitals"
            sub="Tap a province · see Urdu name + fun fact"
            gradient="linear-gradient(135deg, #016A30 0%, #2EAA52 100%)"
            cta="Explore"
          />
        </div>
      </section>

      {/* Adventure grid — full library tiles, sign-in gated */}
      <section className="pt-2">
        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#707070] mb-3">
          <span className="w-6 h-px bg-[#3D3548]" />
          Inside the full app
          <span className="w-6 h-px bg-[#3D3548]" />
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          <HeroStoriesTile />
          {DEMO_MODULES.map((m) => (
            <ModuleTile key={m.title} module={m} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ActivityTile({
  onClick,
  emoji,
  eyebrow,
  title,
  sub,
  gradient,
  cta,
}: {
  onClick: () => void;
  emoji: string;
  eyebrow: string;
  title: string;
  sub: string;
  gradient: string;
  cta: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative w-full overflow-hidden rounded-3xl px-4 sm:px-5 py-4 sm:py-5 flex items-center justify-between gap-3 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all text-left text-white"
      style={{ background: gradient }}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 -left-1/4 w-1/3 -skew-x-12 bg-white/25 opacity-0 group-hover:opacity-100 group-hover:translate-x-[400%] transition-all duration-700 pointer-events-none"
      />
      <div className="flex items-center gap-3 min-w-0 relative z-10">
        <span className="text-3xl sm:text-4xl drop-shadow shrink-0">{emoji}</span>
        <div className="min-w-0">
          <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/85">
            {eyebrow}
          </p>
          <p className="font-black text-sm sm:text-base leading-tight mt-0.5">
            {title}
          </p>
          <p className="text-[10px] sm:text-xs font-bold text-white/90 leading-tight mt-0.5 truncate">
            {sub}
          </p>
        </div>
      </div>
      <span className="relative z-10 inline-flex items-center gap-1 bg-white text-[#3D3548] px-3 py-1.5 rounded-full font-black text-[10px] sm:text-xs shadow shrink-0">
        {cta} <ArrowRight size={12} />
      </span>
    </button>
  );
}

function Chip({
  children,
  background = "bg-[#3D3548] text-white",
}: {
  children: React.ReactNode;
  background?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 ${background} text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider`}
    >
      {children}
    </span>
  );
}

function XPRing({
  xp,
  level,
  avatar,
}: {
  xp: number;
  level: number;
  avatar: string;
}) {
  const size = 72;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const progress = (xp % 100) / 100;
  const offset = circumference * (1 - progress);
  return (
    <div
      className="relative flex-shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Level ${level}, ${xp % 100} of 100 XP`}
    >
      <svg className="absolute inset-0 -rotate-90" width={size} height={size} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FFFDD0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E96479"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute inset-[8px] rounded-full bg-white border-2 border-[#FFD93D] flex items-center justify-center text-3xl shadow-inner">
        {avatar}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         MODULE TILES                               */
/* ------------------------------------------------------------------ */

interface DemoModule {
  title: string;
  desc: string;
  emoji: string;
  gradient: string;
  Icon: typeof BookOpen;
}

const DEMO_MODULES: DemoModule[] = [
  {
    title: "Learning Area",
    desc: "Alphabets, Numbers & Fun Games!",
    emoji: "🔤",
    gradient: "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
    Icon: Sparkles,
  },
  {
    title: "Mastery Quiz",
    desc: "Test your knowledge & earn stars!",
    emoji: "🧠",
    gradient: "linear-gradient(135deg, #059669 0%, #34D399 100%)",
    Icon: Star,
  },
  {
    title: "Books",
    desc: "Read amazing stories & learn!",
    emoji: "📚",
    gradient: "linear-gradient(135deg, #EA580C 0%, #FDBA74 100%)",
    Icon: Library,
  },
  {
    title: "Cartoons",
    desc: "Watch fun educational videos!",
    emoji: "🎬",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
    Icon: Film,
  },
  {
    title: "Drawing Studio",
    desc: "Paint, colour-in and create!",
    emoji: "🎨",
    gradient: "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FACC15 100%)",
    Icon: Palette,
  },
  {
    title: "Games",
    desc: "Play fun arcade games!",
    emoji: "🕹️",
    gradient: "linear-gradient(135deg, #4338CA 0%, #818CF8 100%)",
    Icon: Gamepad2,
  },
  {
    title: "Favorites",
    desc: "Your starred adventures!",
    emoji: "⭐",
    gradient: "linear-gradient(135deg, #D9536C 0%, #FFB347 50%, #FFD93D 100%)",
    Icon: Star,
  },
];

function HeroStoriesTile() {
  return (
    <div
      className="relative rounded-2xl lg:rounded-3xl shadow-lg overflow-hidden p-3 sm:p-4 lg:p-5 col-span-2 row-span-1 min-h-[140px] flex flex-col text-white"
      style={{
        background:
          "linear-gradient(135deg, #E96479 0%, #FF8F56 50%, #FFD93D 100%)",
      }}
    >
      <span
        className="absolute -top-8 -right-6 text-7xl opacity-30 select-none pointer-events-none"
        aria-hidden
      >
        ✨
      </span>
      <div className="absolute top-1.5 right-1.5 w-9 h-9 rounded-2xl bg-white/85 border-2 border-white flex items-center justify-center text-lg shadow">
        📖
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
        Featured
      </p>
      <h3 className="text-xl sm:text-2xl font-black leading-tight mt-1">
        My Stories
      </h3>
      <p className="text-xs sm:text-sm font-bold text-white/90 mt-1 max-w-[260px] leading-snug">
        Pick a hero, a world, a lesson — Wonder writes a brand-new tale for you.
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 bg-white text-[#E96479] px-3 py-1.5 rounded-full font-black text-xs w-fit shadow">
        Sign up to create <ArrowRight size={12} />
      </span>
    </div>
  );
}

function ModuleTile({ module: m }: { module: DemoModule }) {
  return (
    <div
      className="group relative rounded-2xl lg:rounded-3xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden text-white min-h-[140px] flex flex-col p-3 sm:p-4"
      style={{ background: m.gradient }}
    >
      <div className="absolute top-1.5 right-1.5 w-9 h-9 rounded-2xl bg-white/85 border-2 border-white flex items-center justify-center text-base shadow group-hover:rotate-12 transition-transform">
        {m.emoji}
      </div>
      <m.Icon size={20} className="text-white/80" />
      <h3 className="font-black text-base sm:text-lg leading-tight mt-2">
        {m.title}
      </h3>
      <p className="text-[10px] sm:text-xs font-bold text-white/90 mt-0.5 leading-snug max-w-[160px]">
        {m.desc}
      </p>
      <span className="mt-auto inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white/80 group-hover:text-white">
        Sign in to open <ArrowRight size={11} />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                           QUIZ SCREEN                              */
/* ------------------------------------------------------------------ */

function QuizScreen({
  qIndex,
  question,
  total,
  selected,
  revealed,
  onAnswer,
  onNext,
  onBack,
}: {
  qIndex: number;
  question: DemoQ;
  total: number;
  selected?: number;
  revealed: boolean;
  onAnswer: (idx: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const progress = Math.round(((qIndex + 1) / total) * 100);

  return (
    <div className="max-w-3xl mx-auto">
      <header className="flex items-center justify-between mb-5 sm:mb-6 gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={14} /> Dashboard
        </button>
        <div className="text-[10px] sm:text-xs font-black text-[#3D3548] uppercase tracking-widest bg-white border border-[#E5E5E5] px-3 py-2 rounded-full shadow-sm">
          Question {qIndex + 1} of {total}
        </div>
      </header>

      {/* Progress bar */}
      <div className="mb-6 sm:mb-8">
        <div className="w-full h-2.5 sm:h-3 rounded-full bg-white border border-[#E5E5E5] overflow-hidden shadow-inner">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #34D399 0%, #10B981 50%, #059669 100%)",
              boxShadow: "0 0 10px rgba(16,185,129,0.5)",
            }}
          />
        </div>
      </div>

      <div
        className="p-6 sm:p-9 rounded-[28px] sm:rounded-[36px]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.65) 100%)",
          backdropFilter: "blur(18px) saturate(160%)",
          WebkitBackdropFilter: "blur(18px) saturate(160%)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          boxShadow:
            "0 24px 50px -18px rgba(45, 67, 86, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
        }}
      >
        <div className="text-5xl sm:text-6xl text-center mb-3" aria-hidden>
          {question.emoji}
        </div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#3D3548] text-center leading-tight">
          {question.prompt}
        </h2>
        {question.promptUrdu && (
          <p
            className="mt-2 text-lg sm:text-2xl text-center text-[#7C3AED]"
            style={{ fontFamily: "var(--font-nastaliq), serif", lineHeight: 1.8 }}
            dir="rtl"
            lang="ur"
          >
            {question.promptUrdu}
          </p>
        )}

        <div className="mt-6 sm:mt-8 flex flex-col gap-3">
          {question.options.map((opt, idx) => {
            const isSelected = selected === idx;
            const isCorrect = idx === question.correctIndex;
            let cls: string;
            if (revealed) {
              if (isCorrect) {
                cls = "bg-green-500 text-white border-green-600 shadow-lg";
              } else if (isSelected) {
                cls = "bg-red-500 text-white border-red-600 shadow-lg";
              } else {
                cls = "bg-[#F8F9FA] text-[#4D455D]/55 border-transparent";
              }
            } else if (isSelected) {
              cls = "bg-green-500 text-white border-green-600 shadow-lg";
            } else {
              cls =
                "bg-white text-[#3D3548] border-transparent hover:border-green-200 hover:bg-green-50";
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onAnswer(idx)}
                disabled={revealed}
                className={`p-3 sm:p-4 rounded-2xl font-black text-sm sm:text-base text-left transition-all active:scale-95 flex items-center justify-between gap-2 border-2 sm:border-[3px] min-h-[56px] disabled:cursor-default ${cls}`}
              >
                <span className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                  <span
                    aria-hidden
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg font-black text-base"
                    style={{
                      background:
                        isSelected || (revealed && isCorrect)
                          ? "#FFFFFF"
                          : "#E5E5E5",
                      color:
                        revealed && isCorrect
                          ? "#0F5D2A"
                          : isSelected && !isCorrect
                            ? "#7A1F1F"
                            : isSelected
                              ? "#0F5D2A"
                              : "#3D3548",
                    }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="break-words">{opt}</span>
                </span>
                {revealed && isCorrect && <Check size={20} className="shrink-0" />}
                {revealed && isSelected && !isCorrect && (
                  <X size={20} className="shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {revealed && (
          <div
            className={`mt-5 p-4 rounded-2xl border-2 ${
              selected === question.correctIndex
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
            role="status"
            aria-live="polite"
          >
            <p className="font-black text-base mb-1 flex items-center gap-2">
              {selected === question.correctIndex ? (
                <>
                  <Check size={18} /> Nice work!
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Answer:{" "}
                  <span className="underline">
                    {question.options[question.correctIndex]}
                  </span>
                </>
              )}
            </p>
            <p className="text-sm font-bold opacity-90">{question.explanation}</p>
          </div>
        )}

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onNext}
            disabled={!revealed}
            className="inline-flex items-center gap-2 bg-[#E96479] hover:bg-[#D85368] disabled:opacity-40 disabled:cursor-not-allowed text-white px-8 py-3.5 rounded-2xl font-black text-base shadow-lg shadow-[#E96479]/30 active:scale-95 transition-all"
          >
            {qIndex === total - 1 ? "Finish & get certificate" : "Next question"}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         ALPHABET SCREEN                            */
/* ------------------------------------------------------------------ */

interface AlphaLetter {
  letter: string;
  word: string;
  urdu: string;
  urduLetter: string;
  emoji: string;
  color: string;
}

const ALPHABET_LETTERS: AlphaLetter[] = [
  { letter: "A", word: "Apple", urdu: "اسد", urduLetter: "ا", emoji: "🍎", color: "#E96479" },
  { letter: "B", word: "Butterfly", urdu: "بطخ", urduLetter: "ب", emoji: "🦋", color: "#7C3AED" },
  { letter: "C", word: "Cat", urdu: "چاند", urduLetter: "چ", emoji: "🐱", color: "#FFD93D" },
  { letter: "D", word: "Dolphin", urdu: "دل", urduLetter: "د", emoji: "🐬", color: "#2563EB" },
  { letter: "E", word: "Elephant", urdu: "ایمان", urduLetter: "ا", emoji: "🐘", color: "#059669" },
  { letter: "G", word: "Giraffe", urdu: "گلاب", urduLetter: "گ", emoji: "🦒", color: "#EA580C" },
];

/**
 * Tap-to-hear alphabet card grid. Uses the browser's native
 * SpeechSynthesis API so judges hear the letter + example word aloud
 * — no audio assets to ship, no external API calls. The active
 * letter ring + the WonderOwl mood flip make the interaction feel
 * alive without any animation libraries.
 */
function AlphabetScreen({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState<string | null>("A");

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.85;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  }

  function play(l: AlphaLetter) {
    setActive(l.letter);
    speak(`${l.letter} is for ${l.word}`);
  }

  const activeLetter = ALPHABET_LETTERS.find((l) => l.letter === active);

  return (
    <div className="max-w-4xl mx-auto">
      <header className="flex items-center justify-between mb-5 sm:mb-6 gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={14} /> Dashboard
        </button>
        <div className="text-[10px] sm:text-xs font-black text-[#3D3548] uppercase tracking-widest bg-white border border-[#E5E5E5] px-3 py-2 rounded-full shadow-sm">
          Alphabet · حروفِ تہجی
        </div>
      </header>

      {/* Big hero showing the currently selected letter */}
      <div
        className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-6 sm:p-10 mb-5 sm:mb-6 text-white shadow-xl"
        style={{
          background: activeLetter
            ? `linear-gradient(135deg, ${activeLetter.color} 0%, #FFD93D 120%)`
            : "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
          aria-hidden
        />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-5">
          <div className="text-center sm:text-left">
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-white/80">
              Now playing
            </p>
            <p
              className="font-black tracking-tight"
              style={{ fontSize: "clamp(5rem, 18vw, 10rem)", lineHeight: 1 }}
            >
              {activeLetter?.letter ?? "A"}
            </p>
            <p className="font-black text-2xl sm:text-3xl mt-1">
              is for{" "}
              <span className="text-[#FFD93D]">
                {activeLetter?.word ?? "Apple"}
              </span>
            </p>
            <p
              className="mt-1 text-xl sm:text-2xl text-white/90"
              style={{ fontFamily: "var(--font-nastaliq), serif", lineHeight: 1.7 }}
              dir="rtl"
              lang="ur"
            >
              <span className="text-[#FFD93D] text-3xl ml-1">
                {activeLetter?.urduLetter}
              </span>{" "}
              برائے {activeLetter?.urdu}
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="text-7xl sm:text-8xl drop-shadow-lg" aria-hidden>
              {activeLetter?.emoji ?? "🍎"}
            </div>
            <button
              type="button"
              onClick={() => activeLetter && play(activeLetter)}
              className="inline-flex items-center gap-2 bg-white text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-lg active:scale-95 hover:-translate-y-0.5 transition-all"
            >
              <Volume2 size={16} /> Say it again
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-sm font-bold text-[#707070] mb-3">
        Tap any letter to hear Wonder say it aloud.
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
        {ALPHABET_LETTERS.map((l) => {
          const isActive = l.letter === active;
          return (
            <button
              key={l.letter}
              type="button"
              onClick={() => play(l)}
              className={`group relative rounded-2xl p-3 sm:p-4 transition-all active:scale-95 ${
                isActive
                  ? "bg-white shadow-xl -translate-y-1"
                  : "bg-white hover:-translate-y-1 hover:shadow-xl shadow-md"
              }`}
              style={{
                border: `3px solid ${isActive ? l.color : "transparent"}`,
              }}
            >
              <p
                className="font-black tracking-tight text-center"
                style={{
                  fontSize: "clamp(2rem, 5vw, 3rem)",
                  color: l.color,
                  lineHeight: 1,
                }}
              >
                {l.letter}
              </p>
              <p className="text-[10px] sm:text-xs font-black text-[#3D3548] text-center mt-1 truncate">
                {l.word}
              </p>
              <div className="text-2xl text-center mt-1" aria-hidden>
                {l.emoji}
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs font-bold text-[#707070] mt-5">
        🔊 Uses your browser&apos;s text-to-speech — make sure the volume is up.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                           STORY SCREEN                             */
/* ------------------------------------------------------------------ */

const STORY_PAGES: Array<{ en: string; ur: string }> = [
  {
    en: "In the heart of Lahore, a little lion named Babar found a kite tangled in an old neem tree.",
    ur: "لاہور کے دل میں، بابر نامی ایک چھوٹے شیر کو ایک پرانے نیم کے درخت میں پھنسی پتنگ ملی۔",
  },
  {
    en: "\"Don't worry,\" he roared softly, \"I will help you fly again.\"",
    ur: "”فکر مت کرو،“ اس نے نرمی سے کہا، ”میں تمہیں دوبارہ اڑاؤں گا۔“",
  },
  {
    en: "He climbed and climbed, his paws careful on each twig, until at last he set the kite free.",
    ur: "وہ آہستہ آہستہ چڑھتا گیا، ہر شاخ پر احتیاط سے، یہاں تک کہ پتنگ آزاد ہو گئی۔",
  },
];

/**
 * Mini-reader recreating the book-reader flow: page text in English +
 * Urdu, Read Aloud button using SpeechSynthesis, prev / next paging.
 * The kid earns a small badge on the last page to demonstrate the
 * reward loop without leaving the demo.
 */
function StoryScreen({ onBack }: { onBack: () => void }) {
  const [page, setPage] = useState(0);
  const total = STORY_PAGES.length;
  const isLast = page === total - 1;

  function readAloud() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(STORY_PAGES[page].en);
    utter.rate = 0.9;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <header className="flex items-center justify-between mb-5 sm:mb-6 gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={14} /> Dashboard
        </button>
        <div className="text-[10px] sm:text-xs font-black text-[#3D3548] uppercase tracking-widest bg-white border border-[#E5E5E5] px-3 py-2 rounded-full shadow-sm">
          Page {page + 1} of {total}
        </div>
      </header>

      {/* Title card */}
      <div className="text-center mb-5">
        <p className="inline-flex items-center gap-1.5 bg-[#E96479] text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
          <BookOpen size={11} /> Today&apos;s Story
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
          The Brave Lion <span className="text-[#E96479]">&amp;</span> the Lost Kite
        </h1>
        <p
          className="mt-1 text-lg sm:text-xl text-[#7C3AED]"
          style={{ fontFamily: "var(--font-nastaliq), serif", lineHeight: 1.7 }}
          dir="rtl"
          lang="ur"
        >
          بہادر شیر اور کھوئی پتنگ
        </p>
      </div>

      {/* Page card */}
      <div
        className="relative rounded-[28px] sm:rounded-[36px] p-7 sm:p-10 mb-5"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(255,253,208,0.65) 100%)",
          border: "1px solid rgba(255, 217, 61, 0.4)",
          boxShadow:
            "0 24px 50px -18px rgba(45, 67, 86, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
        }}
      >
        {/* Decorative book corner */}
        <span
          aria-hidden
          className="absolute -top-3 -right-3 w-12 h-12 rounded-2xl bg-[#FFD93D] border-4 border-white shadow flex items-center justify-center text-2xl rotate-6"
        >
          📖
        </span>
        <p className="text-base sm:text-xl font-bold text-[#3D3548] leading-relaxed">
          {STORY_PAGES[page].en}
        </p>
        <p
          className="mt-4 text-lg sm:text-2xl text-[#3D3548] leading-loose"
          style={{ fontFamily: "var(--font-nastaliq), serif" }}
          dir="rtl"
          lang="ur"
        >
          {STORY_PAGES[page].ur}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={readAloud}
            className="inline-flex items-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-2xl font-black text-sm shadow-md active:scale-95 transition-all"
          >
            <Volume2 size={16} /> Read aloud
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-[#E5E5E5] text-[#3D3548] hover:border-[#FFD93D] disabled:opacity-40 active:scale-95 transition-all"
              aria-label="Previous page"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(total - 1, p + 1))}
              disabled={isLast}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FFD93D] text-[#3D3548] hover:bg-[#F5B800] disabled:opacity-40 active:scale-95 shadow transition-all"
              aria-label="Next page"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* End-of-story celebration */}
      {isLast && (
        <div
          className="rounded-3xl p-5 sm:p-6 text-center"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 217, 61, 0.3) 0%, rgba(233, 100, 121, 0.18) 100%)",
            border: "2px solid #FFD93D",
          }}
        >
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-black text-base sm:text-lg text-[#3D3548]">
            You finished the story!
          </p>
          <p className="text-xs sm:text-sm font-bold text-[#707070] mt-1 max-w-md mx-auto">
            In the full app this earns a Bookworm badge + XP, and the story
            gets bookmarked to your Library. Sign up to start your own
            collection.
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         PAKISTAN SCREEN                            */
/* ------------------------------------------------------------------ */

interface Province {
  name: string;
  urdu: string;
  capital: string;
  capitalUrdu: string;
  fact: string;
  flag: string;
  color: string;
}

const PROVINCES: Province[] = [
  {
    name: "Punjab",
    urdu: "پنجاب",
    capital: "Lahore",
    capitalUrdu: "لاہور",
    fact: "Home to the Badshahi Mosque and the Lahore Fort. Punjab means 'five rivers' in Persian — پنج (panj, five) + آب (ab, water).",
    flag: "🌾",
    color: "#016A30",
  },
  {
    name: "Sindh",
    urdu: "سندھ",
    capital: "Karachi",
    capitalUrdu: "کراچی",
    fact: "Karachi is Pakistan's largest city and the country's main port. Sindh is named after the Indus River — the heart of the Indus Valley civilisation.",
    flag: "⛵",
    color: "#0284C7",
  },
  {
    name: "Khyber Pakhtunkhwa",
    urdu: "خیبر پختونخوا",
    capital: "Peshawar",
    capitalUrdu: "پشاور",
    fact: "Peshawar is one of the oldest cities in South Asia — over 2,000 years old! Famous for chapli kebabs and the Bala Hisar Fort.",
    flag: "🏔️",
    color: "#7C3AED",
  },
  {
    name: "Balochistan",
    urdu: "بلوچستان",
    capital: "Quetta",
    capitalUrdu: "کوئٹہ",
    fact: "Pakistan's largest province by area — bigger than the other three combined! Quetta sits 1,680 m above sea level and is known for its fruit.",
    flag: "🐪",
    color: "#D9536C",
  },
];

/**
 * Interactive Pakistan provinces card. Tap a province → expands to
 * show its capital, Urdu name, and a fun fact. Visually showcases the
 * Pakistani-identity content that's the app's biggest differentiator.
 */
function PakistanScreen({ onBack }: { onBack: () => void }) {
  const [selected, setSelected] = useState<string>(PROVINCES[0].name);
  const active = PROVINCES.find((p) => p.name === selected) ?? PROVINCES[0];

  return (
    <div className="max-w-4xl mx-auto">
      <header className="flex items-center justify-between mb-5 sm:mb-6 gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={14} /> Dashboard
        </button>
        <div className="text-[10px] sm:text-xs font-black text-[#3D3548] uppercase tracking-widest bg-white border border-[#E5E5E5] px-3 py-2 rounded-full shadow-sm">
          Pakistan · پاکستان
        </div>
      </header>

      {/* Title */}
      <div className="text-center mb-5">
        <p className="inline-flex items-center gap-1.5 bg-[#016A30] text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
          <Map size={11} /> Pakistan Studies
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
          Four <span className="text-[#016A30]">provinces</span>, four stories
        </h1>
        <p
          className="mt-1 text-lg sm:text-xl text-[#7C3AED]"
          style={{ fontFamily: "var(--font-nastaliq), serif", lineHeight: 1.7 }}
          dir="rtl"
          lang="ur"
        >
          چار صوبے، چار کہانیاں
        </p>
      </div>

      {/* Active province card */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-5 text-white shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${active.color} 0%, ${active.color}DD 60%, #FFD93D 130%)`,
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-5">
          <div>
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-white/80">
              Province
            </p>
            <h2 className="font-black text-3xl sm:text-5xl leading-tight tracking-tight">
              {active.name}
            </h2>
            <p
              className="mt-1 text-xl sm:text-3xl text-[#FFD93D]"
              style={{ fontFamily: "var(--font-nastaliq), serif", lineHeight: 1.7 }}
              dir="rtl"
              lang="ur"
            >
              {active.urdu}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur border border-white/30">
              <span className="text-[10px] font-black uppercase tracking-widest">
                Capital
              </span>
              <span className="font-black text-sm sm:text-base">
                {active.capital}
              </span>
              <span
                className="text-base"
                style={{ fontFamily: "var(--font-nastaliq), serif" }}
                dir="rtl"
                lang="ur"
              >
                · {active.capitalUrdu}
              </span>
            </div>
            <p className="mt-4 text-sm sm:text-base font-bold text-white/95 leading-relaxed max-w-xl">
              {active.fact}
            </p>
          </div>
          <div className="text-7xl sm:text-8xl drop-shadow-lg text-center" aria-hidden>
            {active.flag}
          </div>
        </div>
      </div>

      {/* Province picker grid */}
      <p className="text-center text-sm font-bold text-[#707070] mb-3">
        Tap any province to learn more.
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PROVINCES.map((p) => {
          const isActive = p.name === selected;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelected(p.name)}
              className={`group relative rounded-2xl p-4 transition-all active:scale-95 ${
                isActive
                  ? "bg-white shadow-xl -translate-y-1"
                  : "bg-white hover:-translate-y-1 hover:shadow-xl shadow-md"
              }`}
              style={{
                border: `3px solid ${isActive ? p.color : "transparent"}`,
              }}
            >
              <div className="text-3xl text-center mb-1.5" aria-hidden>
                {p.flag}
              </div>
              <p
                className="font-black text-sm text-center leading-tight"
                style={{ color: p.color }}
              >
                {p.name}
              </p>
              <p
                className="text-base text-center mt-0.5"
                style={{ fontFamily: "var(--font-nastaliq), serif" }}
                dir="rtl"
                lang="ur"
              >
                {p.urdu}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-6 bg-white rounded-2xl border-2 border-[#FFD93D]/40 p-4 sm:p-5 text-center">
        <p className="text-xs sm:text-sm font-bold text-[#3D3548] leading-relaxed">
          The full app has{" "}
          <span className="text-[#016A30] font-black">14 Pakistan modules</span> —
          flag, national anthem, naghmay (patriotic songs), national heroes,
          provincial dances, currency, and independence-day stories.
        </p>
        <Link
          href="/auth/signin"
          className="mt-3 inline-flex items-center gap-1.5 text-[#E96479] hover:text-[#D85368] font-black text-sm transition-colors"
        >
          Sign up to explore them all <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       CERTIFICATE SCREEN                           */
/* ------------------------------------------------------------------ */

function CertificateScreen({
  correct,
  total,
  onBack,
}: {
  correct: number;
  total: number;
  onBack: () => void;
}) {
  const perfect = correct === total;
  const issuedDate = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="max-w-4xl mx-auto">
      <header className="flex items-center justify-between mb-5 sm:mb-6 gap-2 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl font-black text-xs sm:text-sm text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={14} /> Back to dashboard
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-gradient-to-br from-[#FFD93D] to-[#F5B800] hover:-translate-y-0.5 active:scale-95 text-[#3D3548] px-5 py-2.5 rounded-2xl font-black text-sm shadow-lg shadow-[#FFD93D]/40 transition-all"
        >
          <Printer size={16} /> Print / Save as PDF
        </button>
      </header>

      {/* Celebration banner above the cert */}
      <div className="text-center mb-5 print:hidden">
        <p className="text-5xl sm:text-6xl mb-2" data-calm-hide>
          {perfect ? "🏆" : correct >= 2 ? "⭐" : "💪"}
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548]">
          {perfect ? "Perfect score!" : correct >= 2 ? "Well done!" : "Good try!"}
        </h1>
        <p className="text-base font-bold text-[#707070] mt-1">
          You got <span className="text-[#5C8A60]">{correct}</span> out of{" "}
          <span className="text-[#5C8A60]">{total}</span> — your certificate is below.
        </p>
      </div>

      {/* Certificate sheet — same visual style as the real /child/certificate
          page, just rendered inline for the demo. */}
      <article
        aria-label="Demo certificate"
        className="wt-demo-cert relative mx-auto bg-white text-[#3D3548] shadow-[0_30px_60px_-20px_rgba(45,39,64,0.35)] print:shadow-none overflow-hidden"
        style={{
          width: "min(880px, 100%)",
          aspectRatio: "1.414 / 1",
        }}
      >
        {/* Ornamental border */}
        <div
          aria-hidden
          className="absolute inset-3 sm:inset-4 rounded-2xl pointer-events-none"
          style={{
            border: "3px solid #FFD93D",
            boxShadow:
              "inset 0 0 0 6px #FFFFFF, inset 0 0 0 7px #3D3548, inset 0 0 0 10px #FFFFFF, inset 0 0 0 11px #FFD93D",
          }}
        />

        {/* Corner stars */}
        {(["tl", "tr", "bl", "br"] as const).map((p) => (
          <span
            key={p}
            aria-hidden
            className={`absolute w-10 h-10 sm:w-12 sm:h-12 ${
              p === "tl"
                ? "top-6 left-6 sm:top-8 sm:left-8"
                : p === "tr"
                  ? "top-6 right-6 sm:top-8 sm:right-8"
                  : p === "bl"
                    ? "bottom-6 left-6 sm:bottom-8 sm:left-8"
                    : "bottom-6 right-6 sm:bottom-8 sm:right-8"
            }`}
          >
            <Star
              className="w-full h-full text-[#FFD93D] drop-shadow"
              fill="#FFD93D"
              stroke="#F59E0B"
              strokeWidth={1.5}
            />
          </span>
        ))}

        {/* Watermark */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]"
        >
          <WonderOwl size={360} mood="celebrating" />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col text-center px-10 sm:px-16 py-6 sm:py-8">
          <header className="w-full shrink-0">
            <div className="flex items-center justify-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl border-2 border-[#FFD93D] bg-white shadow flex items-center justify-center">
                <Sparkles size={16} className="text-[#E96479]" />
              </span>
              <div className="text-left">
                <p className="font-black tracking-tight text-base leading-none">
                  WonderTales
                </p>
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#707070] mt-0.5">
                  Made in Pakistan
                </p>
              </div>
            </div>
            <p className="mt-3 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.4em] text-[#E96479]">
              ★ ★ ★ Certificate of Achievement ★ ★ ★
            </p>
            <p
              className="mt-1.5 text-base sm:text-lg text-[#7C3AED]"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                lineHeight: 1.7,
                paddingTop: "0.1em",
                paddingBottom: "0.25em",
              }}
              dir="rtl"
              lang="ur"
            >
              سند کامیابی
            </p>
          </header>

          <div className="flex-1 flex flex-col items-center justify-center w-full py-3">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#707070]">
              This certifies that
            </p>
            <h1
              className="mt-2 sm:mt-3 font-black text-[#3D3548] tracking-tight"
              style={{
                fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
                fontFamily: "var(--font-serif), Georgia, serif",
                lineHeight: 1.1,
                paddingBottom: "0.05em",
              }}
            >
              {DEMO_KID.name}
            </h1>
            <div className="mt-2 w-28 sm:w-40 h-px bg-gradient-to-r from-transparent via-[#FFD93D] to-transparent" />
            <p className="mt-3 text-[12px] sm:text-sm font-bold text-[#3D3548] max-w-xl leading-relaxed">
              has completed the Wonder Quiz with{" "}
              <span className="text-[#5C8A60]">
                {correct}/{total}
              </span>{" "}
              correct and has officially earned the
            </p>

            <div className="mt-3 flex items-center gap-5 sm:gap-7 flex-wrap justify-center">
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-br from-[#FFD93D]/25 via-white to-[#E96479]/20 border-2 border-[#FFD93D] shadow-md">
                <span className="text-2xl sm:text-3xl drop-shadow-sm" aria-hidden>
                  🧠
                </span>
                <div className="text-left">
                  <p className="font-black text-sm sm:text-base leading-tight">
                    Wonder Quizzer
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-bold text-[#707070] leading-tight">
                    Completed the live demo quiz
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <DemoStatChip
                  icon={<Trophy size={12} />}
                  value={`Lvl ${DEMO_KID.level}`}
                  label="Level"
                  accent="#FFD93D"
                />
                <DemoStatChip
                  icon={<Star size={12} />}
                  value={`${correct * 20}`}
                  label="XP"
                  accent="#E96479"
                />
                <DemoStatChip
                  icon={<Sparkles size={12} />}
                  value="DEMO"
                  label="Sample"
                  accent="#7C3AED"
                />
              </div>
            </div>
          </div>

          <footer className="w-full grid grid-cols-2 gap-8 sm:gap-12 items-end shrink-0">
            <div className="text-center">
              <div className="h-9 flex items-end justify-center">
                <span
                  className="text-[#E96479]"
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "clamp(1.25rem, 2vw, 1.6rem)",
                    fontStyle: "italic",
                    transform: "rotate(-4deg)",
                    display: "inline-block",
                  }}
                >
                  Wonder
                </span>
              </div>
              <div className="border-t border-[#3D3548]/30 mt-1 pt-1">
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                  Wonder the Owl
                </p>
                <p className="text-[8px] sm:text-[9px] font-bold text-[#707070]">
                  Chief Story Officer
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="h-9 flex items-end justify-center">
                <p className="font-black text-sm sm:text-base text-[#3D3548] tabular-nums">
                  {issuedDate}
                </p>
              </div>
              <div className="border-t border-[#3D3548]/30 mt-1 pt-1">
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                  Date issued
                </p>
                <p className="text-[8px] sm:text-[9px] font-bold text-[#707070]">
                  Karachi · Lahore · Islamabad
                </p>
              </div>
            </div>
          </footer>
        </div>
      </article>

      {/* Sign-up upsell */}
      <div className="mt-8 text-center print:hidden">
        <p className="text-base sm:text-lg font-bold text-[#3D3548] mb-3">
          Like what you see?
        </p>
        <Link
          href="/auth/signin"
          className="inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2A2433] text-white px-7 py-3 rounded-2xl font-black text-sm sm:text-base shadow-lg transition-all active:scale-95"
        >
          Create a free family account
          <ArrowRight size={16} />
        </Link>
        <p className="text-xs text-[#707070] font-bold mt-3">
          No card. No ads. Cancel anytime — actually, there&apos;s nothing to
          cancel because it&apos;s free.
        </p>
      </div>

      {/* Print stylesheet — same visibility trick as the real cert page */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            overflow: hidden !important;
          }
          body * {
            visibility: hidden !important;
          }
          .wt-demo-cert,
          .wt-demo-cert * {
            visibility: visible !important;
          }
          .wt-demo-cert {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            aspect-ratio: auto !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}

function DemoStatChip({
  icon,
  value,
  label,
  accent,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-xl px-2.5 py-2 border bg-white/70"
      style={{ borderColor: `${accent}55` }}
    >
      <div
        className="flex items-center justify-center gap-1.5 font-black text-sm sm:text-base"
        style={{ color: accent }}
      >
        {icon}
        <span className="tabular-nums">{value}</span>
      </div>
      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070] mt-0.5">
        {label}
      </p>
    </div>
  );
}

// Silence unused-import warning — PlayCircle is here for future demo
// surface use (e.g. mascot voice trigger).
void PlayCircle;
