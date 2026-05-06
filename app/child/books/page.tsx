"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Filter } from "lucide-react";
import { getBookCoverUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";
import { SkeletonCard } from "@/components/Skeleton";
import PremiumHero from "@/components/premium/PremiumHero";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";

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
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="books" density="medium" />

      <div className="max-w-7xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Library"
          title="Books to Discover"
          subtitle="Curated stories you can read anytime"
          gradient="linear-gradient(135deg, #FFD93D 0%, #FFB347 45%, #FF7A8C 100%)"
          mascot="reading"
        />

        {/* Filters */}
        <div className="mt-6 sm:mt-7 mb-6 sm:mb-8 -mx-4 sm:mx-0">
          <div className="flex gap-2 sm:gap-3 items-center overflow-x-auto px-4 sm:px-0 pb-2 [&::-webkit-scrollbar]:hidden">
            <div className="hidden sm:flex items-center gap-2 text-sm font-bold text-[#707070] flex-shrink-0">
              <Filter size={16} /> Filter:
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 sm:px-4 py-2 min-h-[44px] rounded-xl bg-white/80 backdrop-blur-md border-2 border-white/60 font-bold text-xs sm:text-sm focus:border-[#FFD93D] outline-none flex-shrink-0 shadow-sm"
            >
              <option value="">All Languages</option>
              <option value="english">English</option>
              <option value="urdu">Urdu</option>
            </select>
            {TOPICS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTopic(topic === t.value ? "" : t.value)}
                className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap flex-shrink-0 backdrop-blur-md ${
                  topic === t.value
                    ? "bg-[#E96479] text-white shadow-md"
                    : "bg-white/80 border-2 border-white/60 text-[#3D3548] hover:border-[#E96479] shadow-sm"
                }`}
              >
                {TOPIC_EMOJI[t.value] ?? ""} {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : books.length === 0 ? (
          <EmptyState
            size="md"
            mood="thinking"
            title="Hmm, no books found!"
            description="Try a different filter — there might be something you'll love under another topic."
          />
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
                  <Image
                    src={getBookCoverUrl(book)}
                    alt={book.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    unoptimized={getBookCoverUrl(book).startsWith("data:")}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)",
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#4D455D] uppercase tracking-wider shadow-sm">
                    {TOPIC_EMOJI[book.topic] || "📖"} {book.topic}
                  </div>
                </div>
                <div className="p-5">
                  <h3
                    className={`text-lg sm:text-xl font-black text-[#3D3548] mb-2 line-clamp-2 ${
                      book.language === "urdu" ? "text-right font-urdu" : ""
                    }`}
                    dir={book.language === "urdu" ? "rtl" : "ltr"}
                  >
                    {book.title}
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
