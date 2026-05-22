"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import HubProgressRing from "@/components/learn/HubProgressRing";
import { useHubProgress } from "@/lib/learn/useHubProgress";

interface PakistanModule {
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
 * Pakistan / General Knowledge hub — §7 cultural-identity pillar.
 *
 * The "Maloomat-e-Aama" content every Pakistani Class 1-3 kid is
 * expected to know: the flag and its symbolism, national symbols
 * (markhor, jasmine, deodar, shaheen), the 4 provinces + federal
 * areas + capitals, and the heroes Quaid-e-Azam + Allama Iqbal.
 *
 * Pakistani schools spend serious time on this content — it's
 * the cultural-identity counterpart to Islamic Studies, and the
 * §0 profeature.md promise that the app feels like "a Pakistani
 * family's app" not just "an Islamic app".
 */
const MODULES: PakistanModule[] = [
  {
    title: "Pakistan Flag",
    titleUrdu: "پاکستان کا پرچم",
    desc: "Green, white, crescent and star — what each part means",
    link: "/child/learn/pakistan/flag",
    emoji: "🇵🇰",
    gradient:
      "linear-gradient(135deg, #01411C 0%, #14532D 50%, #FFFFFF 100%)",
    solid: "#01411C",
    badge: "FLAG",
    pattern: "stripes",
    tilt: "-1",
  },
  {
    title: "National Symbols",
    titleUrdu: "قومی نشانات",
    desc: "Markhor, Jasmine, Deodar, Shaheen — Pakistan's symbols",
    link: "/child/learn/pakistan/symbols",
    emoji: "🦅",
    gradient:
      "linear-gradient(135deg, #15803D 0%, #4ADE80 50%, #FBBF24 100%)",
    solid: "#15803D",
    badge: "SYMBOLS",
    pattern: "dots",
    tilt: "1",
  },
  {
    title: "Provinces of Pakistan",
    titleUrdu: "پاکستان کے صوبے",
    desc: "Punjab, Sindh, KPK, Balochistan + Islamabad + GB + AJK",
    link: "/child/learn/pakistan/provinces",
    emoji: "🗺️",
    gradient:
      "linear-gradient(135deg, #B45309 0%, #F59E0B 50%, #FCD34D 100%)",
    solid: "#B45309",
    badge: "MAP",
    pattern: "stripes",
    tilt: "-1",
  },
  {
    title: "Heroes of Pakistan",
    titleUrdu: "ہمارے قومی ہیرو",
    desc: "Quaid-e-Azam, Allama Iqbal + Bachay ki Dua",
    link: "/child/learn/pakistan/heroes",
    emoji: "⭐",
    gradient:
      "linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #FBBF24 100%)",
    solid: "#1E40AF",
    badge: "HEROES",
    pattern: "dots",
    tilt: "1",
  },
  {
    title: "Mili Naghmay",
    titleUrdu: "ملّی نغمے",
    desc: "Dil Dil Pakistan, Sohni Dharti, Jeevay Jeevay",
    link: "/child/learn/pakistan/naghmay",
    emoji: "🎵",
    gradient:
      "linear-gradient(135deg, #15803D 0%, #4ADE80 50%, #FFFFFF 100%)",
    solid: "#15803D",
    badge: "SONGS",
    pattern: "stripes",
    tilt: "-1",
  },
  {
    title: "Independence Day",
    titleUrdu: "یومِ آزادی",
    desc: "23 March · 14 August · Iqbal's dream, Quaid's struggle",
    link: "/child/learn/pakistan/independence",
    emoji: "🇵🇰",
    gradient:
      "linear-gradient(135deg, #01411C 0%, #15803D 50%, #FBBF24 100%)",
    solid: "#01411C",
    badge: "14-AUG",
    pattern: "dots",
    tilt: "1",
  },
  {
    title: "Pakistani Currency",
    titleUrdu: "پاکستانی کرنسی",
    desc: "Rupee · coins · notes · how money works",
    link: "/child/learn/pakistan/currency",
    emoji: "💵",
    gradient:
      "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FCD34D 100%)",
    solid: "#0F766E",
    badge: "MONEY",
    pattern: "stripes",
    tilt: "-1",
  },
  {
    title: "Famous Cities",
    titleUrdu: "مشہور شہر",
    desc: "Lahore · Karachi · Multan · Sialkot · Gwadar · Murree",
    link: "/child/learn/pakistan/cities",
    emoji: "🗺️",
    gradient:
      "linear-gradient(135deg, #B45309 0%, #F59E0B 50%, #FDE68A 100%)",
    solid: "#B45309",
    badge: "CITIES",
    pattern: "dots",
    tilt: "1",
  },
];

// Per-tile mastery prefix → total items map. Drives the progress
// ring overlay so kids see their completion per module at a glance.
const PROGRESS_CONFIG: Record<string, { prefix: string; total: number }> = {
  "/child/learn/pakistan/flag": { prefix: "pk_flag:", total: 5 },
  "/child/learn/pakistan/symbols": { prefix: "pk_sym:", total: 5 },
  "/child/learn/pakistan/provinces": { prefix: "pk_prov:", total: 7 },
  "/child/learn/pakistan/heroes": { prefix: "pk_hero:", total: 3 },
  "/child/learn/pakistan/naghmay": { prefix: "pk_naghma:", total: 5 },
  "/child/learn/pakistan/independence": { prefix: "pk_indep:", total: 6 },
  "/child/learn/pakistan/currency": { prefix: "pk_money:", total: 7 },
  "/child/learn/pakistan/cities": { prefix: "pk_city:", total: 8 },
};

export default function PakistanHubPage() {
  const { counts, loaded } = useHubProgress(PROGRESS_CONFIG);
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Pakistan — معلوماتِ عامہ"
          subtitle="پرچم · صوبے · ہیرو · ملّی نغمے · یومِ آزادی · کرنسی · شہر"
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

                {/* Progress ring overlay — top-right corner of each
                    tile. Loaded asynchronously from the kid's mastery
                    state; hidden until counts resolve to avoid a
                    flash of "0/N" on every tile. */}
                {loaded && counts && PROGRESS_CONFIG[m.link] && (
                  <div
                    className="absolute top-3 right-3 z-10"
                    aria-hidden={false}
                  >
                    <HubProgressRing
                      done={counts[m.link] ?? 0}
                      total={PROGRESS_CONFIG[m.link].total}
                    />
                  </div>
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
          Pakistani identity — flag, national symbols, provinces, heroes,
          mili naghmay, the Independence Day story, our currency, and
          famous cities. Content drawn from Pakistan Studies Class 1-3
          syllabus + Government of Pakistan official sources.
        </p>
      </div>
    </div>
  );
}
