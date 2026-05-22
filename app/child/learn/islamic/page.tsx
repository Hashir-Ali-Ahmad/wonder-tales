"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

interface IslamicModule {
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
 * Islamic Studies hub — v4 entry point.
 *
 * v4 first wave: Qaida (Arabic alphabet), Six Kalimas, Daily Duas.
 * v4.5 added Asma-ul-Husna (99 Names of Allah). v4.6 added Wudu
 * trainer + Salah position cards. Surah memoriser + Prophets'
 * stories queued v4.7.
 *
 * Per profeature.md §15 risk note: all Islamic content is the
 * widely-accepted Sunni Pakistani-school standard and should be
 * reviewed by a qualified educator before final client ship.
 */

const MODULES: IslamicModule[] = [
  {
    title: "Arabic Qaida",
    titleUrdu: "قاعدہ",
    desc: "Learn the 29 Arabic letters and their sounds",
    link: "/child/learn/islamic/qaida",
    emoji: "📖",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #5EEAD4 100%)",
    solid: "#0F766E",
    badge: "QAIDA",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Six Kalimas",
    titleUrdu: "چھ کلمے",
    desc: "Tayyab, Shahadat, Tamjeed and more — text + meaning",
    link: "/child/learn/islamic/kalimas",
    emoji: "🌙",
    gradient: "linear-gradient(135deg, #1D4ED8 0%, #60A5FA 50%, #93C5FD 100%)",
    solid: "#1D4ED8",
    badge: "KALIMAS",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Daily Duas",
    titleUrdu: "روزمرہ کی دعائیں",
    desc: "Before eating, sleeping, going out — say it like home!",
    link: "/child/learn/islamic/duas",
    emoji: "🤲",
    gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #FBBF24 100%)",
    solid: "#16A34A",
    badge: "DUAS",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "99 Names of Allah",
    titleUrdu: "اسماء الحسنیٰ",
    desc: "Learn the Beautiful Names — 11 at a time, 9 sets to master",
    link: "/child/learn/islamic/asma-ul-husna",
    emoji: "✨",
    gradient: "linear-gradient(135deg, #A21CAF 0%, #E879F9 50%, #FBCFE8 100%)",
    solid: "#A21CAF",
    badge: "ASMA",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "How to Wudu",
    titleUrdu: "وضو کا طریقہ",
    desc: "Nine steps in the right order — niyyah to feet, with the dua after",
    link: "/child/learn/islamic/wudu",
    emoji: "💧",
    gradient: "linear-gradient(135deg, #0891B2 0%, #22D3EE 50%, #A5F3FC 100%)",
    solid: "#0891B2",
    badge: "WUDU",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Salah Positions",
    titleUrdu: "نماز کے ارکان",
    desc: "Takbeer, Qiyam, Ruku, Sajda — the postures of a single rakat",
    link: "/child/learn/islamic/salah",
    emoji: "🕌",
    gradient: "linear-gradient(135deg, #DC2626 0%, #F87171 50%, #FCA5A5 100%)",
    solid: "#DC2626",
    badge: "SALAH",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Namaz Recitations",
    titleUrdu: "نماز کی دعائیں",
    desc: "Sana, Tashahhud, Durood Ibrahimi, Dua — what to say in namaz",
    link: "/child/learn/islamic/namaz-recitations",
    emoji: "📿",
    gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 50%, #FDE68A 100%)",
    solid: "#CA8A04",
    badge: "RECITE",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Surah Memoriser",
    titleUrdu: "سورتیں یاد کریں",
    desc: "Fatiha, Ikhlas, Falaq, Naas, Kafirun, Asr, Kausar — ayah-by-ayah",
    link: "/child/learn/islamic/surahs",
    emoji: "📖",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #5EEAD4 100%)",
    solid: "#0F766E",
    badge: "SURAH",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Iman & Arkan",
    titleUrdu: "ایمان اور ارکان",
    desc: "5 Pillars of Islam + 6 Articles of Faith — what a Muslim does and believes",
    link: "/child/learn/islamic/iman-arkan",
    emoji: "✨",
    gradient: "linear-gradient(135deg, #1D4ED8 0%, #60A5FA 50%, #93C5FD 100%)",
    solid: "#1D4ED8",
    badge: "AQAID",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Akhlaq & Adab",
    titleUrdu: "اخلاق اور آداب",
    desc: "Kindness, truth, respect — plus manners for greeting, eating, the mosque",
    link: "/child/learn/islamic/akhlaq-adab",
    emoji: "💝",
    gradient: "linear-gradient(135deg, #DB2777 0%, #F472B6 50%, #FBCFE8 100%)",
    solid: "#DB2777",
    badge: "AKHLAQ",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Hadith for Kids",
    titleUrdu: "بچوں کے لیے احادیث",
    desc: "20 short sayings of the Prophet ﷺ — every one sourced and verified",
    link: "/child/learn/islamic/hadith",
    emoji: "📜",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FBBF24 100%)",
    solid: "#0F766E",
    badge: "HADITH",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Foundations",
    titleUrdu: "بنیادی معلومات",
    desc: "4 Angels, 4 Heavenly Books, 5 Prayers with rakat counts",
    link: "/child/learn/islamic/foundations",
    emoji: "📚",
    gradient: "linear-gradient(135deg, #0891B2 0%, #22D3EE 50%, #93C5FD 100%)",
    solid: "#0891B2",
    badge: "BASICS",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Halal & Haram",
    titleUrdu: "حلال اور حرام",
    desc: "What's allowed and what's forbidden — food + drink basics",
    link: "/child/learn/islamic/halal-haram",
    emoji: "✅",
    gradient: "linear-gradient(135deg, #15803D 0%, #4ADE80 50%, #FCA5A5 100%)",
    solid: "#15803D",
    badge: "HALAL",
    pattern: "dots",
    tilt: "-1",
  },
  {
    title: "Tajweed Basics",
    titleUrdu: "تجوید کے اصول",
    desc: "Madd, Ghunnah, Shaddah, Qalqalah — read Qur'an beautifully",
    link: "/child/learn/islamic/tajweed",
    emoji: "🎨",
    gradient: "linear-gradient(135deg, #DC2626 0%, #15803D 50%, #7C3AED 100%)",
    solid: "#0F766E",
    badge: "TAJWEED",
    pattern: "stripes",
    tilt: "1",
  },
  {
    title: "Stories of the Prophets",
    titleUrdu: "قصص الانبیاء",
    desc: "Adam, Nuh, Ibrahim, Yusuf, Musa, Isa, Muhammad ﷺ",
    link: "/child/learn/islamic/prophets",
    emoji: "📜",
    gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 50%, #FDE68A 100%)",
    solid: "#0F766E",
    badge: "ANBIYA",
    pattern: "dots",
    tilt: "-1",
  },
];

export default function IslamicHubPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Islamic Studies"
          subtitle="اسلامیات — Qaida, Kalimas, Duas"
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
                  {/* Hub tile header — emoji indicator + badge.
                      Emoji visible only on the section-hub tile cards
                      (per UX feedback); the in-module flashcards stay
                      text-only since Islamic content within a card
                      should read seriously. */}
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

        {/* Footer disclaimer — sets honest expectations about content + audio */}
        <p className="text-center text-[11px] sm:text-xs text-[#707070] mt-6 sm:mt-8 max-w-2xl mx-auto leading-relaxed">
          Content follows widely-accepted Sunni Pakistani-school standards
          (Madani Qaida style, standard six Kalimas, daily duas). A qualified
          educator review is recommended before classroom use. Audio recitation
          will ship later, voiced by a qualified reciter — generic TTS isn&apos;t
          appropriate for sacred Arabic.
        </p>
      </div>
    </div>
  );
}
