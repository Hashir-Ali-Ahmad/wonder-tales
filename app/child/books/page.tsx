"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Filter,
  ArrowLeft,
  BookOpen,
  Sparkles,
  Library,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { SkeletonCard } from "@/components/Skeleton";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";
import BookCover from "@/components/BookCover";
import { cleanArabic } from "@/lib/clean-arabic";
import { WonderOwl } from "@/components/Mascot";

interface BookMeta {
  _id: string;
  title: string;
  author: string;
  language: string;
  ageGroup: string;
  topic: string;
  pageCount: number;
  coverImgUrl?: string;
}

const TOPICS = [
  { value: "", label: "All Topics" },
  { value: "animals", label: "Animals" },
  { value: "science", label: "Science" },
  { value: "adventure", label: "Adventure" },
  { value: "moral", label: "Moral Stories" },
  { value: "islamic", label: "Islamic" },
  { value: "nature", label: "Nature" },
];

const TOPIC_EMOJI: Record<string, string> = {
  animals: "🐾",
  science: "🔬",
  adventure: "🚀",
  moral: "💖",
  islamic: "🌙",
  nature: "🌿",
};

export default function BooksLibrary() {
  const [books, setBooks] = useState<BookMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState("");
  const [topic, setTopic] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (language) params.set("language", language);
      if (topic) params.set("topic", topic);
      const res = await fetch(`/api/child/books?${params}`);
      setBooks(await res.json());
      setLoading(false);
    })();
  }, [language, topic]);

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="books" density="medium" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <LibraryHero
          bookCount={books.length}
          loading={loading}
          activeTopic={topic}
          activeLang={language}
        />
        <FilterBar
          language={language}
          setLanguage={setLanguage}
          topic={topic}
          setTopic={setTopic}
        />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              size="md"
              mood="thinking"
              title="Hmm, no books found!"
              description="Try a different filter — there might be something you'll love under another topic."
            />
          </div>
        ) : (
          <EntranceStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {books.map((book) => (
              <GlassCard
                key={book._id}
                href={`/child/books/${book._id}`}
                tint="rgba(255, 159, 102, 0.22)"
                className="overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <BookCover
                    book={book}
                    topicEmoji={TOPIC_EMOJI[book.topic] || "📖"}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)",
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#3D3548] uppercase tracking-wider shadow-sm">
                    {TOPIC_EMOJI[book.topic] || "📖"} {book.topic}
                  </div>
                </div>
                <div className="p-5">
                  <h3
                    className={`text-lg sm:text-xl font-black text-[#3D3548] mb-2 ${
                      book.language === "urdu"
                        ? "text-right font-urdu"
                        : "line-clamp-2"
                    }`}
                    dir={book.language === "urdu" ? "rtl" : "ltr"}
                  >
                    {book.language === "urdu"
                      ? cleanArabic(book.title)
                      : book.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs font-bold text-[#707070] uppercase tracking-wider">
                    <span>{book.pageCount} pages</span>
                    <span className="bg-white/70 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/60">
                      {book.ageGroup} yrs
                    </span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </EntranceStagger>
        )}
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
        <Library size={12} className="text-[#EA580C]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Library
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          LIBRARY HERO                              */
/* ------------------------------------------------------------------ */

function LibraryHero({
  bookCount,
  loading,
  activeTopic,
  activeLang,
}: {
  bookCount: number;
  loading: boolean;
  activeTopic: string;
  activeLang: string;
}) {
  const hasFilter = Boolean(activeTopic || activeLang);
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFD93D 0%, #FF9F66 45%, #EA580C 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/30 blur-3xl pointer-events-none"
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
              <BookOpen size={12} />
              {loading
                ? "Loading..."
                : `${bookCount} ${bookCount === 1 ? "book" : "books"}${hasFilter ? " in this filter" : ""}`}
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Books to <span className="text-[#3D3548]">discover</span>
          </h1>
          <p
            className="mt-2 text-xl sm:text-3xl text-[#3D3548]"
            style={{
              fontFamily: "var(--font-nastaliq), serif",
              lineHeight: 1.8,
              paddingTop: "0.15em",
            }}
            dir="rtl"
            lang="ur"
          >
            کتب خانہ
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Hand-picked tales, every one bilingual. Pick a topic, pick a language
            — find your next favourite.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                           FILTER BAR                               */
/* ------------------------------------------------------------------ */

function FilterBar({
  language,
  setLanguage,
  topic,
  setTopic,
}: {
  language: string;
  setLanguage: (s: string) => void;
  topic: string;
  setTopic: (s: string) => void;
}) {
  return (
    <div className="mt-6 sm:mt-7 mb-6 sm:mb-8">
      <div className="flex gap-2 sm:gap-3 items-center overflow-x-auto pb-2 no-scrollbar">
        <div className="hidden sm:flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#707070] shrink-0">
          <Filter size={14} /> Filter
        </div>
        {[
          { value: "", label: "All Languages", emoji: "🌐" },
          { value: "english", label: "English", emoji: "🇬🇧" },
          { value: "urdu", label: "Urdu", emoji: "🇵🇰" },
        ].map((l) => {
          const isActive = language === l.value;
          return (
            <button
              key={l.value || "all-lang"}
              onClick={() => setLanguage(l.value)}
              className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 backdrop-blur inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#EA580C] text-white shadow-md"
                  : "bg-white/85 border border-[#E5E5E5] text-[#3D3548] hover:border-[#EA580C] shadow-sm"
              }`}
            >
              <span>{l.emoji}</span>
              {l.label}
              {isActive && <Sparkles size={11} />}
            </button>
          );
        })}
        {TOPICS.map((t) => {
          const isActive = topic === t.value;
          return (
            <button
              key={t.value}
              onClick={() => setTopic(topic === t.value ? "" : t.value)}
              className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 backdrop-blur inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#EA580C] text-white shadow-md"
                  : "bg-white/85 border border-[#E5E5E5] text-[#3D3548] hover:border-[#EA580C] shadow-sm"
              }`}
            >
              {TOPIC_EMOJI[t.value] && <span>{TOPIC_EMOJI[t.value]}</span>}
              {t.label}
              {isActive && <Sparkles size={11} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
