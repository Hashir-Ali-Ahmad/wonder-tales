"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, X, Sparkles, Star, RefreshCcw, Pause, Play } from "lucide-react";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import { ConfettiBurst, RibbonUnfurl } from "@/components/Celebration";
import MascotLoader from "@/components/MascotLoader";
import { playChime, playFanfare, playClick } from "@/lib/sounds";

interface Question {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

interface QuizPayload {
  module: string;
  title: string;
  emoji: string;
  questions: Question[];
}

interface QuizResult {
  correct: number;
  total: number;
  accuracy: number;
  xpEarned: number;
  xp: number;
  level: number;
}

export default function QuizRunner({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = use(params);
  const { data: session } = useSession();
  const router = useRouter();

  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  // Per-question feedback: once the kid picks, lock the choice and reveal
  // the correct answer + explanation for ~2.5s before moving on.
  const [revealed, setRevealed] = useState(false);

  // Esc closes the pause overlay; Space toggles pause from anywhere on
  // the quiz page so a parent helping at a laptop can quickly intervene.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && paused) setPaused(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [paused]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/child/quiz/${module}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to load quiz");
        }
        setQuiz(await res.json());
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    })();
  }, [module]);

  const handleAnswer = (questionId: string, optionIdx: number) => {
    if (revealed) return; // already locked in for this question
    playClick();
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setRevealed(true);

    // Soft chime on right answers — calm-mode honored via existing helpers.
    const q = quiz?.questions.find((qq) => qq.id === questionId);
    if (q && optionIdx === q.correctIndex) {
      const calm = document.body.classList.contains("calm-mode");
      if (!calm) playChime();
    }
  };

  const handleNext = () => {
    if (!quiz) return;
    setRevealed(false);
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/child/quiz/${module}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Submission failed");
      setResult(body);

      // Celebrate based on score — suppressed when calm mode is on.
      const calm = document.body.classList.contains("calm-mode");
      if (!calm) {
        if (body.correct === body.total) {
          playFanfare();
        } else if (body.accuracy >= 60) {
          playChime();
        }
      }

      if (session?.user) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "completed a quiz!",
          `${quiz.title} — ${body.correct}/${body.total} correct (${body.accuracy}%)`
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <MascotLoader size="md" message="Loading quiz" />;
  }

  if (error && !quiz) {
    return (
      <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-black text-[#4D455D] mb-4">Oops!</h2>
        <p className="text-lg font-bold text-[#707070] mb-6">{error}</p>
        <Link href="/child/quiz" className="bg-[#E96479] text-white px-8 py-4 rounded-2xl font-bold">
          Back to Quizzes
        </Link>
      </div>
    );
  }

  if (!quiz) return null;

  // Results screen
  if (result) {
    const allCorrect = result.correct === result.total;
    const calm = typeof document !== "undefined" && document.body.classList.contains("calm-mode");
    return (
      <div className="h-full overflow-y-auto bg-[#FDF9F0] flex flex-col items-center justify-center p-4 sm:p-6 relative">
        <div
          aria-hidden="true"
          data-calm-hide
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              "radial-gradient(50% 40% at 50% 50%, rgba(52, 211, 153, 0.18) 0%, transparent 70%), radial-gradient(60% 50% at 100% 100%, rgba(255, 217, 61, 0.16) 0%, transparent 70%)",
          }}
        />
        <ConfettiBurst trigger={allCorrect && !calm} />
        <RibbonUnfurl trigger={allCorrect && !calm} text="PERFECT!" />
        <div
          className="max-w-lg w-full p-8 sm:p-12 text-center relative"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.55) 100%)",
            backdropFilter: "blur(22px) saturate(180%)",
            WebkitBackdropFilter: "blur(22px) saturate(180%)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
            borderRadius: "40px",
            boxShadow:
              "0 32px 64px -16px rgba(45, 67, 86, 0.25), 0 8px 24px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 0 0 2px rgba(52, 211, 153, 0.35)",
          }}
        >
          <div className="text-7xl sm:text-8xl mb-5 animate-bounce" data-calm-hide>
            {allCorrect ? "🏆" : result.accuracy >= 60 ? "⭐" : "💪"}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#3D3548] mb-3">
            {allCorrect ? "Perfect!" : result.accuracy >= 60 ? "Well done!" : "Keep practicing!"}
          </h1>
          <p className="text-xl sm:text-2xl font-bold text-[#707070] mb-6">
            You got <span className="text-green-600">{result.correct}</span> out of{" "}
            <span className="text-green-600">{result.total}</span>
          </p>
          <div
            className="p-5 sm:p-6 rounded-3xl mb-7"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 217, 61, 0.22) 0%, rgba(233, 100, 121, 0.18) 100%)",
              border: "1px solid rgba(255, 217, 61, 0.4)",
            }}
          >
            <div className="flex items-center justify-center gap-3 text-[#E96479]">
              <Star size={28} fill="currentColor" />
              <span className="text-2xl sm:text-3xl font-black">+{result.xpEarned} XP</span>
            </div>
            <p className="text-sm font-bold text-[#707070] mt-2">
              You're now Level {result.level} with {result.xp} total XP
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setAnswers({});
                setCurrentIdx(0);
                setResult(null);
                setLoading(true);
                fetch(`/api/child/quiz/${module}`)
                  .then((r) => r.json())
                  .then((q) => {
                    setQuiz(q);
                    setLoading(false);
                  });
              }}
              className="flex items-center justify-center gap-2 bg-[#FFD93D] text-[#4D455D] px-6 py-4 rounded-2xl font-black text-xl hover:scale-105 transition-transform active:scale-95"
            >
              <RefreshCcw size={20} /> Try Again
            </button>
            <button
              onClick={() => router.push("/child/quiz")}
              className="bg-[#E96479] text-white px-6 py-4 rounded-2xl font-black text-xl hover:scale-105 transition-transform active:scale-95"
            >
              Pick Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentIdx];
  const selected = answers[question.id];
  const total = quiz.questions.length;
  const progress = Math.round(((currentIdx + 1) / total) * 100);

  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      {/* Themed animated bg behind the quiz */}
      <div
        aria-hidden="true"
        data-calm-hide
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 0%, rgba(52, 211, 153, 0.16) 0%, transparent 70%), radial-gradient(60% 50% at 100% 100%, rgba(96, 165, 250, 0.14) 0%, transparent 70%)",
        }}
      />

      <header className="max-w-3xl mx-auto flex items-center justify-between mb-6 sm:mb-8 relative z-10">
        <Link
          href="/child/quiz"
          className="flex items-center gap-2 bg-white/85 backdrop-blur-md border border-white/60 px-4 py-2 rounded-2xl font-bold text-[#3D3548] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Exit
        </Link>
        <div className="text-xs sm:text-sm font-black text-[#3D3548] uppercase tracking-widest bg-white/80 backdrop-blur-md border border-white/60 px-3 py-2 rounded-full shadow-sm">
          Question {currentIdx + 1} of {total}
        </div>
        <button
          onClick={() => setPaused(true)}
          aria-label="Pause quiz"
          className="flex items-center gap-2 text-[#3D3548] px-4 py-2 rounded-2xl font-black shadow-sm hover:shadow-md transition-all active:scale-95"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 217, 61, 0.92) 0%, rgba(245, 200, 75, 0.92) 100%)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
          }}
        >
          <Pause size={18} fill="currentColor" />
          Pause
        </button>
      </header>

      {/* Progress bar — frosted */}
      <div className="max-w-3xl mx-auto mb-8 sm:mb-12 relative z-10">
        <div
          className="w-full h-3 sm:h-4 rounded-full overflow-hidden border border-white/60"
          style={{
            background: "rgba(244, 236, 218, 0.5)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #34D399 0%, #10B981 50%, #059669 100%)",
              boxShadow: "0 0 12px rgba(16, 185, 129, 0.5)",
            }}
          ></div>
        </div>
      </div>

      <div
        className="max-w-3xl mx-auto p-7 sm:p-10 md:p-14 relative z-10"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.55) 100%)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          borderRadius: "40px",
          boxShadow:
            "0 32px 64px -16px rgba(45, 67, 86, 0.25), 0 8px 24px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
        }}
      >
        <div
          className="text-6xl text-center mb-5 drop-shadow-md"
          data-calm-hide
        >
          {quiz.emoji}
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#3D3548] text-center mb-8 sm:mb-10 leading-tight">
          {question.prompt}
        </h2>

        <div className="flex flex-col gap-4">
          {question.options.map((opt, idx) => {
            const isSelected = selected === idx;
            const isCorrect = idx === question.correctIndex;
            // After reveal, color all buttons by correctness (not just the picked one)
            // so the kid sees both their pick and the right answer at a glance.
            let stateClass: string;
            if (revealed) {
              if (isCorrect) {
                stateClass = "bg-green-500 text-white border-green-600 shadow-lg";
              } else if (isSelected) {
                stateClass = "bg-red-500 text-white border-red-600 shadow-lg";
              } else {
                stateClass = "bg-[#F8F9FA] text-[#4D455D]/50 border-transparent";
              }
            } else if (isSelected) {
              stateClass = "bg-green-500 text-white border-green-600 shadow-lg";
            } else {
              stateClass = "bg-[#F8F9FA] text-[#4D455D] border-transparent hover:border-green-200 hover:bg-green-50";
            }
            return (
              <button
                key={idx}
                onClick={() => handleAnswer(question.id, idx)}
                disabled={revealed}
                className={`p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl font-black text-sm sm:text-base md:text-lg text-left transition-all active:scale-95 flex items-center justify-between gap-2 border-2 sm:border-4 min-h-[56px] disabled:cursor-default ${stateClass}`}
              >
                <span className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <span
                    aria-hidden="true"
                    className="cb-shape items-center justify-center w-8 h-8 rounded-lg font-black text-base"
                    style={{
                      background: isSelected || (revealed && isCorrect) ? "#FFFFFF" : "#E5E5E5",
                      color: revealed && isCorrect ? "#0F5D2A" : isSelected ? (revealed && !isCorrect ? "#7A1F1F" : "#0F5D2A") : "#3D3548",
                    }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="line-clamp-2 break-words">{opt}</span>
                </span>
                {revealed && isCorrect && <Check size={22} className="flex-shrink-0" />}
                {revealed && isSelected && !isCorrect && <X size={22} className="flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Per-question feedback banner — only shown after the kid picks. */}
        {revealed && (
          <div
            className={`mt-6 p-4 sm:p-5 rounded-2xl border-2 ${
              selected === question.correctIndex
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
            role="status"
            aria-live="polite"
          >
            <p className="font-black text-base sm:text-lg mb-1 flex items-center gap-2">
              {selected === question.correctIndex ? (
                <>
                  <Check size={20} /> Nice work!
                </>
              ) : (
                <>
                  <Sparkles size={20} /> The answer is{" "}
                  <span className="underline">{question.options[question.correctIndex]}</span>
                </>
              )}
            </p>
            {question.explanation && (
              <p className="text-sm sm:text-base font-bold opacity-90">
                {question.explanation}
              </p>
            )}
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <button
            onClick={handleNext}
            disabled={!revealed || submitting}
            className="bg-[#E96479] text-white px-10 py-4 rounded-3xl font-black text-xl shadow-lg hover:scale-105 transition-transform active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {submitting
              ? "Submitting..."
              : currentIdx === total - 1
              ? "Finish Quiz"
              : "Next Question"}
          </button>
        </div>

        {error && (
          <p className="mt-4 text-center text-red-600 font-bold flex items-center justify-center gap-2">
            <X size={18} /> {error}
          </p>
        )}
      </div>

      {paused && (
        <div
          role="dialog"
          aria-label="Quiz paused"
          className="fixed inset-0 z-[100] bg-[#3D3548]/70 backdrop-blur-sm flex items-center justify-center p-6"
        >
          <div className="bg-[#FDF9F0] rounded-[40px] border-4 border-[#F5C84B] shadow-2xl max-w-md w-full p-10 text-center">
            <div className="text-6xl mb-3">😌</div>
            <h2 className="text-3xl font-black text-[#3D3548] mb-3">
              Take your time
            </h2>
            <p className="text-[#3D3548]/80 font-bold mb-6">
              Your quiz is paused. Stretch, blink, or take a sip of water — your
              progress is saved. There&apos;s no time pressure here.
            </p>
            <button
              onClick={() => setPaused(false)}
              className="inline-flex items-center gap-2 bg-[#D9536C] hover:bg-[#B84158] text-white px-8 py-4 rounded-full font-black text-lg transition-colors active:scale-95"
            >
              <Play size={20} fill="currentColor" />
              Resume Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
