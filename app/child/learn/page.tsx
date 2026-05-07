"use client";

import { Hash, Languages, Palette, ArrowRight, PenTool, Sparkles } from "lucide-react";
import PremiumHero from "@/components/premium/PremiumHero";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";

interface LearnModule {
  title: string;
  desc: string;
  icon: React.ReactNode;
  link: string;
  tint: string;
  accent: string;
  badge?: string;
}

const MODULES: LearnModule[] = [
  {
    title: "Trace & Practice",
    desc: "Practise any letter or number — uppercase, lowercase, digits!",
    icon: <PenTool size={44} className="text-[#D9536C]" />,
    link: "/child/learn/trace-test",
    tint: "rgba(217, 83, 108, 0.22)",
    accent: "#D9536C",
    badge: "FREE PLAY",
  },
  {
    title: "English ABC",
    desc: "Learn A to Z by tracing — earn ✓ for each letter you master!",
    icon: <Languages size={48} className="text-[#E96479]" />,
    link: "/child/learn/alphabets/english",
    tint: "rgba(233, 100, 121, 0.2)",
    accent: "#E96479",
    badge: "TRACE",
  },
  {
    title: "اردو الف ب",
    desc: "اردو حروف تہجی سیکھیں",
    icon: <span className="text-5xl font-black text-blue-500 font-urdu">ا ب ج</span>,
    link: "/child/learn/alphabets/urdu",
    tint: "rgba(96, 165, 250, 0.22)",
    accent: "#3B82F6",
  },
  {
    title: "Magic Numbers",
    desc: "Trace 0 to 9 and earn your number badges!",
    icon: <Hash size={48} className="text-green-500" />,
    link: "/child/learn/numbers",
    tint: "rgba(52, 211, 153, 0.22)",
    accent: "#22C55E",
    badge: "TRACE",
  },
  {
    title: "Colors & Shapes",
    desc: "Red, Blue, Circles, Squares!",
    icon: <Palette size={48} className="text-purple-500" />,
    link: "/child/learn/colors-shapes",
    tint: "rgba(168, 85, 247, 0.22)",
    accent: "#9333EA",
  },
];

export default function LearningHub() {
  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Learn"
          title="Learning Quest"
          subtitle="Pick your adventure today!"
          gradient="linear-gradient(135deg, #60A5FA 0%, #818CF8 50%, #E96479 100%)"
          mascot="proud"
        />

        <EntranceStagger
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6"
          amount={28}
        >
          {MODULES.map((m) => (
            <GlassCard
              key={m.title}
              href={m.link}
              tint={m.tint}
              className="p-7 sm:p-9"
            >
              {m.badge && (
                <div
                  className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${m.accent}, #FFD93D)`,
                  }}
                  data-calm-hide
                >
                  <Sparkles size={10} />
                  {m.badge}
                </div>
              )}
              <div className="flex items-start gap-5">
                <div
                  className="flex-shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${m.tint}, rgba(255,255,255,0.5))`,
                    border: `1px solid ${m.tint}`,
                  }}
                >
                  {m.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] mb-1.5 leading-tight">
                    {m.title}
                  </h2>
                  <p className="text-[#707070] font-bold text-sm sm:text-base">
                    {m.desc}
                  </p>
                </div>
              </div>

              <div
                className="mt-6 flex items-center gap-2 font-black uppercase tracking-widest text-xs sm:text-sm group-hover:gap-3 transition-all"
                style={{ color: m.accent }}
              >
                Start Learning <ArrowRight size={16} />
              </div>
            </GlassCard>
          ))}
        </EntranceStagger>
      </div>
    </div>
  );
}
