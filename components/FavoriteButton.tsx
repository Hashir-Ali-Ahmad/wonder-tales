"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

type FavType = "books" | "cartoons" | "stories";

// Module-level cache + subscriber so multiple FavoriteButtons stay in sync
// (e.g. star toggled on a detail page is reflected on the list page card).
let favCache: Record<FavType, Set<string>> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

async function loadFavorites(): Promise<Record<FavType, Set<string>>> {
  if (favCache) return favCache;
  try {
    const res = await fetch("/api/child/favorites", { credentials: "include" });
    if (!res.ok) throw new Error();
    const data = await res.json();
    favCache = {
      books: new Set(data.books || []),
      cartoons: new Set(data.cartoons || []),
      stories: new Set(data.stories || []),
    };
  } catch {
    favCache = { books: new Set(), cartoons: new Set(), stories: new Set() };
  }
  return favCache;
}

export default function FavoriteButton({
  type,
  id,
  size = 22,
  className = "",
  label = true,
}: {
  type: FavType;
  id: string;
  size?: number;
  className?: string;
  label?: boolean;
}) {
  const [favorited, setFavorited] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    loadFavorites().then((cache) => {
      if (alive) setFavorited(cache[type].has(id));
    });
    const onChange = () => {
      if (favCache) setFavorited(favCache[type].has(id));
    };
    listeners.add(onChange);
    return () => {
      alive = false;
      listeners.delete(onChange);
    };
  }, [type, id]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    // Optimistic
    if (favCache) {
      if (favCache[type].has(id)) favCache[type].delete(id);
      else favCache[type].add(id);
      notify();
    }
    try {
      const res = await fetch("/api/child/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id }),
      });
      if (!res.ok) throw new Error();
    } catch {
      // Roll back on failure
      if (favCache) {
        if (favCache[type].has(id)) favCache[type].delete(id);
        else favCache[type].add(id);
        notify();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      className={`inline-flex items-center gap-1.5 rounded-full font-black transition-all active:scale-95 ${
        favorited
          ? "bg-[#FFD93D] text-[#3D3548]"
          : "bg-white/90 text-[#707070] hover:text-[#D9536C]"
      } ${className}`}
    >
      <Star
        size={size}
        fill={favorited ? "currentColor" : "none"}
        strokeWidth={2}
      />
      {label && (
        <span className="text-xs uppercase tracking-wider">
          {favorited ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
}
