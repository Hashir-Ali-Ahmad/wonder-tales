"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Play,
  ArrowLeft,
  Film,
  Sparkles,
} from "lucide-react";
import { SkeletonCard } from "@/components/Skeleton";
import { getCartoonThumbnailUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";
import { WonderOwl } from "@/components/Mascot";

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

const CATEGORIES = [
  { value: "", label: "All", emoji: "🎬" },
  { value: "moral", label: "Moral Stories", emoji: "💖" },
  { value: "science", label: "Science", emoji: "🔬" },
  { value: "nature", label: "Nature", emoji: "🌿" },
  { value: "islamic", label: "Islamic", emoji: "🌙" },
];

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
    <div className="h-full overflow-y-auto bg-[#FFFDD0] relative">
      <AnimatedSectionBg theme="cartoons" density="medium" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <TheatreHero count={cartoons.length} loading={loading} />
        <CategoryStrip category={category} setCategory={setCategory} />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : cartoons.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              size="md"
              mood="sleeping"
              title="No cartoons here yet!"
              description="Wonder is taking a nap while new cartoons get ready. Check back soon!"
            />
          </div>
        ) : (
          <EntranceStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {cartoons.map((c) => (
              <GlassCard
                key={c._id}
                href={`/child/cartoons/${c._id}`}
                tint="rgba(192, 132, 252, 0.22)"
                className="overflow-hidden"
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <Image
                    src={getCartoonThumbnailUrl(c)}
                    alt={c.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    unoptimized={getCartoonThumbnailUrl(c).startsWith("data:")}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 50%)",
                    }}
                  />
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#7C3AED] uppercase tracking-wider">
                    {CATEGORY_EMOJI[c.category] || "🎬"} {c.category}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl">
                      <Play
                        size={28}
                        className="text-[#7C3AED] ml-1"
                        fill="currentColor"
                      />
                    </div>
                  </div>
                  {(c.watchProgress || 0) > 0 && (
                    <div className="absolute bottom-2 right-2 w-10 h-10">
                      <svg
                        viewBox="0 0 36 36"
                        className="w-full h-full -rotate-90"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="rgba(255,255,255,0.3)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="#FFD93D"
                          strokeWidth="3"
                          strokeDasharray={`${c.watchProgress || 0} 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-white">
                        {c.watchProgress}%
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-black text-[#3D3548] mb-1 line-clamp-1">
                    {c.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs font-bold text-[#707070] uppercase tracking-wider">
                    <span>{c.category}</span>
                    {c.duration > 0 && (
                      <span>{formatDuration(c.duration)}</span>
                    )}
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
        <Film size={12} className="text-[#7C3AED]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Theatre
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         THEATRE HERO                               */
/* ------------------------------------------------------------------ */

function TheatreHero({
  count,
  loading,
}: {
  count: number;
  loading: boolean;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #4338CA 0%, #7C3AED 45%, #C084FC 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/30 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#F472B6]/30 blur-3xl pointer-events-none"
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
              <WonderOwl size={36} mood="celebrating" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} />
              {loading
                ? "Loading..."
                : `${count} ${count === 1 ? "show" : "shows"} ready`}
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Wonder <span className="text-[#FFD93D]">Theatre</span>
          </h1>
          <p
            className="mt-2 text-xl sm:text-3xl text-[#FFD93D]"
            style={{
              fontFamily: "var(--font-nastaliq), serif",
              lineHeight: 1.8,
              paddingTop: "0.15em",
            }}
            dir="rtl"
            lang="ur"
          >
            کارٹون اور پروگرام
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Hand-picked educational shows. Moral stories, science explainers,
            and nature features — every video kid-safe.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                        CATEGORY STRIP                              */
/* ------------------------------------------------------------------ */

function CategoryStrip({
  category,
  setCategory,
}: {
  category: string;
  setCategory: (s: string) => void;
}) {
  return (
    <div className="mt-6 sm:mt-7 mb-6 sm:mb-8">
      <div className="flex gap-2 sm:gap-2.5 items-center overflow-x-auto pb-2 no-scrollbar">
        {CATEGORIES.map((c) => {
          const isActive = category === c.value;
          return (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 backdrop-blur inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#7C3AED] text-white shadow-md"
                  : "bg-white/85 border border-[#E5E5E5] text-[#3D3548] hover:border-[#7C3AED] shadow-sm"
              }`}
            >
              <span>{c.emoji}</span>
              {c.label}
              {isActive && <Sparkles size={11} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
