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
  ArrowLeft,
  Sparkles,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";
import { WonderOwl } from "@/components/Mascot";

interface LearnModule {
  title: string;
  desc: string;
  Icon: LucideIcon;
  customIcon?: React.ReactNode;
  link: string;
  gradient: string;
  solid: string;
  pattern: "dots" | "stripes" | "none";
  tilt: "-1" | "1";
  badge?: string;
}

interface Academy {
  key: string;
  title: string;
  urdu: string;
  intro: string;
  accent: string;
  icon: React.ReactNode;
  modules: LearnModule[];
}

/* ------------------------------------------------------------------ */
/*                         MODULE CATALOG                             */
/* ------------------------------------------------------------------ */

const ACADEMIES: Academy[] = [
  {
    key: "reading",
    title: "Reading & Writing",
    urdu: "پڑھنا اور لکھنا",
    intro:
      "Trace letters, blend sounds into words, then read your first stories.",
    accent: "#E11D48",
    icon: <BookText size={20} />,
    modules: [
      {
        title: "Reading Ladder",
        desc: "Blend letters → words → sentences → stories!",
        Icon: BookText,
        link: "/child/learn/reading",
        gradient:
          "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FBBF24 100%)",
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
        gradient:
          "linear-gradient(135deg, #D9536C 0%, #FF9F66 50%, #FFD93D 100%)",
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
        title: "اردو الف ب",
        desc: "اردو حروف تہجی سیکھیں",
        Icon: Languages,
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
        badge: "URDU",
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
        desc: "Animals, fruits, colours, family — words from your world!",
        Icon: BookOpen,
        link: "/child/learn/vocab",
        gradient:
          "linear-gradient(135deg, #F97316 0%, #FBBF24 50%, #84CC16 100%)",
        solid: "#EA580C",
        pattern: "dots",
        tilt: "-1",
        badge: "VOCAB",
      },
    ],
  },
  {
    key: "math",
    title: "Math & Shapes",
    urdu: "ریاضی اور شکلیں",
    intro:
      "Numbers, counting, pahaday tables, colours and shapes — everyday math made playful.",
    accent: "#059669",
    icon: <Calculator size={20} />,
    modules: [
      {
        title: "Math Magic",
        desc: "Pahaday tables, counting and number wizardry!",
        Icon: Calculator,
        link: "/child/learn/math",
        gradient:
          "linear-gradient(135deg, #E11D48 0%, #FB7185 50%, #FBBF24 100%)",
        solid: "#E11D48",
        pattern: "dots",
        tilt: "1",
        badge: "MATH",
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
        title: "Colours & Shapes",
        desc: "Red, Blue, Circles, Squares!",
        Icon: Palette,
        link: "/child/learn/colors-shapes",
        gradient: "linear-gradient(135deg, #9333EA 0%, #D8B4FE 100%)",
        solid: "#9333EA",
        pattern: "stripes",
        tilt: "1",
      },
    ],
  },
  {
    key: "world",
    title: "World & Faith",
    urdu: "دنیا اور دین",
    intro:
      "Islamic studies, Pakistan studies, and the science of the world around them.",
    accent: "#0F766E",
    icon: <Star size={20} />,
    modules: [
      {
        title: "Islamic Studies",
        desc: "Qaida, Kalimas and daily duas — اسلامیات",
        Icon: Star,
        link: "/child/learn/islamic",
        gradient:
          "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FBBF24 100%)",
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
        gradient:
          "linear-gradient(135deg, #01411C 0%, #15803D 50%, #FFFFFF 100%)",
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
        gradient:
          "linear-gradient(135deg, #1E1B4B 0%, #6366F1 50%, #4ADE80 100%)",
        solid: "#1E1B4B",
        pattern: "dots",
        tilt: "-1",
        badge: "SCIENCE",
      },
    ],
  },
];

const TOTAL_MODULES = ACADEMIES.reduce((s, a) => s + a.modules.length, 0);

/* ------------------------------------------------------------------ */
/*                            PAGE                                    */
/* ------------------------------------------------------------------ */

export default function LearningHub() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <AcademyHero />
        <AcademyJumpStrip />
        {ACADEMIES.map((a, i) => (
          <AcademySection key={a.key} academy={a} index={i} />
        ))}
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
        <GraduationCap size={12} className="text-[#E96479]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Academy
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          ACADEMY HERO                              */
/* ------------------------------------------------------------------ */

