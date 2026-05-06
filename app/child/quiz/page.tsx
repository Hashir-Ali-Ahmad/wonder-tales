"use client";

import { Sparkles, ArrowRight } from "lucide-react";
import { ALL_QUIZZES } from "@/lib/quiz-data";
import PremiumHero from "@/components/premium/PremiumHero";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";

export default function QuizPickerPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="quiz" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Challenge"
          title="Mastery Quiz"
          subtitle="Pick a challenge and earn stars!"
          gradient="linear-gradient(135deg, #34D399 0%, #10B981 50%, #059669 100%)"
          mascot="thinking"
        />

        <EntranceStagger
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          amount={28}
        >
          {ALL_QUIZZES.map((quiz) => (
            <GlassCard
              key={quiz.module}
              href={`/child/quiz/${quiz.module}`}
              tint="rgba(52, 211, 153, 0.22)"
              className="p-6 sm:p-7"
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl mb-4"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(52, 211, 153, 0.18) 0%, rgba(255,255,255,0.5) 100%)",
                  border: "1px solid rgba(52, 211, 153, 0.3)",
                }}
              >
                {quiz.emoji}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] mb-1.5 leading-tight">
                {quiz.title}
              </h2>
              <p className="text-[#707070] font-bold text-sm">
                {quiz.description}
              </p>
              <div className="mt-5 flex items-center gap-2 text-green-700 font-black group-hover:gap-3 transition-all uppercase tracking-widest text-xs">
                Start Quiz <ArrowRight size={14} />
              </div>
              <p className="mt-3 text-[10px] font-bold text-[#A0A0A0] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={10} className="text-[#FFD93D]" />
                5 questions · 20 XP each
              </p>
            </GlassCard>
          ))}
        </EntranceStagger>
      </div>
    </div>
  );
}
