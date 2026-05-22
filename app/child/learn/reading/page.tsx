"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface TrackTile {
  title: string;
  titleNative: string;
  desc: string;
  link: string;
  emoji: string;
  gradient: string;
  solid: string;
  badge: string;
  pattern: "dots" | "stripes" | "none";
  tilt: "-1" | "1";
  disabled?: boolean;
}

/**
 * Reading Ladder hub — v6 pillar entry point.
 *
 * Two parallel tracks (English + Urdu), each a 7-module ladder from
 * blending letters into words → reading full mini-stories. This hub
 * splits by language; the per-language hub lists the 7 modules.
 *
 * Per extreme.md: this is the bridge between "knowing letters" and
 * "reading stories" that the rest of the app was missing.
 */
const TRACKS: TrackTile[] = [
  {
    title: "English Reading",
    titleNative: "English",
    desc: "Blend, build, rhyme, read sentences and mini stories",
    link: "/child/learn/reading/english",
    emoji: "🔤",
    gradient: "linear-gradient(135deg, #E11D48 0%, #F97316 50%, #FBBF24 100%)",
    solid: "#E11D48",
    badge: "ENGLISH",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Urdu Reading",
    titleNative: "اُردو",
    desc: "حروف جوڑیں، الفاظ بنائیں، جملے پڑھیں",
    link: "/child/learn/reading/urdu",
    emoji: "🇵🇰",
    gradient: "linear-gradient(135deg, #1D4ED8 0%, #6366F1 50%, #E879F9 100%)",
    solid: "#1D4ED8",
    badge: "URDU",
    pattern: "stripes",
    tilt: "1",
  },
];

export default function ReadingHubPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-5xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Reading Ladder — پڑھنا سیکھیں"
          subtitle="Letters → words → sentences → stories"
        />

        <EntranceStagger
          className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5"
          amount={28}
        >
          {TRACKS.map((t) => {
            const tile = (
              <div
                style={{ background: t.gradient }}
                className="relative rounded-3xl overflow-hidden p-5 sm:p-7 text-white flex flex-col min-h-[180px] sm:min-h-[200px] shadow-lg"
              >
                {t.pattern === "dots" && (
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, white 1px, transparent 1px)",
                      backgroundSize: "18px 18px",
                    }}
                  />
                )}
                {t.pattern === "stripes" && (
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
                      <span
                        className="text-2xl sm:text-3xl leading-none"
                        aria-hidden
                      >
                        {t.emoji}
                      </span>
                    </div>
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/95 shadow-sm"
                      style={{ color: t.solid }}
                      data-calm-hide
                    >
                      {t.badge}
                    </span>
                    {t.disabled && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-black/40 text-white">
                        Coming Soon
                      </span>
                    )}
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-black leading-tight mt-3"
                    style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
                  >
                    {t.title}
                  </h2>
                  <p
                    className="font-urdu text-lg sm:text-xl font-black opacity-95 mt-0.5"
                    style={{
                      textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                      lineHeight: 1.6,
                    }}
                  >
                    {t.titleNative}
                  </p>
                  <p
                    className="font-bold text-sm sm:text-base mt-1"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                  >
                    {t.desc}
                  </p>

                  <div className="mt-auto pt-5">
                    <span
                      style={{ color: t.solid }}
                      className="inline-flex items-center gap-1.5 bg-white px-4 py-2 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider shadow group-hover:scale-105 transition-transform whitespace-nowrap"
                    >
                      {t.disabled ? "Soon" : "Let's Go"}{" "}
                      <Play
                        fill="currentColor"
                        className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                      />
                    </span>
                  </div>
                </div>
              </div>
            );
            return t.disabled ? (
              <div
                key={t.title}
                className="block opacity-60 cursor-not-allowed"
                aria-disabled
              >
                {tile}
              </div>
            ) : (
              <Link
                key={t.title}
                href={t.link}
                className={`group block hover:-translate-y-1 ${
                  t.tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"
                } transition-all`}
              >
                {tile}
              </Link>
            );
          })}
        </EntranceStagger>

        <p className="text-center text-[11px] sm:text-xs text-[#707070] mt-6 sm:mt-8 max-w-2xl mx-auto leading-relaxed px-4">
          The Reading Ladder fills the gap between learning letters and
          reading stories — kids tap letters, hear them blend into words,
          then climb up to building sentences and reading mini stories.
          Now in English (7 modules) and Urdu (3 modules, more soon).
        </p>
      </div>
    </div>
  );
}
