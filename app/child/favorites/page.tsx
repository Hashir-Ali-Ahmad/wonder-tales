"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Film,
  BookOpen,
  Sparkles,
  Filter,
  ArrowLeft,
  Heart,
} from "lucide-react";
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
  { value: "", label: "All", emoji: "⭐" },
  { value: "stories", label: "Stories", emoji: "✨" },
  { value: "books", label: "Books", emoji: "📖" },
  { value: "cartoons", label: "Cartoons", emoji: "🎬" },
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
    <div className="h-full overflow-y-auto bg-[#FFFDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <CollectionHero
          itemCount={items.length}
          loaded={loaded}
        />

        {/* Filter strip — only when there are items */}
        {items.length > 0 && (
          <FilterStrip filter={filter} setFilter={setFilter} />
        )}

        {loaded && items.length === 0 ? (
          <EmptyCollection />
        ) : !loaded ? (
          <p className="text-center font-bold text-[#A0A0A0] py-12 mt-6">
            Loading…
          </p>
        ) : visible.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#F0E8D0] p-10 text-center mt-2">
            <p className="font-black text-[#3D3548] mb-1">Nothing here yet!</p>
            <p className="text-sm font-bold text-[#707070]">
              Try a different filter — or save something new with a star.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mt-2">
            {visible.map((it) => {
              const badge = TYPE_BADGE[it.type];
              return (
                <Link
                  key={`${it.type}-${it.id}`}
                  href={it.href}
                  className="group relative bg-white rounded-2xl overflow-hidden border border-[#F0E8D0] shadow-sm hover:shadow-xl transition-all hover:-translate-y-1"
                >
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
                          {it.type === "stories"
                            ? "✨"
                            : it.type === "books"
                              ? "📖"
                              : "🎬"}
                        </span>
                      </div>
                    )}
                    <div
                      className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/95 backdrop-blur-sm shadow-sm font-black text-[10px] uppercase tracking-wider"
                      style={{ color: badge.deep }}
                    >
                      {badge.icon} {badge.label}
                    </div>
                    <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#FFD93D] flex items-center justify-center shadow-md">
                      <Star
                        size={14}
                        className="text-[#3D3548]"
                        fill="currentColor"
                      />
                    </div>
                    <div
                      className="absolute inset-x-0 bottom-0 h-2/5 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 100%)",
                      }}
                    />
                  </div>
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
        <Star size={12} className="text-[#FFD93D]" fill="currentColor" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Favorites
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       COLLECTION HERO                              */
/* ------------------------------------------------------------------ */

function CollectionHero({
  itemCount,
  loaded,
}: {
  itemCount: number;
  loaded: boolean;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #FFD93D 0%, #FF9F66 45%, #E96479 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/35 blur-3xl pointer-events-none"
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
      {/* Floating "starred" sticker corners */}
      <span
        className="hidden sm:flex absolute top-6 right-8 w-12 h-12 rounded-2xl bg-white/30 backdrop-blur border-2 border-white/60 rotate-12 shadow-md items-center justify-center wt-float-y"
        aria-hidden
      >
        <Star size={20} className="text-[#FFD93D]" fill="currentColor" />
      </span>
      <span
        className="hidden lg:flex absolute bottom-6 right-24 w-10 h-10 rounded-2xl bg-white/30 backdrop-blur border-2 border-white/60 -rotate-6 shadow-md items-center justify-center wt-float-y-slow"
        aria-hidden
      >
        <Heart
          size={18}
          className="text-[#E96479]"
          fill="currentColor"
        />
      </span>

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
              <Star size={12} fill="currentColor" />
              {loaded
                ? itemCount === 0
                  ? "Empty"
                  : `${itemCount} saved`
                : "Loading..."}
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            My Special <span className="text-[#3D3548]">Collection</span>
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
            میرے پسندیدہ
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            {itemCount === 0
              ? "Star anything you love and it'll show up right here. Stories, books, cartoons — your shelf, your rules."
              : "Everything you starred lives here. Tap any tile to jump back in."}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          FILTER STRIP                              */
/* ------------------------------------------------------------------ */

function FilterStrip({
  filter,
  setFilter,
}: {
  filter: string;
  setFilter: (s: string) => void;
}) {
  return (
    <div className="mt-6 sm:mt-7 mb-6 sm:mb-7">
      <div className="flex gap-2 sm:gap-2.5 items-center overflow-x-auto pb-2 no-scrollbar">
        <div className="hidden sm:flex items-center gap-1.5 text-[#707070] font-black text-[11px] uppercase tracking-widest shrink-0">
          <Filter size={14} /> Filter
        </div>
        {FILTERS.map((f) => {
          const isActive = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 sm:px-4 py-2 min-h-[44px] rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 backdrop-blur inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-[#E96479] text-white shadow-md"
                  : "bg-white/85 border border-[#E5E5E5] text-[#3D3548] hover:border-[#E96479] shadow-sm"
              }`}
            >
              <span>{f.emoji}</span>
              {f.label}
              {isActive && <Sparkles size={11} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                        EMPTY COLLECTION                            */
/* ------------------------------------------------------------------ */

function EmptyCollection() {
  return (
    <div className="bg-white rounded-3xl border-2 border-dashed border-[#F0E8D0] p-8 sm:p-12 text-center mt-6">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#FFD93D]/20 mb-4">
        <Star
          size={36}
          className="text-[#FFD93D]"
          fill="currentColor"
        />
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] mb-2">
        Your collection is empty
      </h2>
      <p className="text-sm sm:text-base font-bold text-[#707070] max-w-md mx-auto mb-6">
        When you find a story, book, or cartoon you love, tap the star to save
        it here forever!
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        <Link
          href="/child/stories"
          className="inline-flex items-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-2xl font-black text-sm shadow-md active:scale-95 transition-all"
        >
          <Sparkles size={16} /> Browse stories
        </Link>
        <Link
          href="/child/books"
          className="inline-flex items-center gap-2 bg-white border-2 border-[#E5E5E5] hover:border-[#EA580C] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-sm active:scale-95 transition-all"
        >
          <BookOpen size={16} /> Browse books
        </Link>
        <Link
          href="/child/cartoons"
          className="inline-flex items-center gap-2 bg-white border-2 border-[#E5E5E5] hover:border-[#7C3AED] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-sm active:scale-95 transition-all"
        >
          <Film size={16} /> Browse cartoons
        </Link>
      </div>
    </div>
  );
}