function AcademyHero() {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #4D96FF 0%, #7C3AED 55%, #E96479 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/30 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#4D96FF]/30 blur-3xl pointer-events-none"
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
              <WonderOwl size={36} mood="reading" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} /> {TOTAL_MODULES} modules · {ACADEMIES.length}{" "}
              academies
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Pick your <span className="text-[#FFD93D]">adventure</span>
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
            اپنا سفر چنیں
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Three academies, every one bilingual. Trace letters, count, learn
            about Islam and Pakistan, then explore science — at your pace.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                        ACADEMY JUMP STRIP                          */
/* ------------------------------------------------------------------ */

function AcademyJumpStrip() {
  return (
    <nav
      aria-label="Academy quick links"
      className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3"
    >
      {ACADEMIES.map((a) => (
        <a
          key={a.key}
          href={`#a-${a.key}`}
          className="group bg-white border border-[#E5E5E5] hover:border-[#FFD93D] rounded-2xl p-3 sm:p-4 flex items-center gap-3 transition-all hover:-translate-y-0.5 hover:shadow-md min-w-0"
        >
          <span
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
            style={{ backgroundColor: a.accent }}
            aria-hidden
          >
            {a.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-black text-[#3D3548] text-sm leading-tight truncate">
              {a.title}
            </p>
            {/* Nastaliq glyphs extend above the baseline more than Latin
                — `leading-tight` + truncate's overflow-hidden was clipping
                the top of letters like ھ/ک. Use a generous line-height,
                add a tiny top-pad, and let it overflow visibly so the
                ascenders aren't sliced. */}
            <p
              className="text-base mt-1"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                color: a.accent,
                lineHeight: 1.9,
                paddingTop: "0.2em",
                overflow: "visible",
                whiteSpace: "nowrap",
              }}
              dir="rtl"
              lang="ur"
            >
              {a.urdu}
            </p>
          </div>
          <span
            className="text-[10px] font-black uppercase tracking-widest tabular-nums shrink-0"
            style={{ color: a.accent }}
          >
            {a.modules.length}
          </span>
        </a>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/*                       ACADEMY SECTION                              */
/* ------------------------------------------------------------------ */

function AcademySection({
  academy,
  index,
}: {
  academy: Academy;
  index: number;
}) {
  return (
    <section
      id={`a-${academy.key}`}
      className="mt-10 sm:mt-14 scroll-mt-24"
    >
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 sm:mb-6">
        <div className="min-w-0 flex-1 flex items-center gap-3">
          <span
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
            style={{ backgroundColor: academy.accent }}
            aria-hidden
          >
            {academy.icon}
          </span>
          <div className="min-w-0">
            <p
              className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-1"
              style={{ color: academy.accent }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: academy.accent }}
              />
              Academy {index + 1} of {ACADEMIES.length}
            </p>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#3D3548] leading-tight">
              {academy.title}
            </h2>
            <p
              className="text-lg sm:text-xl mt-1"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                color: academy.accent,
                lineHeight: 1.9,
                paddingTop: "0.2em",
              }}
              dir="rtl"
              lang="ur"
            >
              {academy.urdu}
            </p>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest self-start sm:self-end shrink-0"
          style={{ backgroundColor: `${academy.accent}15`, color: academy.accent }}
        >
          <Sparkles size={11} className="shrink-0" />
          {academy.modules.length}{" "}
          {academy.modules.length === 1 ? "module" : "modules"}
        </span>
      </header>

      <p className="text-sm sm:text-base font-bold text-[#707070] leading-relaxed max-w-3xl mb-5 sm:mb-6">
        {academy.intro}
      </p>

      <EntranceStagger
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        amount={24}
      >
        {academy.modules.map((m) => (
          <ModuleCard key={m.title} module={m} />
        ))}
      </EntranceStagger>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          MODULE CARD                               */
/* ------------------------------------------------------------------ */

function ModuleCard({ module: m }: { module: LearnModule }) {
  return (
    <Link
      href={m.link}
      className={`group block hover:-translate-y-1 ${
        m.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"
      } transition-all`}
    >
      <div
        style={{ background: m.gradient }}
        className="relative rounded-3xl overflow-hidden p-5 sm:p-6 text-white flex flex-col min-h-[180px] shadow-lg"
      >
        {m.pattern === "dots" && (
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            aria-hidden
          />
        )}
        {m.pattern === "stripes" && (
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
            }}
            aria-hidden
          />
        )}

        {/* Soft glow corner */}
        <div
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col h-full">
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
            className="text-xl sm:text-2xl lg:text-3xl font-black leading-tight mt-3 tracking-tight"
            style={{ textShadow: "0 2px 4px rgba(0,0,0,0.25)" }}
          >
            {m.title}
          </h2>
          <p
            className="font-bold text-xs sm:text-sm mt-1 leading-snug text-white/95"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.25)" }}
          >
            {m.desc}
          </p>

          <div className="mt-auto pt-4">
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
  );
}
