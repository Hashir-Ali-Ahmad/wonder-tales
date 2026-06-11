"use client";

import Link from "next/link";
import {
  Hash,
  Languages,
  Palette,
  Play,
  PenTool,
  Pencil,
  ScanFace,
  Eye,
  Volume2,
  BookOpen,
  Calculator,
  Star,
  Flag,
  Microscope,
  BookText,
  type LucideIcon,
} from "lucide-react";
import PremiumHero from "@/components/premium/PremiumHero";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";

interface LearnModule {
  title: string;
  desc: string;
  Icon: LucideIcon;
  /** Custom inline icon node — used by Urdu (Nastaliq glyphs render
   *  as text, not a Lucide icon). Takes precedence over `Icon`. */
  customIcon?: React.ReactNode;
  link: string;
  /** CSS gradient applied to the whole card (matches the dashboard's
   *  bold treatment so the Learning Hub feels like the same family). */
  gradient: string;
  /** Solid colour — used for the "Let's Go" pill text. */
  solid: string;
  /** Pattern overlay: subtle dots, diagonal stripes, or nothing. */
  pattern: "dots" | "stripes" | "none";
  /** Hover tilt direction for variety across the grid. */
  tilt: "-1" | "1";
  badge?: string;
}

const MODULES: LearnModule[] = [
  {
    title: "Reading Ladder",
    desc: "Blend letters → words → sentences → stories!",
    Icon: BookText,
    link: "/child/learn/reading",
    gradient: "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FBBF24 100%)",
    solid: "#E11D48",
    pattern: "dots",
    tilt: "-1",
    badge: "READ",
  },
  {
    title: "Trace & Practice",
    desc: "Practise any letter or number — uppercase, lowercase, digits!",
    Icon: PenTool,
    link: "/child/learn/trace-test",
    gradient: "linear-gradient(135deg, #D9536C 0%, #FF9F66 50%, #FFD93D 100%)",
    solid: "#D9536C",
    pattern: "dots",
    tilt: "-1",
    badge: "FREE PLAY",
  },
  {
    title: "English ABC",
    desc: "Learn A to Z by tracing — earn ✓ for each letter you master!",
    Icon: Languages,
    link: "/child/learn/alphabets/english",
    gradient: "linear-gradient(135deg, #E11D48 0%, #FB7185 100%)",
    solid: "#E11D48",
    pattern: "stripes",
    tilt: "1",
    badge: "TRACE",
  },
  {
    title: "Letter Sounds",
    desc: "Hear a word — tap the letter it starts with!",
    Icon: Volume2,
    link: "/child/learn/phonics",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
    solid: "#7C3AED",
    pattern: "dots",
    tilt: "-1",
    badge: "PHONICS",
  },
  {
    title: "Match the Pairs",
    desc: "Memory game — match big and small letters!",
    Icon: ScanFace,
    link: "/child/learn/case-match",
    gradient: "linear-gradient(135deg, #A855F7 0%, #F0ABFC 100%)",
    solid: "#A855F7",
    pattern: "stripes",
    tilt: "1",
    badge: "MEMORY",
  },
  {
    title: "Spot the Difference",
    desc: "Tell apart b/d, p/q, m/n, 6/9 — the tricky ones!",
    Icon: Eye,
    link: "/child/learn/confusables",
    gradient: "linear-gradient(135deg, #DB2777 0%, #F9A8D4 100%)",
    solid: "#DB2777",
    pattern: "dots",
    tilt: "-1",
    badge: "DRILL",
  },
  {
    title: "Free Draw",
    desc: "Draw any letter from memory — no dotted guide!",
    Icon: Pencil,
    link: "/child/learn/free-draw",
    gradient: "linear-gradient(135deg, #059669 0%, #6EE7B7 100%)",
    solid: "#059669",
    pattern: "stripes",
    tilt: "1",
    badge: "RECALL",
  },
  {
    title: "Word Adventures",
    desc: "Animals, fruits, colors, family — words from your world!",
    Icon: BookOpen,
    link: "/child/learn/vocab",
    gradient: "linear-gradient(135deg, #F97316 0%, #FBBF24 50%, #84CC16 100%)",
    solid: "#EA580C",
    pattern: "dots",
    tilt: "-1",
    badge: "VOCAB",
  },
  {
    title: "Math Magic",
    desc: "Pahaday tables, counting and number wizardry!",
    Icon: Calculator,
    link: "/child/learn/math",
    gradient: "linear-gradient(135deg, #E11D48 0%, #FB7185 50%, #FBBF24 100%)",
    solid: "#E11D48",
    pattern: "dots",
    tilt: "1",
    badge: "MATH",
  },
  {
    title: "Islamic Studies",
    desc: "Qaida, Kalimas and daily duas — اسلامیات",
    Icon: Star,
    link: "/child/learn/islamic",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FBBF24 100%)",
    solid: "#0F766E",
    pattern: "dots",
    tilt: "-1",
    badge: "ISLAMIAT",
  },
  {
    title: "Pakistan & GK",
    desc: "Flag, provinces, heroes — پاکستان معلوماتِ عامہ",
    Icon: Flag,
    link: "/child/learn/pakistan",
    gradient: "linear-gradient(135deg, #01411C 0%, #15803D 50%, #FFFFFF 100%)",
    solid: "#01411C",
    pattern: "stripes",
    tilt: "1",
    badge: "PAKISTAN",
  },
  {
    title: "Science",
    desc: "My Body, 5 Senses, Solar System, Animals — سائنس",
    Icon: Microscope,
    link: "/child/learn/science",
    gradient: "linear-gradient(135deg, #1E1B4B 0%, #6366F1 50%, #4ADE80 100%)",
    solid: "#1E1B4B",
    pattern: "dots",
    tilt: "-1",
    badge: "SCIENCE",
  },
  {
    title: "اردو الف ب",
    desc: "اردو حروف تہجی سیکھیں",
    // Lucide doesn't ship Nastaliq glyphs; we render the script
    // directly. text-3xl + leading-none + overflow-hidden on the
    // tile container keeps it inside the rounded badge.
    Icon: Languages, // unused — customIcon takes precedence
    customIcon: (
      <span
        className="text-2xl sm:text-3xl font-black text-white font-urdu"
        style={{ lineHeight: 1.6, display: "inline-block" }}
      >
        ا ب ج
      </span>
    ),
    link: "/child/learn/alphabets/urdu",
    gradient: "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
    solid: "#2563EB",
    pattern: "none",
    tilt: "1",
    badge: "LEARN",
  },
  {
    title: "Magic Numbers",
    desc: "Trace 0 to 9 and earn your number badges!",
    Icon: Hash,
    link: "/child/learn/numbers",
    gradient: "linear-gradient(135deg, #059669 0%, #34D399 100%)",
    solid: "#059669",
    pattern: "dots",
    tilt: "-1",
    badge: "TRACE",
  },
  {
    title: "Colors & Shapes",
    desc: "Red, Blue, Circles, Squares!",
    Icon: Palette,
    link: "/child/learn/colors-shapes",
    gradient: "linear-gradient(135deg, #9333EA 0%, #D8B4FE 100%)",
    solid: "#9333EA",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Drawing Studio",
    desc: "Paint, colour-in and create — pick a picture or go blank!",
    Icon: Palette,
    link: "/child/draw",
    gradient: "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FACC15 100%)",
    solid: "#E11D48",
    pattern: "dots",
    tilt: "-1",
    badge: "PAINT",
  },
];

