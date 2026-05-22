"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import { VOCAB_TOPICS } from "@/lib/learn/vocab";

/**
 * Vocabulary index — landing page that lists every §3.2 topic deck.
 *
 * The Learning Hub links to `/child/learn/vocab` rather than seven
 * separate topic tiles, because seven extra hub tiles would crowd
 * out the rest of the curriculum (tracing, phonics, etc). One hub
 * tile + this index keeps the hub at the same scannable size.
 */
export default function VocabIndexPage() {
  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/learn"
          title="Word Adventures"
          subtitle="Pick a word world to explore!"
          icon={<span className="text-2xl sm:text-3xl">📚</span>}
        />

        <EntranceStagger
          className="mt-4 sm:mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
          amount={28}
        >
          {VOCAB_TOPICS.map((topic, idx) => {
            const tilt = idx % 2 === 0 ? "-1" : "1";
            const pattern = idx % 3 === 0 ? "dots" : idx % 3 === 1 ? "stripes" : "none";
            return (
              <Link
                key={topic.id}
                href={`/child/learn/vocab/${topic.id}`}
                className={`group block hover:-translate-y-1 ${
                  tilt === "-1" ? "hover:-rotate-1" : "hover:rotate-1"
                } transition-all`}
              >
                <div
                  style={{ background: topic.gradient }}
                  className="relative rounded-2xl sm:rounded-3xl overflow-hidden p-3 sm:p-5 md:p-6 text-white flex flex-col min-h-[130px] sm:min-h-[160px] shadow-lg"
                >
                  {pattern === "dots" && (
                    <div
                      className="absolute inset-0 opacity-20 pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle, white 1px, transparent 1px)",
                        backgroundSize: "18px 18px",
                      }}
                    />
                  )}
                  {pattern === "stripes" && (
                    <div
                      className="absolute inset-0 opacity-10 pointer-events-none"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
                      }}
                    />
                  )}

                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <div className="bg-white/25 backdrop-blur-sm rounded-lg sm:rounded-xl w-fit px-2 py-1 sm:px-3 sm:py-2 -rotate-6 group-hover:rotate-6 transition-transform">
                        <span className="text-xl sm:text-2xl md:text-3xl leading-none" aria-hidden>
                          {topic.icon}
                        </span>
                      </div>
                      <span
                        className="inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest bg-white/95 shadow-sm"
                        style={{ color: topic.solid }}
                        data-calm-hide
                      >
                        {topic.items.length} words
                      </span>
                    </div>

                    <h2
                      className="text-lg sm:text-2xl md:text-3xl font-black leading-tight mt-2 sm:mt-3"
                      style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
                    >
                      {topic.title}
                    </h2>
                    <p
                      className="hidden sm:block font-bold text-xs sm:text-sm md:text-base mt-1"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                    >
                      {topic.desc}
                    </p>

                    <div className="mt-auto pt-3 sm:pt-4">
                      <span
                        style={{ color: topic.solid }}
                        className="inline-flex items-center gap-1 sm:gap-1.5 bg-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-black text-[11px] sm:text-xs md:text-sm uppercase tracking-wider shadow group-hover:scale-105 transition-transform whitespace-nowrap"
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
          })}
        </EntranceStagger>
      </div>
    </div>
  );
}
