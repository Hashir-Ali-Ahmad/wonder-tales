"use client";

import Link from "next/link";
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Star,
  Trophy,
  Play,
} from "lucide-react";
import { ALL_QUIZZES } from "@/lib/quiz-data";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";
import { WonderOwl } from "@/components/Mascot";

const QUIZ_GRADIENTS = [
  "linear-gradient(135deg, #34D399 0%, #059669 100%)",
  "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
  "linear-gradient(135deg, #FBBF24 0%, #F97316 100%)",
];
const QUIZ_ACCENTS = ["#059669", "#2563EB", "#F97316"];

export default function QuizPickerPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="quiz" density="medium" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <QuizHero quizCount={ALL_QUIZZES.length} />

        <section className="mt-8 sm:mt-10">
          <header className="flex items-end justify-between gap-3 mb-5 sm:mb-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#059669] mb-1">
                <span className="w-2 h-2 rounded-full bg-[#059669]" />
                Pick your challenge
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                Quizzes ready for you
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest bg-[#059669]/15 text-[#059669]">
              <Trophy size={11} /> 20 XP each
            </span>
          </header>

          <EntranceStagger
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
            amount={28}
          >
            {ALL_QUIZZES.map((quiz, i) => (
              <QuizCard
                key={quiz.module}
                quiz={quiz}
                gradient={QUIZ_GRADIENTS[i % QUIZ_GRADIENTS.length]}
                accent={QUIZ_ACCENTS[i % QUIZ_ACCENTS.length]}
                tilt={i % 2 === 0 ? "-rotate-1" : "rotate-1"}
              />
            ))}
          </EntranceStagger>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                           BACK BAR                                 */
/* ------------------------------------------------------------------ */

function BackBar() {
  return (
    <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
      <Link
        href="/child/dashboard"
        aria-label="Back to dashboard"
        className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur border border-[#E5E5E5] px-3 py-2 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 text-[#3D3548] font-black text-xs sm:text-sm"
      >
        <ArrowLeft size={14} /> Home
      </Link>
      <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 shadow-sm">
        <Trophy size={12} className="text-[#059669]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Mastery Quiz
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                            QUIZ HERO                               */
/* ------------------------------------------------------------------ */

function QuizHero({ quizCount }: { quizCount: number }) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #059669 0%, #14B8A6 45%, #2563EB 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/35 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#34D399]/30 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0"
              aria-hidden
            >
              <WonderOwl size={36} mood="thinking" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Star size={12} fill="currentColor" />{" "}
              {quizCount} {quizCount === 1 ? "quiz" : "quizzes"} ready
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Mastery <span className="text-[#FFD93D]">Quiz</span>
          </h1>
          <p
            className="mt-2 text-xl sm:text-3xl text-[#FFD93D]"
            style={{
              fontFamily: "var(--font-nastaliq), serif",
              lineHeight: 1.8,
              paddingTop: "0.15em",
            }}
            dir="rtl"
            lang="ur"
          >
            مہارت کا امتحان
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Five questions, no timer, no shame on wrong answers. Pause whenever
            you want — every quiz earns +20 XP.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                            QUIZ CARD                               */
/* ------------------------------------------------------------------ */

function QuizCard({
  quiz,
  gradient,
  accent,
  tilt,
}: {
  quiz: { module: string; title: string; emoji: string; description: string };
  gradient: string;
  accent: string;
  tilt: string;
}) {
  return (
    <Link
      href={`/child/quiz/${quiz.module}`}
      className={`group block hover:-translate-y-1 hover:${tilt} transition-all`}
    >
      <div
        style={{ backgroundImage: gradient }}
        className="relative rounded-3xl overflow-hidden p-5 sm:p-6 text-white flex flex-col min-h-[210px] shadow-lg"
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
          aria-hidden
        />
        <div
          className="absolute -bottom-6 -right-6 text-white/15 text-[140px] leading-none select-none pointer-events-none"
          aria-hidden
        >
          {quiz.emoji}
        </div>
        <div
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-white/25 backdrop-blur-sm rounded-xl w-fit p-2 text-2xl sm:text-3xl shadow-sm">
              {quiz.emoji}
            </div>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/95 shadow-sm"
              style={{ color: accent }}
            >
              <Sparkles size={10} /> 5 Q · 20 XP
            </span>
          </div>

          <h2
            className="text-xl sm:text-2xl lg:text-3xl font-black leading-tight mt-3 tracking-tight"
            style={{ textShadow: "0 2px 4px rgba(0,0,0,0.25)" }}
          >
            {quiz.title}
          </h2>
          <p
            className="font-bold text-xs sm:text-sm mt-1.5 leading-snug text-white/95"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.25)" }}
          >
            {quiz.description}
          </p>

          <div className="mt-auto pt-4 flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-md flex-shrink-0">
              <Play
                fill="currentColor"
                size={16}
                style={{ color: accent }}
              />
            </div>
            <span
              className="bg-white px-3 py-1.5 rounded-full font-black text-xs uppercase tracking-wider shadow inline-flex items-center gap-1.5"
              style={{ color: accent }}
            >
              Start <ArrowRight size={12} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
