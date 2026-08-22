"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home,
  Play,
  RefreshCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import KaraokeText from "@/components/learn/reading/KaraokeText";
import { playChime, playClick, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  URDU_STORIES,
  masteryKey,
  type UrduStory,
} from "@/lib/learn/reading/urdu/stories";
import { urduNumber } from "@/lib/urdu-numerals";

// Renamed from default export → named StoriesInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function StoriesInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fetchedOnce = useRef(false);
  const { recordCorrect } = useJuice();

  const story = URDU_STORIES[idx];

  useEffect(() => {
    if (fetchedOnce.current) return;
    fetchedOnce.current = true;
    fetch("/api/child/learn/trace-attempt", {
      method: "GET",
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data: { masteredLetters?: string[] }) => {
        const next = new Set<number>();
        for (const key of data.masteredLetters ?? []) {
          const m = key.match(/^read_story_ur:(\d+)$/);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
      })
      .catch(() => {});
  }, []);

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= URDU_STORIES.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function handleStoryMastered() {
    if (!story || learnt.has(story.number)) return;
    playFanfare();
    recordCorrect({ color: story.color });
    const next = new Set(learnt);
    next.add(story.number);
    setLearnt(next);
    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(story.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === URDU_STORIES.length) {
      setShowConfetti(true);
      setDoneAll(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }

  if (!story) return null;

  const isLast = idx === URDU_STORIES.length - 1;
  const isFirst = idx === 0;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/reading/urdu"
            title="مل کر پڑھیں"
            subtitle={`${learnt.size} / ${URDU_STORIES.length} stories ✓ · Urdu Read-Along`}
            rightSlot={<ComboMeter color={story.color} />}
          />

          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {URDU_STORIES.map((s, i) => (
              <span
                key={i}
                className="w-2.5 h-2.5 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? s.color
                      : learnt.has(s.number)
                        ? s.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(s.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.4)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <StoryCard
            key={story.number}
            story={story}
            isLearnt={learnt.has(story.number)}
            direction={direction}
            onMastered={handleStoryMastered}
          />
        </div>

        <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full max-w-xl mx-auto">
          <button
            onClick={() => go(-1)}
            disabled={isFirst}
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
            aria-label="Previous"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: story.color }}
            aria-label="Next"
          >
            <span className="font-urdu">اگلا</span> <ArrowRight size={16} />
          </button>
          <Link
            href="/child/learn/reading/urdu"
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
            aria-label="Back"
          >
            <Home size={18} />
          </Link>
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

type Phase =
  | { kind: "intro" }
  | { kind: "reading"; sentenceIdx: number }
  | { kind: "questions"; qIdx: number; correctSoFar: number }
  | { kind: "complete" };

function StoryCard({
  story,
  isLearnt,
  direction,
  onMastered,
}: {
  story: UrduStory;
  isLearnt: boolean;
  direction: "forward" | "back";
  onMastered: () => void;
}) {
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });

  function startReading() {
    playChime();
    setPhase({ kind: "reading", sentenceIdx: 0 });
  }

  function onSentenceDone() {
    if (phase.kind !== "reading") return;
    const next = phase.sentenceIdx + 1;
    if (next >= story.sentences.length) {
      // Pause before transitioning to comprehension questions so the
      // last sentence has time to fully register.
      setTimeout(
        () => setPhase({ kind: "questions", qIdx: 0, correctSoFar: 0 }),
        700,
      );
    } else {
      // Generous between-sentence pause — kids need time to register
      // one sentence finishing before the next starts.
      setTimeout(
        () => setPhase({ kind: "reading", sentenceIdx: next }),
        900,
      );
    }
  }

  function handleCorrect() {
    if (phase.kind !== "questions") return;
    playChime();
    const correctSoFar = phase.correctSoFar + 1;
    const nextQ = phase.qIdx + 1;
    if (nextQ >= story.questions.length) {
      setPhase({ kind: "complete" });
      if (correctSoFar === story.questions.length) {
        setTimeout(() => onMastered(), 800);
      }
    } else {
      setTimeout(
        () => setPhase({ kind: "questions", qIdx: nextQ, correctSoFar }),
        900,
      );
    }
  }

  return (
    <div
      className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
      style={{
        animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
    >
      <div
        className="h-2 sm:h-3 w-full flex-shrink-0"
        style={{ background: story.color }}
        aria-hidden
      />
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
          style={{ background: `${story.color}15`, color: story.color }}
        >
          Story {story.number} / {URDU_STORIES.length}
        </div>

        {phase.kind === "intro" && (
          <div className="flex-1 flex flex-col items-center justify-center w-full">
            <div
              className="flex-shrink-0"
              style={{
                fontSize: "clamp(4rem, 18vw, 7rem)",
                lineHeight: 1,
                filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.12))",
              }}
              aria-hidden
            >
              {story.emoji}
            </div>
            <h2
              className="font-black font-urdu mt-3 text-center"
              style={{
                color: story.color,
                fontSize: "clamp(1.75rem, 7.5vw, 2.5rem)",
                lineHeight: 2.1,
                paddingBottom: "0.2em",
              }}
              dir="rtl"
            >
              {story.title}
            </h2>
            <div
              className="text-sm sm:text-base text-[#707070] mt-1 text-center"
              style={{ lineHeight: 1.5 }}
            >
              {story.titleEnglish}
            </div>
            <button
              type="button"
              onClick={startReading}
              className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white"
              style={{ background: story.color }}
            >
              <Play size={16} fill="currentColor" />{" "}
              <span className="font-urdu">کہانی پڑھیں</span>
            </button>
            {isLearnt && (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 mt-3">
                <Check size={12} /> Already mastered
              </span>
            )}
          </div>
        )}

        {phase.kind === "reading" && (
          <div className="flex-1 flex flex-col items-center justify-center w-full px-2">
            <div
              className="text-[10px] font-black uppercase tracking-widest mb-3"
              style={{ color: story.color }}
            >
              <span className="font-urdu">
                جملہ {urduNumber(phase.sentenceIdx + 1)} / {urduNumber(story.sentences.length)}
              </span>
            </div>
            <KaraokeText
              key={phase.sentenceIdx}
              sentence={story.sentences[phase.sentenceIdx]}
              color={story.color}
              active
              lang="ur"
              onComplete={onSentenceDone}
            />
            <div
              className="text-sm sm:text-base text-[#707070] mt-3 text-center italic"
              style={{ lineHeight: 1.5 }}
            >
              {story.sentencesEnglish[phase.sentenceIdx]}
            </div>
          </div>
        )}

        {phase.kind === "questions" && (
          <QuestionView
            key={phase.qIdx}
            question={story.questions[phase.qIdx]}
            qNum={phase.qIdx + 1}
            qTotal={story.questions.length}
            color={story.color}
            onCorrect={handleCorrect}
          />
        )}

        {phase.kind === "complete" && (
          <div className="flex-1 flex flex-col items-center justify-center w-full">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={88} />
            </div>
            <h2
              className="font-black font-urdu mt-3 text-center"
              style={{
                color: story.color,
                fontSize: "clamp(1.5rem, 6vw, 2rem)",
                lineHeight: 2,
                paddingBottom: "0.2em",
              }}
            >
              {isLearnt ? "ماشاءاللّٰہ!" : "کہانی ختم!"}
            </h2>
            <p className="text-sm font-bold text-[#707070] mt-1 text-center px-3">
              {isLearnt
                ? "You read the whole Urdu story and answered every question."
                : "Tap Next to try the next story."}
            </p>
            <button
              type="button"
              onClick={() => setPhase({ kind: "intro" })}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-black text-xs shadow active:scale-95"
              style={{
                background: "white",
                color: story.color,
                border: `2px solid ${story.color}30`,
              }}
            >
              <Volume2 size={12} />{" "}
              <span className="font-urdu">دوبارہ پڑھیں</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionView({
  question,
  qNum,
  qTotal,
  color,
  onCorrect,
}: {
  question: UrduStory["questions"][number];
  qNum: number;
  qTotal: number;
  color: string;
  onCorrect: () => void;
}) {
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  function handle(option: string) {
    if (solved) return;
    if (option === question.answer) {
      setSolved(true);
      onCorrect();
    } else {
      playClick();
      setWrongPick(option);
      setTimeout(() => setWrongPick(null), 500);
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full">
      <div
        className="text-[10px] font-black uppercase tracking-widest"
        style={{ color }}
      >
        <span className="font-urdu">
          سوال {urduNumber(qNum)} / {urduNumber(qTotal)}
        </span>
      </div>
      <p
        className="font-black font-urdu text-[#3D3548] mt-2 text-center"
        style={{
          fontSize: "clamp(1.2rem, 5vw, 1.6rem)",
          lineHeight: 2.2,
          paddingBottom: "0.2em",
          direction: "rtl",
        }}
      >
        {question.prompt}
      </p>

      <div className="flex-1" aria-hidden />

      <div
        className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-md flex-shrink-0"
        style={{ direction: "rtl" }}
        aria-label="Answer options"
      >
        {question.options.map((opt) => {
          const isWrong = wrongPick === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handle(opt)}
              className="rounded-2xl font-black font-urdu shadow-sm active:scale-95 transition-all text-center flex items-center justify-center"
              style={{
                background: isWrong ? "#FEF3C7" : "white",
                color: isWrong ? "#A16207" : color,
                border: isWrong ? "3px solid #F59E0B" : `3px solid ${color}`,
                fontSize: "clamp(0.95rem, 4.2vw, 1.3rem)",
                lineHeight: 1,
                paddingTop: "0.25em",
                paddingBottom: "0.55em",
                paddingInline: "0.5em",
                height: "clamp(58px, 14vw, 78px)",
                direction: "rtl",
                animation: isWrong
                  ? "wt-jiggle 400ms ease-out 1 both"
                  : undefined,
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DoneScreen({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            zIndex: 30,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            color: "#3D3548",
          }}
        >
          <X size={18} />
        </button>
        <div
          onClick={(e) => e.stopPropagation()}
          className="rounded-3xl text-center p-6 sm:p-8"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(15,118,110,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-urdu text-[#0F766E] mt-1">
              تم اُردو پڑھ سکتے ہو!
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You climbed all 7 rungs of the Urdu Reading Ladder. Both
              English and Urdu reading ladders are now complete!
            </p>
            <div className="flex items-center gap-1 mt-1" aria-hidden>
              {[1, 2, 3].map((s) => (
                <Sparkles
                  key={s}
                  className="text-[#FFD93D]"
                  fill="#FFD93D"
                  size={28}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 mt-5 w-full">
              <button
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <RefreshCcw size={16} /> Read again
              </button>
              <Link
                href="/child/learn/reading/urdu"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> Back
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
