"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Sparkles,
  Clock,
  WifiOff,
  ArrowLeft,
  Wand2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import {
  cacheStories,
  getAllCachedStories,
  getCachedStoryIds,
} from "@/lib/offline-storage";
import EmptyState from "@/components/EmptyState";
import StoryCardArt from "@/components/StoryCardArt";
import { formatShortDate } from "@/lib/format-date";
import GlassCard from "@/components/premium/GlassCard";
import EntranceStagger from "@/components/premium/EntranceStagger";
import { WonderOwl } from "@/components/Mascot";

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

    const goOffline = () => setIsOffline(true);
    const goOnline = () => {
      setIsOffline(false);
      fetchStories();
    };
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
      const res = await fetch(
        `/api/child/stories?childId=${session?.user?.id}`,
      );
      const data = await res.json();

      if (Array.isArray(data)) {
        setStories(data);
        cacheStories(data);
        getCachedStoryIds().then(setCachedIds);
      }
    } catch {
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
    <div className="h-full overflow-y-auto bg-[#FFFDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <BookshelfHero
          storyCount={stories.length}
          loading={loading}
          isOffline={isOffline}
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <Sparkles className="text-[#FFD93D] mb-4" size={48} />
            <p className="text-xl sm:text-2xl font-bold text-[#707070]">
              Summoning stories...
            </p>
          </div>
        ) : stories.length === 0 ? (
          <EmptyShelf />
        ) : (
          <section className="mt-8 sm:mt-10">
            <header className="flex items-end justify-between gap-3 mb-5 sm:mb-6">
              <div>
                <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#E96479] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#E96479]" />
                  Your library
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                  {stories.length}{" "}
                  {stories.length === 1 ? "tale" : "tales"} on the shelf
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest bg-[#E96479]/15 text-[#E96479]">
                <BookOpen size={11} /> Tap to read
              </span>
            </header>

            <EntranceStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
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
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <StoryCardArt theme={story.theme} />
                      <div
                        className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)",
                        }}
                      />
                      <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-black text-[#3D3548] uppercase tracking-wider shadow-sm flex items-center gap-1">
                        <span>{themeEmoji}</span>
                        {story.theme || "Story"}
                      </div>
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
          </section>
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
        <BookOpen size={12} className="text-[#E96479]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Bookshelf
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                        BOOKSHELF HERO                              */
/* ------------------------------------------------------------------ */

function BookshelfHero({
  storyCount,
  loading,
  isOffline,
}: {
  storyCount: number;
  loading: boolean;
  isOffline: boolean;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #E96479 0%, #FF9F66 45%, #FFD93D 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/30 blur-3xl pointer-events-none"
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
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0"
              aria-hidden
            >
              <WonderOwl size={36} mood="reading" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} />
              {loading
                ? "Loading..."
                : storyCount === 0
                  ? "Empty shelf"
                  : `${storyCount} ${storyCount === 1 ? "tale" : "tales"} saved`}
            </p>
            {isOffline && (
              <span className="inline-flex items-center gap-1 bg-orange-500/30 backdrop-blur border border-orange-300/50 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                <WifiOff size={11} /> Offline
              </span>
            )}
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Magic <span className="text-[#3D3548]">Bookshelf</span>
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
            میری کہانیاں
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            {storyCount === 0
              ? "Every story Wonder writes for you lands here. Time to write your first."
              : "Every tale Wonder wrote for you, saved forever. Tap a cover to read it again."}
          </p>

          <div className="mt-5 sm:mt-6">
            <Link
              href="/child/stories/create"
              className="group inline-flex items-center gap-2 bg-white text-[#E96479] hover:bg-[#FFFDD0] px-5 sm:px-6 py-3 rounded-2xl font-black text-sm sm:text-base shadow-xl transition-all active:scale-95"
            >
              <Plus size={18} />
              Create a new story
              <Wand2 size={16} className="group-hover:rotate-12 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          EMPTY SHELF                               */
/* ------------------------------------------------------------------ */

function EmptyShelf() {
  // Hand-picked starter prompts that map cleanly to the create-page
  // theme + character choices. Tapping a chip routes to /create with
  // the chosen params pre-selected via querystring.
  const STARTERS: Array<{
    label: string;
    emoji: string;
    theme: string;
    character: string;
    accent: string;
  }> = [
    { label: "A brave lion in space", emoji: "🦁", theme: "Space", character: "Brave Lion", accent: "#7C3AED" },
    { label: "A magic fairy in candy land", emoji: "🧚", theme: "Candy Land", character: "Magic Fairy", accent: "#E96479" },
    { label: "A clever robot in the jungle", emoji: "🤖", theme: "Jungle", character: "Clever Robot", accent: "#059669" },
    { label: "A friendly dragon undersea", emoji: "🐉", theme: "Undersea", character: "Friendly Dragon", accent: "#2563EB" },
  ];

  return (
    <div className="mt-8 sm:mt-10">
      <EmptyState
        size="lg"
        mood="reading"
        title="Your shelf is empty!"
        description="Every great adventurer needs their first story. Pick a starter below — or tap “Start your first quest” for full control."
        action={
          <Link
            href="/child/stories/create"
            className="inline-flex items-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-8 py-4 rounded-2xl font-black text-base sm:text-lg shadow-xl shadow-[#E96479]/30 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            <Plus size={20} />
            Start your first quest
          </Link>
        }
      />

      {/* Starter prompt chips — quick-tap shortcuts that route into the
          create flow with the theme + character pre-selected, so a
          first-time kid doesn't face the full picker grid alone. */}
      <div className="max-w-2xl mx-auto mt-6 sm:mt-7">
        <p className="text-center text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#707070] mb-3">
          ⭐ Or start from a prompt
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {STARTERS.map((s) => (
            <Link
              key={s.label}
              href={{
                pathname: "/child/stories/create",
                query: { theme: s.theme, character: s.character },
              }}
              className="group flex items-center gap-2.5 bg-white rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all"
              style={{ border: `2px solid ${s.accent}33` }}
            >
              <span
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xl sm:text-2xl shrink-0"
                style={{ background: `${s.accent}15` }}
                aria-hidden
              >
                {s.emoji}
              </span>
              <span className="font-black text-xs sm:text-sm text-[#3D3548] leading-tight flex-1 min-w-0">
                {s.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
