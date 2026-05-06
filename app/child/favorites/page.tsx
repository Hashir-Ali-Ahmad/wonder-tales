"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Film, BookOpen, Sparkles, Filter, ArrowLeft } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

interface FaveItem {
  type: "books" | "cartoons" | "stories";
  id: string;
  title: string;
  thumbnail: string | null;
  tag?: string;
  href: string;
}

const FILTERS = [
  { value: "", label: "All" },
  { value: "stories", label: "Stories" },
  { value: "books", label: "Books" },
  { value: "cartoons", label: "Cartoons" },
] as const;

const TYPE_BADGE: Record<
  FaveItem["type"],
  { tint: string; deep: string; icon: React.ReactNode; label: string }
> = {
  books: {
    tint: "#FDBA74",
    deep: "#EA580C",
    icon: <BookOpen size={12} />,
    label: "Book",
  },
  cartoons: {
    tint: "#C084FC",
    deep: "#7C3AED",
    icon: <Film size={12} />,
    label: "Cartoon",
  },
  stories: {
    tint: "#F9A8D4",
    deep: "#DB2777",
    icon: <Sparkles size={12} />,
    label: "Story",
  },
};

export default function FavoritesPage() {
  const [items, setItems] = useState<FaveItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<string>("");

  useEffect(() => {
    fetch("/api/child/favorites/hydrated", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setItems(data.items || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const visible = filter ? items.filter((it) => it.type === filter) : items;

  return (
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Premium hero header — gold shimmer, brand-coral title, owl. */}
        <header className="relative overflow-hidden rounded-3xl border-2 border-white shadow-xl mb-6 sm:mb-8">
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(135deg, #FFD93D 0%, #FF9F66 45%, #E96479 100%)",
            }}
          />
          {/* Sparkle field, calm-hidden. */}
          <div
            aria-hidden="true"
            data-calm-hide
            className="absolute inset-0 -z-10 opacity-60"
            style={{
              background:
                "radial-gradient(2.5px 2.5px at 12% 30%, rgba(255,255,255,0.9), transparent 60%), radial-gradient(2px 2px at 28% 75%, rgba(255,255,255,0.7), transparent 60%), radial-gradient(2.5px 2.5px at 60% 20%, rgba(255,255,255,0.85), transparent 60%), radial-gradient(2px 2px at 78% 60%, rgba(255,255,255,0.7), transparent 60%), radial-gradient(3px 3px at 90% 30%, rgba(255,255,255,0.9), transparent 60%)",
            }}
          />
          <div className="relative flex items-center gap-4 sm:gap-6 p-5 sm:p-7">
            <Link
              href="/child/dashboard"
              aria-label="Back to dashboard"
              className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/90 hover:bg-white text-[#3D3548] flex items-center justify-center shadow-sm transition-all active:scale-95"
            >
              <ArrowLeft size={20} />
            </Link>
            <div className="flex-1 min-w-0 text-white">
              <div className="inline-flex items-center gap-1.5 bg-white/25 backdrop-blur-sm border border-white/40 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-1">
                <Star size={11} fill="currentColor" /> Favorites
              </div>
              <h1
                className="text-2xl sm:text-3xl md:text-4xl font-black leading-tight"
                style={{ textShadow: "0 2px 6px rgba(0,0,0,0.18)" }}
              >
                My Special Collection
              </h1>
              <p
                className="text-[11px] sm:text-sm font-bold opacity-95 mt-0.5"
                style={{ textShadow: "0 1px 2px rgba(0,0,0,0.18)" }}
              >
                {items.length === 0
                  ? "Star anything you love and it'll show up here!"
                  : `${items.length} ${items.length === 1 ? "favorite" : "favorites"} saved`}
              </p>
            </div>
            <div className="hidden sm:block flex-shrink-0">
              <WonderOwl size={84} mood="celebrating" />
            </div>
          </div>
        </header>

        {/* Filter chips */}
        {items.length > 0 && (
          <div className="flex items-center gap-2 mb-5 sm:mb-7 -mx-4 sm:mx-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[#707070] font-black text-xs uppercase tracking-wider flex-shrink-0">
              <Filter size={14} /> Filter:
            </div>
            <div className="flex gap-2 overflow-x-auto px-4 sm:px-0 [&::-webkit-scrollbar]:hidden">
              {FILTERS.map((f) => {
                const active = filter === f.value;
                return (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition-all whitespace-nowrap flex-shrink-0 min-h-[40px] ${
                      active
                        ? "bg-[#D9536C] text-white shadow-sm"
                        : "bg-white border-2 border-[#E5E5E5] text-[#707070] hover:border-[#D9536C]"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
          </div>
          </div>
        )}

        {/* Empty state */}
        {loaded && items.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-[#F0E8D0] p-10 sm:p-14 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#FFD93D]/20 mb-4">
              <Star size={36} className="text-[#FFD93D]" fill="currentColor" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] mb-2">
              Your collection is empty
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070] max-w-md mx-auto mb-6">
              When you find a story, book, or cartoon you love, tap the star to
              save it here forever!
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Link
                href="/child/stories"
                className="inline-flex items-center gap-2 bg-[#D9536C] hover:bg-[#B84158] text-white px-5 py-3 rounded-2xl font-black text-sm shadow-md active:scale-95 transition-all"
              >
                <Sparkles size={16} /> Browse stories
              </Link>
              <Link
                href="/child/books"
                className="inline-flex items-center gap-2 bg-white border-2 border-[#E5E5E5] hover:border-[#FFD93D] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-sm active:scale-95 transition-all"
              >
                <BookOpen size={16} /> Browse books
              </Link>
            </div>
          </div>
        ) : !loaded ? (
          <p className="text-center font-bold text-[#A0A0A0] py-12">Loading…</p>
        ) : visible.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#F0E8D0] p-10 text-center">
            <p className="font-black text-[#3D3548] mb-1">Nothing here yet!</p>
            <p className="text-sm font-bold text-[#707070]">
              Try a different filter — or save something new with a star.
            </p>
          </div>
        ) : (
          /* Premium grid — large rounded tiles, gradient overlay, type badge,
             type-tinted bottom strip, lift on hover. */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {visible.map((it) => {
              const badge = TYPE_BADGE[it.type];
              return (
                <Link
                  key={`${it.type}-${it.id}`}
                  href={it.href}
                  className="group relative bg-white rounded-2xl overflow-hidden border border-[#F0E8D0] shadow-sm hover:shadow-xl transition-all hover:-translate-y-1"
                >
                  {/* Thumbnail / gradient slot */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {it.thumbnail ? (
                      <Image
                        src={it.thumbnail}
                        alt={it.title}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        unoptimized={it.thumbnail.startsWith("data:")}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, ${badge.tint}, #FFD93D)`,
                        }}
                      >
                        <span className="text-5xl opacity-80">
                          {it.type === "stories" ? "✨" : it.type === "books" ? "📖" : "🎬"}
                        </span>
                      </div>
                    )}
                    {/* Type badge */}
                    <div
                      className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/95 backdrop-blur-sm shadow-sm font-black text-[10px] uppercase tracking-wider"
                      style={{ color: badge.deep }}
                    >
                      {badge.icon} {badge.label}
                    </div>
                    {/* Star pin */}
                    <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#FFD93D] flex items-center justify-center shadow-md">
                      <Star
                        size={14}
                        className="text-[#3D3548]"
                        fill="currentColor"
                      />
                    </div>
                    {/* Bottom gradient veil for text legibility */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-2/5 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 100%)",
                      }}
                    />
                  </div>

                  {/* Title strip — type-tinted top border for a premium feel */}
                  <div
                    className="border-t-[3px] p-3 sm:p-4"
                    style={{ borderTopColor: badge.tint }}
                  >
                    <h3 className="text-sm sm:text-base font-black text-[#3D3548] leading-tight line-clamp-2">
                      {it.title}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
