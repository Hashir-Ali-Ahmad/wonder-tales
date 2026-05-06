"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Film, BookOpen, Sparkles } from "lucide-react";

interface FaveItem {
  type: "books" | "cartoons" | "stories";
  id: string;
  title: string;
  thumbnail: string | null;
  tag?: string;
  href: string;
}

const TYPE_ICON: Record<FaveItem["type"], React.ReactNode> = {
  books: <BookOpen size={11} />,
  cartoons: <Film size={11} />,
  stories: <Sparkles size={11} />,
};

const TYPE_TINT: Record<FaveItem["type"], string> = {
  books: "#FDBA74",
  cartoons: "#C084FC",
  stories: "#F9A8D4",
};

/**
 * Slim horizontal pill row of the kid's starred books, cartoons, and stories.
 * Single line ~38px tall total (label + chips) so it never breaks the
 * 100-vh-locked dashboard layout. Hidden when the kid has no favorites
 * so the grid keeps its full height in the empty state.
 */
export default function MyFavesRow() {
  const [items, setItems] = useState<FaveItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/child/favorites/hydrated", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setItems(data.items || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded || items.length === 0) return null;

  return (
    <section
      className="flex-shrink-0 relative z-10 flex items-center gap-2 min-w-0"
      data-calm-hide
    >
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Star size={14} fill="currentColor" className="text-[#FFD93D]" />
        <h2 className="text-[10px] sm:text-xs font-black text-[#3D3548] uppercase tracking-widest">
          Faves
        </h2>
      </div>
      <div className="flex-1 min-w-0 flex gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden snap-x">
        {items.map((it) => (
          <Link
            key={`${it.type}-${it.id}`}
            href={it.href}
            title={it.title}
            className="flex-shrink-0 snap-start inline-flex items-center gap-1.5 max-w-[160px] bg-white border border-[#F0E8D0] hover:border-[#FFD93D] rounded-full pl-1 pr-3 py-1 shadow-sm hover:shadow-md transition-all active:scale-95"
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-white flex-shrink-0"
              style={{ background: TYPE_TINT[it.type] }}
              aria-hidden="true"
            >
              {TYPE_ICON[it.type]}
            </span>
            <span className="text-[11px] sm:text-xs font-black text-[#3D3548] truncate">
              {it.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
