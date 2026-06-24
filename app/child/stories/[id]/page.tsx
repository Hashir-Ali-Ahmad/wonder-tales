"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, Volume2, Sparkles, Star, RefreshCcw, WifiOff, Printer } from "lucide-react";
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
import FavoriteButton from "@/components/FavoriteButton";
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

  const handlePrint = () => {
    if (!story) return;
    // Open the print-friendly view in a new tab. The dedicated route
    // exists for exactly this use-case so the screen-safety chrome
    // (FinishBar, ReadingControls, ListenOnlyOverlay, etc.) never
    // leaks onto the printed page.
    window.open(`/story-print/${id}`, "_blank");
  };

  if (loading) return <MascotLoader size="md" message="Opening the magic book" />;

  if (!story) return (
    <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-black text-[#4D455D] mb-4">Oops! The magic vanished.</h2>
        <Link href="/child/stories" className="bg-[#E96479] text-white px-8 py-4 rounded-2xl font-bold">Go Back</Link>
    </div>
  );

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 md:p-5 relative flex flex-col gap-3">
      <BlinkReminder />
      <ThemedBackground theme={story.theme} />

      {/* Compact header — slim row, doesn't eat the page */}
      <header className="flex-shrink-0 flex items-center justify-between gap-3 relative z-10">
        <Link
          href="/child/stories"
          onClick={handleStop}
          aria-label="Back to stories"
          className="bg-white p-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#707070] flex-shrink-0"
        >
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <h1
          className={`flex-1 min-w-0 text-lg md:text-xl font-black text-[#4D455D] text-center ${
            isUrdu ? "font-urdu whitespace-nowrap" : "truncate"
          }`}
          dir={isUrdu ? "rtl" : "ltr"}
          style={
            isUrdu
              ? { lineHeight: 1.8, overflow: "visible", paddingTop: "0.25rem" }
              : undefined
          }
        >
          {story.title}
        </h1>
        <div className="flex items-center gap-2 flex-shrink-0">
          {fromCache && (
            <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-2 py-1.5 rounded-lg font-bold text-[10px] border border-orange-200">
              <WifiOff size={12} /> Offline
            </div>
          )}
          <FavoriteButton type="stories" id={id} className="px-2.5 py-2 shadow-sm" label={false} />
          <button
            onClick={handlePrint}
            aria-label="Print this story"
            title="Print or save as PDF — open in new tab"
            className="p-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 bg-white text-[#3D3548] hover:text-[#E96479]"
          >
            <Printer size={20} aria-hidden />
          </button>
          <button
            onClick={isReading ? handleStop : handleRead}
            aria-label={isReading ? "Stop reading aloud" : "Read story aloud"}
            aria-pressed={isReading}
            className={`p-2.5 rounded-2xl shadow-md transition-all active:scale-90 ${
              isReading ? "bg-red-500 text-white animate-pulse" : "bg-[#FFD93D] text-[#4D455D]"
            }`}
          >
            {isReading ? <RefreshCcw size={20} aria-hidden /> : <Volume2 size={20} aria-hidden />}
          </button>
        </div>
      </header>

      {/* Book. Outer page never scrolls. Cover is a slim strip on small
          screens (so content gets most of the height), full vertical
          column on desktop. The CONTENT PANEL is the only thing that
          scrolls — internally — at every breakpoint. The book-container
          uses glassmorphism so the themed animated background (jungle,
          space, candy, etc.) shows softly through the page. */}
      <main className="flex-1 min-h-0 relative z-10">
        <div
          className="book-container rounded-[28px] h-full flex flex-col lg:flex-row overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.55) 100%)",
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
            borderLeft: "10px solid rgba(233, 100, 121, 0.85)",
            borderRight: "10px solid rgba(233, 100, 121, 0.85)",
            boxShadow:
              "0 24px 48px -12px rgba(45, 67, 86, 0.22), 0 8px 24px -6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
            // The divide-x utility doesn't take rgba via class — apply
            // an inline custom property the inner panels can read.
            ["--book-divide" as string]: "rgba(255, 255, 255, 0.55)",
          }}
        >

          {/* Cover — slim horizontal row on small/tablet, full vertical
              panel on desktop. Translucent so the themed bg bleeds through.
              Always justify-center so the cover content is anchored to the
              middle of whatever vertical space the panel occupies (a slim
              strip on phones, the full left column on tablets+). */}
          <div
            className="lg:w-2/5 p-3 lg:p-6 flex flex-row lg:flex-col items-center justify-center gap-3 lg:gap-0 text-left lg:text-center flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 230, 230, 0.35) 0%, rgba(255, 217, 61, 0.18) 100%)",
              borderRight: "1px solid rgba(255, 255, 255, 0.55)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.55)",
            }}
          >
            <StoryCover
              theme={story.theme}
              imageUrl={story.imgUrl}
              title={story.title}
              className="w-14 h-14 lg:w-44 lg:h-44 lg:mb-3 rounded-2xl shadow-lg border-2 lg:border-4 border-white flex-shrink-0"
            />
            {/* On small/tablet (flex-row): flex-1 lets the title block consume
                remaining horizontal width so long titles can truncate.
                On lg+ (flex-col): flex-none so this block takes only its content
                height — otherwise it would grow vertically and pin the cover
                image to the top, defeating the parent's justify-center. */}
            <div className="flex-1 lg:flex-none min-w-0">
              <h2
                className={`text-sm lg:text-2xl font-black text-[#4D455D] leading-tight line-clamp-2 ${isUrdu ? "font-urdu" : ""}`}
                dir={isUrdu ? "rtl" : "ltr"}
              >
                {story.title}
              </h2>
              <div className="bg-[#E96479] text-white px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full font-black uppercase text-[9px] lg:text-[10px] tracking-widest mt-1 lg:mt-2 inline-block">
                {story.theme} Adventure
              </div>
            </div>
          </div>

          {/* Content panel — INTERNAL scroll at every screen size. Bottom
              padding ensures the moral box never sits under the floating
              chrome at the page bottom. */}
          <div
            className={`flex-1 min-h-0 overflow-y-auto p-5 lg:p-8 ${isUrdu ? "font-urdu" : ""}`}
            style={{ paddingBottom: "120px" }}
            dir={isUrdu ? "rtl" : "ltr"}
          >
            <p
              style={readingStyle(reading)}
              className={`font-medium max-w-[60ch] ${
                isUrdu
                  ? "font-urdu leading-loose"
                  : "first-letter:text-5xl first-letter:font-black first-letter:text-[#D9536C] first-letter:float-left first-letter:mr-2"
              }`}
            >
              {story.content}
            </p>

            <div className="mt-6 bg-green-50 p-4 rounded-2xl border-2 border-dashed border-green-200">
              <h3 className="text-sm font-black text-green-700 mb-1 flex items-center gap-1.5">
                <Sparkles size={16} /> {isUrdu ? "سبق" : "The Moral"}
              </h3>
              <p className="text-sm font-bold text-green-600">
                {story.moral}
              </p>
            </div>
          </div>
        </div>

      </main>

      <ReadingControls onListenOnly={handleListenOnly} />
      <ListenOnlyOverlay active={listenOnly} onStop={handleStop} />
    </div>
  );
}
