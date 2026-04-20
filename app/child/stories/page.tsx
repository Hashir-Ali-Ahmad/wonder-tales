"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Plus, Sparkles, Clock, Star, WifiOff } from "lucide-react";
import { useSession } from "next-auth/react";
import gsap from "gsap";
import { cacheStories, getAllCachedStories, getCachedStoryIds } from "@/lib/offline-storage";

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
        <div className="max-w-2xl mx-auto bg-white p-16 rounded-[60px] border-8 border-dashed border-[#E5E5E5] text-center">
          <div className="w-32 h-32 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-8 text-[#A0A0A0]">
            <BookOpen size={64} />
          </div>
          <h2 className="text-3xl font-black text-[#4D455D] mb-4">Your shelf is empty!</h2>
          <p className="text-xl font-bold text-[#707070] mb-10">
            Every great adventurer needs a story. Create your first one today!
          </p>
          <Link
            href="/child/stories/create"
            className="inline-flex items-center gap-2 bg-[#FFD93D] text-[#4D455D] px-10 py-5 rounded-[40px] font-black text-2xl shadow-xl hover:-translate-y-2 transition-all active:scale-95"
          >
            Start Your First Quest <Plus size={28} />
          </Link>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {stories.map((story) => (
            <Link
              key={story._id}
              href={`/child/stories/${story._id}`}
              className="story-card group bg-white rounded-[40px] border-4 border-transparent hover:border-[#E96479] shadow-lg hover:shadow-2xl transition-all overflow-hidden relative"
            >
              {/* Fake Book Spine/Edge */}
              <div className="absolute left-0 top-0 bottom-0 w-4 bg-[#E96479] opacity-20"></div>

              {/* Offline badge */}
              {cachedIds.has(story._id) && (
                <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 z-10">
                  <WifiOff size={10} /> Saved
                </div>
              )}

              <div className="p-8 pt-10">
                {story.imgUrl ? (
                  <img
                    src={story.imgUrl}
                    alt=""
                    className="w-16 h-16 rounded-2xl object-cover mb-6"
                  />
                ) : (
                  <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-6 text-[#E96479]">
                    <Star size={32} />
                  </div>
                )}
                <h3 className="text-2xl font-black text-[#4D455D] mb-4 line-clamp-2 leading-tight">
                  {story.title}
                </h3>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#707070] uppercase tracking-wider">
                    <Clock size={16} /> {new Date(story.createdAt).toLocaleDateString()}
                  </div>
                  {story.theme && (
                    <div className="bg-[#FDF9F0] px-4 py-2 rounded-xl inline-block self-start text-xs font-black text-[#E96479] uppercase">
                      {story.theme}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#E96479] p-4 flex items-center justify-between text-white font-black group-hover:bg-[#D85368] transition-colors">
                <span>READ NOW</span>
                <Sparkles size={20} className="animate-pulse" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Background Decor */}
      <div className="fixed bottom-0 right-0 p-12 opacity-10 pointer-events-none">
        <Sparkles size={200} className="text-[#E96479]" />
      </div>
    </div>
  );
}
