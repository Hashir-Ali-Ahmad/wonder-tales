"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Filter } from "lucide-react";
import { getBookCoverUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";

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
      <header className="max-w-7xl mx-auto flex items-center justify-between mb-8">
        <Link
          href="/child/dashboard"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <h1 className="text-3xl font-black text-[#4D455D] flex items-center gap-3">
          <BookOpen className="text-[#E96479]" /> Books Library
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Filters */}
      <div className="max-w-7xl mx-auto flex flex-wrap gap-3 mb-8">
        <div className="flex items-center gap-2 text-sm font-bold text-[#707070]">
          <Filter size={16} /> Filter:
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="px-4 py-2 rounded-xl bg-white border-2 border-[#E5E5E5] font-bold text-sm focus:border-[#FFD93D] outline-none"
        >
          <option value="">All Languages</option>
          <option value="english">English</option>
          <option value="urdu">Urdu</option>
        </select>
        {TOPICS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTopic(topic === t.value ? "" : t.value)}
            className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
              topic === t.value
                ? "bg-[#E96479] text-white shadow-sm"
                : "bg-white border-2 border-[#E5E5E5] text-[#707070] hover:border-[#E96479]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Books grid */}
      {loading ? (
        <div className="text-center py-20 animate-pulse text-[#707070] font-bold text-xl">
          Loading books...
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
                <img
                  src={getBookCoverUrl(book)}
                  alt={book.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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
