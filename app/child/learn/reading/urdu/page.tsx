"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Play, Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface UrduRung {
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
  comingSoon?: boolean;
}

const RUNGS: UrduRung[] = [
  {
    step: 1,
    title: "Blend & Read",
    titleUrdu: "جوڑ کر پڑھیں",
    desc: "Tap each letter — watch them join into a word",
    link: "/child/learn/reading/urdu/blend",
    emoji: "🔤",
    gradient: "linear-gradient(135deg, #1D4ED8 0%, #6366F1 50%, #FBBF24 100%)",
    solid: "#1D4ED8",
    badge: "M1 · جوڑیں",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 2,
    title: "Word Builder",
    titleUrdu: "لفظ بنائیں",
    desc: "See the picture — drag letters right-to-left",
    link: "/child/learn/reading/urdu/builder",
    emoji: "🧩",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #38BDF8 50%, #FDE68A 100%)",
    solid: "#0EA5E9",
    badge: "M2 · بنائیں",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 3,
    title: "Word Families",
    titleUrdu: "اُردو قافیہ",
    desc: "آم → جام → نام — make rhymes!",
    link: "/child/learn/reading/urdu/families",
    emoji: "🎵",
    gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #FDE68A 100%)",
    solid: "#16A34A",
    badge: "M3 · قافیہ",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 4,
    title: "Sight Words",
    titleUrdu: "عام الفاظ",
    desc: "Urdu words you need to know on sight",
    link: "/child/learn/reading/urdu/sight",
    emoji: "👁️",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #FBBF24 50%, #FEF3C7 100%)",
    solid: "#F59E0B",
    badge: "M4 · الفاظ",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 5,
    title: "Sentence Builder",
    titleUrdu: "جملہ بنائیں",
    desc: "Drag Urdu words right-to-left to make a sentence",
    link: "/child/learn/reading/urdu/sentence",
    emoji: "📝",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #A78BFA 50%, #DDD6FE 100%)",
    solid: "#7C3AED",
    badge: "M5 · جملہ",
    pattern: "dots",
    tilt: "-1",
  },
  {
    step: 6,
    title: "Fill the Blank",
    titleUrdu: "خالی جگہ پُر کریں",
    desc: "بلّی ___ پر ہے — drag the right word!",
    link: "/child/learn/reading/urdu/blanks",
    emoji: "✏️",
    gradient: "linear-gradient(135deg, #DB2777 0%, #F472B6 50%, #FBCFE8 100%)",
    solid: "#DB2777",
    badge: "M6 · خالی",
    pattern: "stripes",
    tilt: "1",
  },
  {
    step: 7,
    title: "Read-Along Stories",
    titleUrdu: "مل کر پڑھیں",
    desc: "Short bilingual Urdu stories with karaoke highlight",
    link: "/child/learn/reading/urdu/stories",
    emoji: "📖",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FDE68A 100%)",
    solid: "#0F766E",
    badge: "M7 · کہانی",
    pattern: "dots",
    tilt: "-1",
  },
];

const PROGRESS_CONFIG: Record<number, { prefix: string; total: number }> = {
  1: { prefix: "read_blend_ur:", total: 30 },
  2: { prefix: "read_build_ur:", total: 30 },
  3: { prefix: "read_family_ur:", total: 10 },
  4: { prefix: "read_sight_ur:", total: 30 },
  5: { prefix: "read_sentence_ur:", total: 25 },
  6: { prefix: "read_blank_ur:", total: 30 },
  7: { prefix: "read_story_ur:", total: 5 },
};

export default function UrduLadderPage() {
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
          title="اُردو پڑھنا سیکھیں"
          subtitle="7 modules · letters → words → sentences → stories"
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
                      <span className="font-urdu" dir="rtl">{m.badge}</span>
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
          <span className="font-urdu">
            اُردو حروف کو جوڑیں، الفاظ بنائیں، قافیہ بنائیں۔ ہر ماڈیول
            اگلے کو کھولتا ہے۔
          </span>
        </p>
      </div>
    </div>
  );
}
