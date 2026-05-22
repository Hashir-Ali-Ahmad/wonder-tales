"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface ScienceModule {
  title: string;
  titleUrdu?: string;
  desc: string;
  link: string;
  emoji: string;
  gradient: string;
  solid: string;
  badge: string;
  pattern: "dots" | "stripes" | "none";
  tilt: "-1" | "1";
}

/**
 * Science hub — §8 first wave.
 *
 * Foundational Class 1-3 science content every kid encounters at
 * school — the body and its parts, the 5 senses, the solar system,
 * and animals grouped by habitat. Future waves: plants, weather,
 * water cycle, materials.
 */
const MODULES: ScienceModule[] = [
  {
    title: "My Body",
    titleUrdu: "میرا جسم",
    desc: "Head, eyes, hands, heart — the parts of your body",
    link: "/child/learn/science/body",
    emoji: "🧒",
    gradient: "linear-gradient(135deg, #DC2626 0%, #F87171 50%, #FCA5A5 100%)",
    solid: "#DC2626",
    badge: "BODY",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "5 Senses",
    titleUrdu: "پانچ حسیات",
    desc: "Sight, hearing, smell, taste, touch — how we feel the world",
    link: "/child/learn/science/senses",
    emoji: "👀",
    gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 50%, #FCD34D 100%)",
    solid: "#CA8A04",
    badge: "SENSES",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Solar System",
    titleUrdu: "نظامِ شمسی",
    desc: "Sun, 8 planets, and our Moon — the big space family",
    link: "/child/learn/science/solar",
    emoji: "🪐",
    gradient: "linear-gradient(135deg, #1E1B4B 0%, #6366F1 50%, #C7D2FE 100%)",
    solid: "#1E1B4B",
    badge: "SPACE",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Animals & Habitats",
    titleUrdu: "جانور اور ان کے گھر",
    desc: "Jungle, farm, ocean, desert — where animals live",
    link: "/child/learn/science/animals",
    emoji: "🦁",
    gradient: "linear-gradient(135deg, #15803D 0%, #4ADE80 50%, #FDE68A 100%)",
    solid: "#15803D",
    badge: "ANIMALS",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Plants",
    titleUrdu: "پودے",
    desc: "Parts, growth, photosynthesis & Pakistani crops",
    link: "/child/learn/science/plants",
    emoji: "🌱",
    gradient: "linear-gradient(135deg, #15803D 0%, #84CC16 50%, #FEF08A 100%)",
    solid: "#15803D",
    badge: "PLANTS",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Weather & Seasons",
    titleUrdu: "موسم",
    desc: "Sun, clouds, rain, snow & Pakistan's 5 seasons",
    link: "/child/learn/science/weather",
    emoji: "🌦️",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #38BDF8 50%, #FDE68A 100%)",
    solid: "#0EA5E9",
    badge: "WEATHER",
    pattern: "stripes",
    tilt: "1",
  },
];

export default function ScienceHubPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Science — سائنس"
          subtitle="Body · Senses · Space · Animals · Plants · Weather"
        />

        <EntranceStagger
          className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
          amount={28}
        >
          {MODULES.map((m) => (
            <Link
              key={m.title}
              href={m.link}
              className={`group block hover:-translate-y-1 ${
                m.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"
              } transition-all`}
            >
              <div
                style={{ background: m.gradient }}
                className="relative rounded-3xl overflow-hidden p-5 sm:p-7 text-white flex flex-col min-h-[200px] shadow-lg"
              >
                {m.pattern === "dots" && (
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, white 1px, transparent 1px)",
                      backgroundSize: "18px 18px",
                    }}
                  />
                )}
                {m.pattern === "stripes" && (
                  <div
                    className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
                    }}
                  />
                )}

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="bg-white/25 backdrop-blur-sm rounded-xl w-fit px-3 py-2 -rotate-6 group-hover:rotate-6 transition-transform">
                      <span className="text-2xl sm:text-3xl leading-none" aria-hidden>
                        {m.emoji}
                      </span>
                    </div>
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/95 shadow-sm"
                      style={{ color: m.solid }}
                      data-calm-hide
                    >
                      {m.badge}
                    </span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-black leading-tight mt-3"
                    style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
                  >
                    {m.title}
                  </h2>
                  {m.titleUrdu && (
                    <p
                      className="font-urdu text-lg sm:text-xl font-black opacity-95 mt-0.5"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)", lineHeight: 1.6 }}
                    >
                      {m.titleUrdu}
                    </p>
                  )}
                  <p
                    className="font-bold text-sm sm:text-base mt-1"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                  >
                    {m.desc}
                  </p>

                  <div className="mt-auto pt-5">
                    <span
                      style={{ color: m.solid }}
                      className="inline-flex items-center gap-1.5 bg-white px-4 py-2 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider shadow group-hover:scale-105 transition-transform whitespace-nowrap"
                    >
                      Let&apos;s Go{" "}
                      <Play fill="currentColor" className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </EntranceStagger>

        <p className="text-center text-[11px] sm:text-xs text-[#707070] mt-6 sm:mt-8 max-w-2xl mx-auto leading-relaxed">
          Foundational Class 1-3 science: the parts of the body, the 5
          senses, our solar system, the animals around us, plants, and
          the weather. Water cycle and materials queued next wave.
        </p>
      </div>
    </div>
  );
}
