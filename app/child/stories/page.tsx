"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Plus, Sparkles, Clock, WifiOff } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useSession } from "next-auth/react";
import { cacheStories, getAllCachedStories, getCachedStoryIds } from "@/lib/offline-storage";
import EmptyState from "@/components/EmptyState";
import StoryCardArt from "@/components/StoryCardArt";
import { formatShortDate } from "@/lib/format-date";
import GlassCard from "@/components/premium/GlassCard";
import EntranceStagger from "@/components/premium/EntranceStagger";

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
      // Entrance animation now handled by <EntranceStagger> wrapping
      // the grid — same component the books library uses, so the two
      // pages match visually and we avoid maintaining a parallel GSAP
      // selector-based stagger here.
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
    // h-full + overflow-y-auto so the page is its OWN scroll container
    // (matches Books page). Without this, the wrapping <main> (which is
    // `overflow-hidden` for list routes via ChromeAwareMain) clipped the
    // content and there was no scrollbar at all.
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="Magic Bookshelf"
          subtitle="Your personal library of AI stories"
          icon={<BookOpen className="text-[#E96479]" />}
          rightSlot={
            <div className="flex items-center gap-2">
              {isOffline && (
                <div className="hidden sm:flex items-center gap-1.5 bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg font-bold text-xs border border-orange-200">
                  <WifiOff size={14} /> Offline
                </div>
              )}
              <Link
                href="/child/stories/create"
                className="bg-[#E96479] text-white px-3 sm:px-5 h-10 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-md hover:shadow-lg active:scale-95 transition-all"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Create New</span>
                <span className="sm:hidden">New</span>
              </Link>
            </div>
          }
        />
      </div>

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
        <EntranceStagger className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {stories.map((story) => {
            const badgeColor =
              THEME_BADGE_COLORS[story.theme] ||
              THEME_BADGE_COLORS["Magic Forest"];
            const themeEmoji = THEME_EMOJI[story.theme] || "✨";
            const isUrdu = story.language === "urdu";
            const isCached = cachedIds.has(story._id);
            return (
              <GlassCard
                key={story._id}
                href={`/child/stories/${story._id}`}
                tint="rgba(233, 100, 121, 0.22)"
                className="overflow-hidden"
              >
                {/* Cover region — same aspect-[4/3] proportions as the
                    books library so the two grids align pixel-for-pixel
                    on every breakpoint. The themed SVG fills the cover
                    in place of a static thumbnail. */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <StoryCardArt theme={story.theme} />
                  {/* Bottom-edge fade so the topic chip stays legible
                      even on busy patterns like Candy Land. */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)",
                    }}
                  />
                  {/* Theme chip — same position + styling as the topic
                      chip on book cards. */}
                  <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#4D455D] uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <span>{themeEmoji}</span>
                    {story.theme || "Story"}
                  </div>
                  {/* "Saved offline" badge stays visible — it's the only
                      story-specific signal worth surfacing on the card. */}
                  {isCached && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                      <WifiOff size={10} /> Saved
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3
                    className={`text-lg sm:text-xl font-black text-[#3D3548] mb-2 line-clamp-2 ${
                      isUrdu ? "font-urdu text-right" : ""
                    }`}
                    dir={isUrdu ? "rtl" : "ltr"}
                  >
                    {story.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs font-bold text-[#707070] uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} />
                      {formatShortDate(story.createdAt)}
                    </span>
                    <span
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-white/60 group-hover:gap-2 transition-all"
                      style={{
                        backgroundColor: badgeColor.bg,
                        color: badgeColor.text,
                      }}
                    >
                      Read <Sparkles size={10} />
                    </span>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </EntranceStagger>
      )}

      {/* Background Decor */}
      <div className="fixed bottom-0 right-0 p-12 opacity-10 pointer-events-none">
        <Sparkles size={200} className="text-[#E96479]" />
      </div>
    </div>
  );
}
