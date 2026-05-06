"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Filter } from "lucide-react";
import { getBookCoverUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { SkeletonCard } from "@/components/Skeleton";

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
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="Books Library"
          subtitle="Curated stories you can read anytime"
          icon={<BookOpen className="text-[#E96479]" />}
        />
      </div>

      {/* Filters — language dropdown + topic chips in a horizontal scroll
          row so they never wrap to multiple lines on phones/tablets. */}
      <div className="max-w-7xl mx-auto mb-6 sm:mb-8 -mx-6 md:mx-0 md:-mx-0">
        <div className="flex gap-2 sm:gap-3 items-center overflow-x-auto px-6 md:px-0 pb-2 [&::-webkit-scrollbar]:hidden">
          <div className="hidden sm:flex items-center gap-2 text-sm font-bold text-[#707070] flex-shrink-0">
            <Filter size={16} /> Filter:
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 sm:px-4 py-2 min-h-[44px] rounded-xl bg-white border-2 border-[#E5E5E5] font-bold text-xs sm:text-sm focus:border-[#FFD93D] outline-none flex-shrink-0"
          >
            <option value="">All Languages</option>
            <option value="english">English</option>
            <option value="urdu">Urdu</option>
          </select>
          {TOPICS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTopic(topic === t.value ? "" : t.value)}
              className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap flex-shrink-0 ${
                topic === t.value
                  ? "bg-[#E96479] text-white shadow-sm"
                  : "bg-white border-2 border-[#E5E5E5] text-[#707070] hover:border-[#E96479]"
              }`}
            >
              {TOPIC_EMOJI[t.value] ?? ""} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Books grid */}
      {loading ? (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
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
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => (
            <Link
              key={book._id}
              href={`/child/books/${book._id}`}
              className="bg-white rounded-3xl shadow-lg border-4 border-transparent hover:border-[#FFD93D] transition-all overflow-hidden group hover:-translate-y-2"
            >
              <div className="h-48 bg-gradient-to-br from-[#FFD93D]/30 to-[#E96479]/20 relative overflow-hidden">
                <Image
                  src={getBookCoverUrl(book)}
                  alt={book.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  unoptimized={getBookCoverUrl(book).startsWith("data:")}
                />
                <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#4D455D] uppercase tracking-wider">
                  {TOPIC_EMOJI[book.topic] || "📖"} {book.topic}
                </div>
              </div>
              <div className="p-6">
                <h3
                  className={`text-xl font-black text-[#4D455D] mb-2 line-clamp-2 ${
                    book.language === "urdu" ? "text-right font-urdu" : ""
                  }`}
                  dir={book.language === "urdu" ? "rtl" : "ltr"}
                >
                  {book.title}
                </h3>
                <div className="flex items-center justify-between text-xs font-bold text-[#A0A0A0] uppercase tracking-wider">
                  <span>{book.pageCount} pages</span>
                  <span className="bg-[#FDF9F0] px-2 py-1 rounded-lg">{book.ageGroup} yrs</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
