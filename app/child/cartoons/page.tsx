"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Film } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { SkeletonCard } from "@/components/Skeleton";
import { getCartoonThumbnailUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";

interface CartoonItem {
  _id: string;
  title: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  ageGroup: string;
  duration: number;
  language: string;
  watchProgress?: number;
}

const CATEGORY_EMOJI: Record<string, string> = {
  moral: "💖",
  science: "🔬",
  nature: "🌿",
  islamic: "🌙",
};

export default function CartoonsGallery() {
  const [cartoons, setCartoons] = useState<CartoonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const params = category ? `?category=${category}` : "";
      const res = await fetch(`/api/child/cartoons${params}`);
      setCartoons(await res.json());
      setLoading(false);
    })();
  }, [category]);

  const formatDuration = (sec: number) => {
    if (!sec) return "";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="Cartoons"
          subtitle="Watch fun educational videos"
          icon={<Film className="text-purple-500" />}
        />
      </div>

      {/* Category filter — horizontal scroll on small screens so chips
          never wrap to multiple rows. */}
      <div className="max-w-7xl mx-auto mb-8 -mx-6 md:mx-0 md:-mx-0">
        <div className="flex gap-2 overflow-x-auto px-6 md:px-0 pb-2 [&::-webkit-scrollbar]:hidden">
          {[
            { value: "", label: "All" },
            { value: "moral", label: "Moral Stories" },
            { value: "science", label: "Science" },
            { value: "nature", label: "Nature" },
            { value: "islamic", label: "Islamic" },
          ].map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex-shrink-0 min-h-[44px] ${
                category === c.value
                  ? "bg-purple-500 text-white shadow-sm"
                  : "bg-white border-2 border-[#E5E5E5] text-[#707070] hover:border-purple-300"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : cartoons.length === 0 ? (
        <EmptyState
          size="md"
          mood="sleeping"
          title="No cartoons here yet!"
          description="Wonder is taking a nap while new cartoons get ready. Check back soon!"
        />
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cartoons.map((c) => (
            <Link
              key={c._id}
              href={`/child/cartoons/${c._id}`}
              className="bg-white rounded-3xl shadow-lg overflow-hidden border-4 border-transparent hover:border-purple-300 transition-all group hover:-translate-y-2"
            >
              <div className="h-40 bg-black relative overflow-hidden">
                <Image
                  src={getCartoonThumbnailUrl(c)}
                  alt={c.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  unoptimized={getCartoonThumbnailUrl(c).startsWith("data:")}
                />
                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-purple-700 uppercase tracking-wider">
                  {CATEGORY_EMOJI[c.category] || "🎬"} {c.category}
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl">
                    <Play size={28} className="text-purple-600 ml-1" fill="currentColor" />
                  </div>
                </div>
                {/* Watch progress ring */}
                {(c.watchProgress || 0) > 0 && (
                  <div className="absolute bottom-2 right-2 w-10 h-10">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#E5E5E5" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        fill="none"
                        stroke="#9333ea"
                        strokeWidth="3"
                        strokeDasharray={`${(c.watchProgress || 0)} 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-purple-600">
                      {c.watchProgress}%
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="text-lg font-black text-[#4D455D] mb-1 line-clamp-1">{c.title}</h3>
                <div className="flex items-center justify-between text-xs font-bold text-[#A0A0A0] uppercase">
                  <span>{c.category}</span>
                  {c.duration > 0 && <span>{formatDuration(c.duration)}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
