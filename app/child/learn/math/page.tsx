"use client";

import Link from "next/link";
import { Play, Calculator } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface MathModule {
  title: string;
  desc: string;
  link: string;
  emoji: string;
  gradient: string;
  solid: string;
  badge: string;
  pattern: "dots" | "stripes" | "none";
  tilt: "-1" | "1";
}

const MODULES: MathModule[] = [
  {
    title: "Pahaday",
    desc: "Multiplication tables 2 to 15 — Pakistani school chant style!",
    link: "/child/learn/math/pahaday",
    emoji: "✖️",
    gradient: "linear-gradient(135deg, #E11D48 0%, #FB7185 50%, #FBBF24 100%)",
    solid: "#E11D48",
    badge: "TABLES",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Adding Magic",
    desc: "1+1, 5+3, 12+7 — easy, medium, hard!",
    link: "/child/learn/math/add",
    emoji: "➕",
    gradient: "linear-gradient(135deg, #0284C7 0%, #38BDF8 50%, #7DD3FC 100%)",
    solid: "#0284C7",
    badge: "ADD",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Take Away Time",
    desc: "Subtract little, subtract big — find what's left!",
    link: "/child/learn/math/subtract",
    emoji: "➖",
    gradient: "linear-gradient(135deg, #A21CAF 0%, #C084FC 50%, #DDD6FE 100%)",
    solid: "#A21CAF",
    badge: "SUBTRACT",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Rupee Magic",
    desc: "Count rupees and coins — Pakistani money!",
    link: "/child/learn/math/money",
    emoji: "💰",
    gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 50%, #FCD34D 100%)",
    solid: "#CA8A04",
    badge: "RUPEES",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Even or Odd?",
    desc: "Spot pairs and lonely numbers!",
    link: "/child/learn/math/even-odd",
    emoji: "🎲",
    gradient: "linear-gradient(135deg, #0D9488 0%, #2DD4BF 50%, #99F6E4 100%)",
    solid: "#0D9488",
    badge: "PAIRS",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Tick Tock Clock",
    desc: "Read the time on the clock — easy to tricky!",
    link: "/child/learn/math/clock",
    emoji: "🕐",
    gradient: "linear-gradient(135deg, #6366F1 0%, #A78BFA 50%, #C4B5FD 100%)",
    solid: "#6366F1",
    badge: "TIME",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Roti Fractions",
    desc: "How much roti is shaded? Halves, quarters, more!",
    link: "/child/learn/math/fractions",
    emoji: "🫓",
    gradient: "linear-gradient(135deg, #EA580C 0%, #FB923C 50%, #FCD34D 100%)",
    solid: "#EA580C",
    badge: "FRACTIONS",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Block Numbers",
    desc: "Count hundreds, tens, ones — find the number!",
    link: "/child/learn/math/place-value",
    emoji: "🧱",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #A78BFA 50%, #DDD6FE 100%)",
    solid: "#7C3AED",
    badge: "PLACE VALUE",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "اردو میں گنتی",
    desc: "Counting in Urdu — ek, do, teen!",
    link: "/child/learn/math/urdu-counting",
    emoji: "🔟",
    gradient: "linear-gradient(135deg, #E11D48 0%, #FB7185 50%, #FBBF24 100%)",
    solid: "#E11D48",
    badge: "URDU",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Number Line",
    desc: "Find the number on the line — easy to tricky!",
    link: "/child/learn/math/number-line",
    emoji: "📏",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #38BDF8 50%, #7DD3FC 100%)",
    solid: "#0EA5E9",
    badge: "POSITION",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Skip Counting",
    desc: "Count by 2s, 5s, 10s — what comes next?",
    link: "/child/learn/math/skip-count",
    emoji: "⏩",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #5EEAD4 100%)",
    solid: "#0F766E",
    badge: "PATTERN",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Count With Me",
    desc: "Tap to count up to 10 — apples, stars, hearts!",
    link: "/child/learn/math/count",
    emoji: "🔢",
    gradient: "linear-gradient(135deg, #2563EB 0%, #60A5FA 50%, #93C5FD 100%)",
    solid: "#2563EB",
    badge: "COUNT",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Bigger or Smaller?",
    desc: "Pick the bigger number — who wins?",
    link: "/child/learn/math/compare",
    emoji: "⚖️",
    gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #BEF264 100%)",
    solid: "#15803D",
    badge: "COMPARE",
    pattern: "dots",
    tilt: "-1",
  },
];

/**
 * Math hub — v3 entry point.
 *
 * Three tiles for now: pahaday memoriser (the flagship, hits the
 * "stuck on tables" parent pain), tap-and-count (KG-level number
 * sense), bigger/smaller (comparison drill). Addition / subtraction /
 * place value land in v3.5.
 */
export default function MathHubPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Math Magic"
          subtitle="Tables, counting, and number wizardry!"
          icon={<Calculator className="text-[#E11D48]" />}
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
                className="relative rounded-3xl overflow-hidden p-5 sm:p-7 text-white flex flex-col min-h-[180px] shadow-lg"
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
      </div>
    </div>
  );
}
