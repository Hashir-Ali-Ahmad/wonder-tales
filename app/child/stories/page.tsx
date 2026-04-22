"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Plus, Sparkles, Clock, WifiOff } from "lucide-react";
import { useSession } from "next-auth/react";
import gsap from "gsap";
import { cacheStories, getAllCachedStories, getCachedStoryIds } from "@/lib/offline-storage";
import EmptyState from "@/components/EmptyState";
import StoryCardArt from "@/components/StoryCardArt";

const THEME_EMOJI: Record<string, string> = {
  Space: "🚀",
  Jungle: "🌴",
  Undersea: "🐟",
  "Candy Land": "🍭",
  "Magic Forest": "🌟",
};

const THEME_BADGE_COLORS: Record<string, { bg: string; text: string }> = {
  Space: { bg: "#FFD93D", text: "#4D455D" },
  Jungle: { bg: "#FFD93D", text: "#2d5a3a" },
  Undersea: { bg: "#FFD93D", text: "#2D4356" },
  "Candy Land": { bg: "#FFFFFF", text: "#E96479" },
  "Magic Forest": { bg: "#FFD93D", text: "#E96479" },
};

export default function MagicBookshelf() {
  const { data: session } = useSession();
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cachedIds, setCachedIds] = useState<Set<string>>(new Set());
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (session?.user) {
      fetchStories();
    }

    // Track online/offline status.
    const goOffline = () => setIsOffline(true);
    const goOnline = () => { setIsOffline(false); fetchStories(); };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    setIsOffline(!navigator.onLine);

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, [session]);

  const fetchStories = async () => {
    try {
      const res = await fetch(`/api/child/stories?childId=${session?.user?.id}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setStories(data);

        // Cache all fetched stories to IndexedDB for offline access.
        cacheStories(data);

        // Update cached IDs for badge display.
        getCachedStoryIds().then(setCachedIds);
      }

      setTimeout(() => {
        gsap.fromTo(
          ".story-card",
          { y: 50, opacity: 0, rotate: -5 },
          { y: 0, opacity: 1, rotate: 0, duration: 0.6, stagger: 0.1, ease: "back.out(1.7)" }
        );
      }, 100);
    } catch {
      // Offline or network error — load from IndexedDB.
      const cached = await getAllCachedStories();
      if (cached.length > 0) {
        setStories(cached);
        setIsOffline(true);
      }
      getCachedStoryIds().then(setCachedIds);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <Link
            href="/child/dashboard"
            className="bg-white p-3 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#E96479]"
          >
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-4xl font-black text-[#4D455D] flex items-center gap-3">
            <BookOpen className="text-[#E96479]" size={36} />
            Magic Bookshelf
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isOffline && (
            <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-xl font-bold text-sm border border-orange-200">
              <WifiOff size={16} /> Offline Mode
            </div>
          )}
          <Link
            href="/child/stories/create"
            className="bg-[#E96479] text-white px-8 py-4 rounded-[30px] font-black text-xl flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={24} /> Create New Story
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 animate-pulse">
          <Sparkles className="text-[#FFD93D] mb-4" size={48} />
          <p className="text-2xl font-bold text-[#707070]">Summoning stories...</p>
        </div>
      ) : stories.length === 0 ? (
        <EmptyState
          size="lg"
          mood="reading"
          title="Your shelf is empty!"
          description="Every great adventurer needs a story. Wonder the Owl is ready to help you create your first one!"
          action={
            <Link
              href="/child/stories/create"
              className="inline-flex items-center gap-2 bg-[#FFD93D] text-[#4D455D] px-10 py-5 rounded-[40px] font-black text-2xl shadow-xl hover:-translate-y-2 transition-all active:scale-95 sparkle-click"
            >
              Start Your First Quest <Plus size={28} />
            </Link>
          }
        />
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {stories.map((story) => {
            const badgeColor = THEME_BADGE_COLORS[story.theme] || THEME_BADGE_COLORS["Magic Forest"];
            const themeEmoji = THEME_EMOJI[story.theme] || "✨";
            const isUrdu = story.language === "urdu";
            return (
              <Link
                key={story._id}
                href={`/child/stories/${story._id}`}
                className="story-card group relative h-[420px] rounded-[32px] overflow-hidden shadow-xl hover:shadow-2xl transition-all card-tilt sparkle-click bg-[#4D455D]"
              >
                {/* Themed SVG pattern — instant render */}
                <StoryCardArt theme={story.theme} />

                {/* Dark gradient overlay for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 pointer-events-none z-[1]" />

                {/* Book spine left edge */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-2 z-[2]"
                  style={{ background: badgeColor.bg, opacity: 0.9 }}
                />

                {/* Top badges row */}
                <div className="absolute top-4 left-4 right-4 flex items-start justify-between z-10">
                  <div
                    className="px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md"
                    style={{ backgroundColor: badgeColor.bg, color: badgeColor.text }}
                  >
                    <span>{themeEmoji}</span>
                    {story.theme || "Story"}
                  </div>
                  {cachedIds.has(story._id) && (
                    <div className="bg-green-500 text-white px-2 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 shadow-md">
                      <WifiOff size={10} /> Saved
                    </div>
                  )}
                </div>

                {/* Title + footer — flex anchored to bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-6 z-10 flex flex-col gap-3">
                  <h3
                    className={`text-2xl font-black text-white line-clamp-3 leading-tight drop-shadow-lg ${
                      isUrdu ? "font-urdu text-right" : ""
                    }`}
                    dir={isUrdu ? "rtl" : "ltr"}
                  >
                    {story.title}
                  </h3>

                  <div className="flex items-center justify-between text-xs font-bold text-white/90">
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} />
                      {new Date(story.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black uppercase tracking-wider text-xs group-hover:gap-2 transition-all shadow-md"
                      style={{ backgroundColor: badgeColor.bg, color: badgeColor.text }}
                    >
                      Read <Sparkles size={12} className="group-hover:animate-spin" />
                    </span>
                  </div>
                </div>

                {/* Subtle shine effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </Link>
            );
          })}
        </div>
      )}

      {/* Background Decor */}
      <div className="fixed bottom-0 right-0 p-12 opacity-10 pointer-events-none">
        <Sparkles size={200} className="text-[#E96479]" />
      </div>
    </div>
  );
}
