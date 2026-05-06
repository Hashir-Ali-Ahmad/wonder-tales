"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { SkeletonCard } from "@/components/Skeleton";
import { getCartoonThumbnailUrl } from "@/lib/thumbnails";
import EmptyState from "@/components/EmptyState";
import PremiumHero from "@/components/premium/PremiumHero";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import EntranceStagger from "@/components/premium/EntranceStagger";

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
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="cartoons" density="medium" />

      <div className="max-w-7xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Theatre"
          title="Cartoons & Shows"
          subtitle="Watch fun, friendly, kid-safe videos"
          gradient="linear-gradient(135deg, #C084FC 0%, #9333EA 50%, #4338CA 100%)"
          mascot="celebrating"
        />

        {/* Category chips */}
        <div className="mt-6 sm:mt-7 mb-6 sm:mb-8 -mx-4 sm:mx-0">
          <div className="flex gap-2 overflow-x-auto px-4 sm:px-0 pb-2 [&::-webkit-scrollbar]:hidden">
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
                className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex-shrink-0 min-h-[44px] backdrop-blur-md ${
                  category === c.value
                    ? "bg-[#9333EA] text-white shadow-md"
                    : "bg-white/80 border-2 border-white/60 text-[#3D3548] hover:border-[#9333EA] shadow-sm"
                }`}
              >
                {c.label}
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
        ) : cartoons.length === 0 ? (
          <EmptyState
            size="md"
            mood="sleeping"
            title="No cartoons here yet!"
            description="Wonder is taking a nap while new cartoons get ready. Check back soon!"
          />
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
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-purple-700 uppercase tracking-wider">
                    {CATEGORY_EMOJI[c.category] || "🎬"} {c.category}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl">
                      <Play size={28} className="text-purple-600 ml-1" fill="currentColor" />
                    </div>
                  </div>
                  {(c.watchProgress || 0) > 0 && (
                    <div className="absolute bottom-2 right-2 w-10 h-10">
                      <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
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
                    {c.duration > 0 && <span>{formatDuration(c.duration)}</span>}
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
