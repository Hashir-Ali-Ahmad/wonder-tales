"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, Volume2, Sparkles, Star, RefreshCcw, WifiOff } from "lucide-react";
import Link from "next/link";
import { speak } from "@/lib/speech-utils";
import { getCachedStory, cacheStory } from "@/lib/offline-storage";
import ThemedBackground from "@/components/ThemedBackground";
import StoryCover from "@/components/StoryCover";
import MascotLoader from "@/components/MascotLoader";
import BlinkReminder from "@/components/screen-safety/BlinkReminder";
import ReadingControls from "@/components/reading/ReadingControls";
import ListenOnlyOverlay from "@/components/reading/ListenOnlyOverlay";
import { useReadingSettings, readingStyle } from "@/components/reading/useReadingSettings";
import gsap from "gsap";

export default function StorybookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isReading, setIsReading] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [listenOnly, setListenOnly] = useState(false);
  const { settings: reading } = useReadingSettings();

  useEffect(() => {
    fetchStory();
  }, [id]);

  const fetchStory = async () => {
    try {
      const res = await fetch(`/api/child/stories/${id}`);
      const data = await res.json();
      setStory(data);
      setFromCache(false);

      // Cache for offline.
      cacheStory(data);

      gsap.fromTo(
        ".book-container",
        { scale: 0.8, opacity: 0, rotateY: 90 },
        { scale: 1, opacity: 1, rotateY: 0, duration: 1, ease: "power4.out" }
      );
    } catch {
      // Network failed — try IndexedDB.
      const cached = await getCachedStory(id);
      if (cached) {
        setStory(cached);
        setFromCache(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const isUrdu = story?.language === "urdu";

  const handleRead = () => {
    if (!story) return;
    setIsReading(true);
    speak(story.content, null, isUrdu ? "ur-PK" : "en-US");
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsReading(false);
    setListenOnly(false);
  };

  const handleListenOnly = () => {
    if (!story) return;
    setListenOnly(true);
    setIsReading(true);
    speak(story.content, null, isUrdu ? "ur-PK" : "en-US");
  };

  if (loading) return <MascotLoader size="md" message="Opening the magic book" />;

  if (!story) return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-black text-[#4D455D] mb-4">Oops! The magic vanished.</h2>
        <Link href="/child/stories" className="bg-[#E96479] text-white px-8 py-4 rounded-2xl font-bold">Go Back</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 lg:p-12 relative overflow-hidden">
      <BlinkReminder />
      <ThemedBackground theme={story.theme} />
      {/* Header */}
      <header className="max-w-5xl mx-auto flex items-center justify-between mb-8 relative z-10">
        <Link 
          href="/child/stories" 
          onClick={handleStop}
          className="bg-white p-4 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#707070]"
        >
          <ArrowLeft size={24} />
        </Link>
        <div className="flex items-center gap-4">
            {fromCache && (
              <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-3 py-2 rounded-xl font-bold text-xs border border-orange-200">
                <WifiOff size={14} /> Offline
              </div>
            )}
            <button
               onClick={isReading ? handleStop : handleRead}
               className={`p-4 rounded-full shadow-lg transition-all active:scale-90 ${
                 isReading ? "bg-red-500 text-white animate-pulse" : "bg-[#FFD93D] text-[#4D455D]"
               }`}
            >
               {isReading ? <RefreshCcw size={32} /> : <Volume2 size={32} />}
            </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto relative">
        <div className="book-container bg-white rounded-[40px] shadow-2xl border-x-[15px] border-[#E96479] min-h-[600px] flex flex-col lg:flex-row divide-x-2 divide-[#F5F5F5] overflow-hidden">
            
            {/* Left Page (Visual/Intro) */}
            <div className="lg:w-1/2 p-12 flex flex-col items-center justify-center text-center bg-red-50/30">
                <StoryCover
                  theme={story.theme}
                  imageUrl={story.imgUrl}
                  title={story.title}
                  className="w-64 h-64 rounded-3xl mb-8 shadow-lg border-4 border-white"
                />
                <h1
                  className={`text-5xl font-black text-[#4D455D] mb-6 leading-tight ${isUrdu ? "font-urdu" : ""}`}
                  dir={isUrdu ? "rtl" : "ltr"}
                >
                    {story.title}
                </h1>
                <div className="bg-[#E96479] text-white px-6 py-2 rounded-full font-black uppercase text-sm tracking-widest">
                    {story.theme} Adventure
                </div>
            </div>

            {/* Right Page (Content) */}
            <div
              className={`lg:w-1/2 p-12 md:p-16 flex flex-col ${isUrdu ? "font-urdu" : ""}`}
              dir={isUrdu ? "rtl" : "ltr"}
            >
                <div className="max-w-[60ch]">
                    <p
                      style={readingStyle(reading)}
                      className={`font-medium first-letter:text-7xl first-letter:font-black first-letter:text-[#D9536C] ${
                        isUrdu
                          ? "first-letter:float-right first-letter:ml-3 font-urdu"
                          : "first-letter:float-left first-letter:mr-3"
                      }`}
                    >
                        {story.content}
                    </p>
                </div>

                <div className="mt-auto pt-12">
                   <div className="bg-green-50 p-8 rounded-[30px] border-4 border-dashed border-green-200">
                      <h3 className="text-xl font-black text-green-700 mb-2 flex items-center gap-2">
                         <Sparkles size={20} /> {isUrdu ? "سبق" : "The Moral of the Story"}
                      </h3>
                      <p className="text-lg font-bold text-green-600">
                         {story.moral}
                      </p>
                   </div>
                </div>
            </div>
        </div>

        {/* Page Decorations */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 opacity-20 rotate-12">
           <Star size={300} className="text-[#FFD93D]" />
        </div>
      </main>

      <footer className="max-w-5xl mx-auto mt-12 text-center pb-12">
         <p className="text-[#A0A0A0] font-bold uppercase tracking-widest">A WonderTales Original Magic Story</p>
      </footer>

      <ReadingControls onListenOnly={handleListenOnly} />
      <ListenOnlyOverlay active={listenOnly} onStop={handleStop} />
    </div>
  );
}
