"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

const STORAGE_KEY = "wt-tour-completed";

type Step = {
  emoji: string;
  title: string;
  body: string;
};

const STEPS: Step[] = [
  {
    emoji: "👋",
    title: "Hi, I'm Wonder!",
    body: "I'll show you around. There's so much to do here — stories, books, cartoons, quizzes, and more!",
  },
  {
    emoji: "✨",
    title: "Make Your Own Stories",
    body: "Tap My Stories to read magical tales — or create your very own with a bit of magic.",
  },
  {
    emoji: "⭐",
    title: "Star Your Favorites",
    body: "When you find a story or cartoon you love, tap the star! All your favorites show up at the top.",
  },
  {
    emoji: "🏆",
    title: "Earn Stars and Badges",
    body: "Take quizzes, learn letters, and come back every day to grow your streak. Have fun!",
  },
];

/**
 * First-time onboarding for the child portal. Mounts on the dashboard,
 * checks localStorage for prior completion, and walks the kid through 4
 * steps with Wonder Owl. Skip + Done both mark the tour complete so it
 * never re-fires for that browser/device.
 */
export default function KidsTour() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const done = localStorage.getItem(STORAGE_KEY);
      if (!done) setShow(true);
    } catch {
      // localStorage blocked → skip the tour entirely (don't trap the kid)
    }
  }, []);

  function complete() {
    setShow(false);
    try {
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {}
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      complete();
    }
  }

  if (!mounted || !show) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wt-tour-title"
      data-calm-hide
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(61, 53, 72, 0.78)",
        backdropFilter: "blur(8px)",
        zIndex: 9050,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        className="bg-[#FDF9F0] rounded-[40px] border-4 border-[#FFD93D] shadow-2xl max-w-md w-full p-7 text-center relative"
      >
        <button
          onClick={complete}
          aria-label="Skip tour"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#3D3548] flex items-center justify-center"
        >
          <X size={18} />
        </button>

        <div className="flex justify-center mb-2">
          <WonderOwl size={88} mood={step === 0 ? "waving" : step === 3 ? "celebrating" : "default"} />
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/30 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest mb-3">
          <Sparkles size={12} className="text-[#D9536C]" /> Step {step + 1} of {STEPS.length}
        </div>

        <div className="text-5xl mb-2">{current.emoji}</div>
        <h2 id="wt-tour-title" className="text-2xl font-black text-[#3D3548] mb-2">
          {current.title}
        </h2>
        <p className="text-sm font-bold text-[#3D3548]/80 mb-5">{current.body}</p>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-1.5 mb-5" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span
              key={i}
              style={{
                width: i === step ? 22 : 8,
                height: 8,
                borderRadius: 9999,
                background: i === step ? "#D9536C" : "#E5E5E5",
                transition: "all 0.2s",
              }}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={complete}
            className="flex-1 bg-white border-2 border-[#E5E5E5] text-[#707070] hover:text-[#3D3548] hover:border-[#3D3548] px-5 py-3 rounded-full font-black text-sm transition-all active:scale-95"
          >
            Skip
          </button>
          <button
            onClick={next}
            className="flex-[2] inline-flex items-center justify-center gap-2 bg-[#D9536C] hover:bg-[#B84158] text-white px-6 py-3 rounded-full font-black text-sm shadow-lg active:scale-95 transition-all"
          >
            {isLast ? "Let's go!" : "Next"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