export default function LearningHub() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10 relative">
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
            // Bold gradient card — same visual language as the kid
            // dashboard's hub cards. White title + description sit
            // on a coloured surface, white "Let's Go" pill anchors
            // the CTA. No floating corner emoji here — the dashboard
            // hub uses them as a navigation flourish, the Learning
            // Hub already feels busy enough. Hover tilt alternates
            // per card for a playful staggered feel.
            //
            // All visual styling (radius, shadow, gradient) lives on
            // the inner <div> so the outer <Link> is a transparent
            // click target. The previous approach (radius+shadow on
            // both elements) caused a 1px white seam to peek through
            // at certain zoom levels because the two rounded edges
            // didn't anti-alias identically.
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
                  {/* Icon tile + optional badge on the same row — keeps
                      the hierarchy compact and the badge feels related
                      to the icon's category instead of floating off in
                      a corner. */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="bg-white/25 backdrop-blur-sm rounded-xl w-fit p-2 -rotate-6 group-hover:rotate-6 transition-transform overflow-hidden">
                      {m.customIcon ? (
                        m.customIcon
                      ) : (
                        <m.Icon className="text-white w-6 h-6 sm:w-7 sm:h-7" />
                      )}
                    </div>
                    {m.badge && (
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/95 shadow-sm"
                        style={{ color: m.solid }}
                        data-calm-hide
                      >
                        {m.badge}
                      </span>
                    )}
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
                      <Play
                        fill="currentColor"
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                      />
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
