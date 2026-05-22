"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Play, Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface LadderRung {
  step: number;
  title: string;
  titleUrdu: string;
  desc: string;
  link: string;
  emoji: string;
  gradient: string;
  solid: string;
  badge: string;
  pattern: "dots" | "stripes" | "none";
  tilt: "-1" | "1";
  /** When true, the rung renders locked / "coming soon". */
  comingSoon?: boolean;
}

/**
 * English Reading Ladder hub — 7 progressive modules.
 *
 * Module 1 (Blend & Read) is live in v6.0.
 * Modules 2-7 ship in v6.1 → v6.3. They show as locked tiles with a
 * "Coming soon" chip so kids see the ladder ahead and parents know
 * what's queued.
 */
const RUNGS: LadderRung[] = [
  {
    step: 1,
    title: "Blend & Read",
    titleUrdu: "جوڑ کر پڑھیں",
    desc: "Tap c → a → t — hear them blend into 'cat'",
    link: "/child/learn/reading/english/blend",
    emoji: "🔤",
    gradient: "linear-gradient(135deg, #DC2626 0%, #F97316 50%, #FBBF24 100%)",
    solid: "#DC2626",
    badge: "M1 · CVC",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 2,
    title: "Word Builder",
    titleUrdu: "لفظ بنائیں",
    desc: "See the picture — drag letters to spell the word",
    link: "/child/learn/reading/english/builder",
    emoji: "🧩",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #38BDF8 50%, #FDE68A 100%)",
    solid: "#0EA5E9",
    badge: "M2 · SPELL",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 3,
    title: "Word Families",
    titleUrdu: "قافیہ",
    desc: "cat → bat → hat — make rhymes!",
    link: "/child/learn/reading/english/families",
    emoji: "🎵",
    gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #FDE68A 100%)",
    solid: "#16A34A",
    badge: "M3 · RHYME",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 4,
    title: "Sight Words",
    titleUrdu: "عام الفاظ",
    desc: "Words you just need to know: the, is, was, my",
    link: "/child/learn/reading/english/sight",
    emoji: "👁️",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #FBBF24 50%, #FEF3C7 100%)",
    solid: "#F59E0B",
    badge: "M4 · DOLCH",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 5,
    title: "Sentence Builder",
    titleUrdu: "جملہ بنائیں",
    desc: "Drag words into the right order to make a sentence",
    link: "/child/learn/reading/english/sentence",
    emoji: "📝",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #A78BFA 50%, #DDD6FE 100%)",
    solid: "#7C3AED",
    badge: "M5 · BUILD",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 6,
    title: "Fill the Blank",
    titleUrdu: "خالی جگہ پُر کریں",
    desc: "The cat ___ on the mat — drag the right word!",
    link: "/child/learn/reading/english/blanks",
    emoji: "✏️",
    gradient: "linear-gradient(135deg, #DB2777 0%, #F472B6 50%, #FBCFE8 100%)",
    solid: "#DB2777",
    badge: "M6 · CLOZE",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 7,
    title: "Read-Along Stories",
    titleUrdu: "مل کر پڑھیں",
    desc: "Short bilingual mini-stories with karaoke highlight",
    link: "/child/learn/reading/english/stories",
    emoji: "📖",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FDE68A 100%)",
    solid: "#0F766E",
    badge: "M7 · STORY",
    pattern: "dots",
    tilt: "-1",
  },
];

/** Tile-step → (prefix, total) map for live progress chips. */
const PROGRESS_CONFIG: Record<number, { prefix: string; total: number }> = {
  1: { prefix: "read_blend:", total: 50 },
  2: { prefix: "read_build:", total: 60 },
  3: { prefix: "read_family:", total: 15 },
  4: { prefix: "read_sight:", total: 50 },
  5: { prefix: "read_sentence:", total: 40 },
  6: { prefix: "read_blank:", total: 60 },
  7: { prefix: "read_story:", total: 10 },
};

export default function EnglishLadderPage() {
  // Live mastery counts for each live module — pulled once on mount so
  // the hub shows kid's progress without a flash of "0 ✓".
  const [counts, setCounts] = useState<Record<number, number> | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/child/learn/trace-attempt", {
      method: "GET",
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data: { masteredLetters?: string[] }) => {
        if (cancelled) return;
        const mastered = data.masteredLetters ?? [];
        const next: Record<number, number> = {};
        for (const [step, cfg] of Object.entries(PROGRESS_CONFIG)) {
          next[Number(step)] = mastered.filter((k) =>
            k.startsWith(cfg.prefix),
          ).length;
        }
        setCounts(next);
      })
      .catch(() => setCounts({}));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn/reading"
          title="English Reading Ladder"
          subtitle="7 modules · climb from letters → stories"
        />

        <EntranceStagger
          className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
          amount={28}
        >
          {RUNGS.map((m) => {
            const live = !m.comingSoon;
            const card = (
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
                    {m.comingSoon && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-black/40 text-white">
                        <Lock size={9} /> Soon
                      </span>
                    )}
                    {live && counts && PROGRESS_CONFIG[m.step] && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-white/95 text-emerald-700">
                        {counts[m.step] ?? 0} / {PROGRESS_CONFIG[m.step].total} ✓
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
                    className="font-urdu text-lg sm:text-xl font-black opacity-95 mt-0.5"
                    style={{
                      textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      lineHeight: 1.6,
                    }}
                  >
                    {m.titleUrdu}
                  </p>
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
                      {m.comingSoon ? "Locked" : "Let's Go"}{" "}
                      <Play
                        fill="currentColor"
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                      />
                    </span>
                  </div>
                </div>
              </div>
            );

            return m.comingSoon ? (
              <div
                key={m.step}
                className="block opacity-55 cursor-not-allowed"
                aria-disabled
              >
                {card}
              </div>
            ) : (
              <Link
                key={m.step}
                href={m.link}
                className={`group block hover:-translate-y-1 ${
                  m.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"
                } transition-all`}
              >
                {card}
              </Link>
            );
          })}
        </EntranceStagger>

        <p className="text-center text-[11px] sm:text-xs text-[#707070] mt-6 sm:mt-8 max-w-2xl mx-auto leading-relaxed px-4">
          Each module unlocks the next. Start with Blend & Read — tap
          letters, hear them join into words. Once you finish 50 CVC words,
          Word Builder opens up and you start spelling on your own.
        </p>
      </div>
    </div>
  );
}
