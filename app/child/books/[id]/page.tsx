"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Volume2, CheckCircle2 } from "lucide-react";
import { speak } from "@/lib/speech-utils";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import MascotLoader from "@/components/MascotLoader";
import BlinkReminder from "@/components/screen-safety/BlinkReminder";
import ReadingControls from "@/components/reading/ReadingControls";
import ListenOnlyOverlay from "@/components/reading/ListenOnlyOverlay";
import { useReadingSettings, readingStyle } from "@/components/reading/useReadingSettings";
import { playPageTurn, playFanfare } from "@/lib/sounds";
import FavoriteButton from "@/components/FavoriteButton";
import { cleanArabic } from "@/lib/clean-arabic";

interface BookPage {
  pageNumber: number;
  text: string;
  imgUrl?: string;
}

interface BookData {
  _id: string;
  title: string;
  author: string;
  language: string;
  topic: string;
  pages: BookPage[];
}

export default function BookReader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [book, setBook] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [listenOnly, setListenOnly] = useState(false);
  const { settings: reading } = useReadingSettings();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/child/books/${id}`);
        if (res.ok) setBook(await res.json());
      } catch {
        // handled by null check
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // `finish: true` is the only path that may mark the book complete
  // server-side. Plain page advances cap the stored page at the second-
  // last so reaching the last page never trips the completion screen —
  // children were losing the last page because Next on the second-last
  // both showed the last page AND immediately fired the "Finish" UX.
  const saveProgress = async (page: number, finish = false) => {
    if (!book) return;
    const total = book.pages.length;
    const currentPage = finish ? total : Math.min(page + 1, total - 1);
    await fetch(`/api/child/books/${id}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPage }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!finish) return;
        playFanfare();
        setCompleted(true);
        if (data.firstCompletion && session?.user) {
          emitChildActivity(
            session.user.parentId || "",
            session.user.name || "Your child",
            "finished reading a book!",
            `"${book?.title}"`
          );
        }
      })
      .catch(() => {});
  };

  const goNext = () => {
    if (!book) return;
    playPageTurn();
    if (currentPage >= book.pages.length - 1) {
      // Already on the last page — user pressed "Finish".
      saveProgress(currentPage, true);
      return;
    }
    const next = currentPage + 1;
    setCurrentPage(next);
    saveProgress(next);
  };

  const goPrev = () => {
    playPageTurn();
    setCurrentPage((p) => Math.max(p - 1, 0));
  };

  const readAloud = () => {
    if (!book) return;
    const page = book.pages[currentPage];
    const lang = book.language === "urdu" ? "ur-PK" : "en-US";
    speak(cleanArabic(page.text), null, lang);
  };

  const handleListenOnly = () => {
    if (!book) return;
    setListenOnly(true);
    const lang = book.language === "urdu" ? "ur-PK" : "en-US";
    const fullText = book.pages.map((p) => cleanArabic(p.text)).join("\n\n");
    speak(fullText, null, lang);
  };

  const stopListening = () => {
    window.speechSynthesis.cancel();
    setListenOnly(false);
  };

  if (loading) {
    return <MascotLoader size="md" message="Opening book" />;
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-3xl font-black text-[#4D455D] mb-4">Book not found</h2>
        <Link href="/child/books" className="bg-[#E96479] text-white px-8 py-4 rounded-2xl font-bold">
          Back to Library
        </Link>
      </div>
    );
  }

  const page = book.pages[currentPage];
  const totalPages = book.pages.length;
  const isLast = currentPage === totalPages - 1;
  const isUrdu = book.language === "urdu";
  const displayTitle = isUrdu ? cleanArabic(book.title) : book.title;
  const displayText = isUrdu ? cleanArabic(page.text) : page.text;

  if (completed) {
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center p-6">
        <div className="max-w-lg bg-white p-12 rounded-[50px] border-8 border-[#FFD93D] shadow-2xl text-center">
          <div className="text-8xl mb-6 animate-bounce">🎉</div>
          <h1 className="text-4xl font-black text-[#4D455D] mb-4">Book Complete!</h1>
          <p className="text-xl font-bold text-[#707070] mb-4" dir={isUrdu ? "rtl" : "ltr"}>
            You finished &quot;{displayTitle}&quot;!
          </p>
          <div className="bg-green-50 p-4 rounded-3xl mb-8 flex items-center justify-center gap-2 text-green-600 font-black text-xl">
            <CheckCircle2 size={24} /> +10 XP
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setCurrentPage(0);
                setCompleted(false);
              }}
              className="bg-[#FFD93D] text-[#4D455D] px-6 py-4 rounded-2xl font-black text-lg"
            >
              Read Again
            </button>
            <Link
              href="/child/books"
              className="bg-[#E96479] text-white px-6 py-4 rounded-2xl font-black text-lg text-center"
            >
              More Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDD0] p-6 md:p-12" style={{ paddingBottom: "120px" }}>
      <BlinkReminder />
      <header className="max-w-4xl mx-auto flex items-center justify-between mb-6">
        <Link
          href="/child/books"
          className="bg-white p-3 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#707070]"
        >
          <ArrowLeft size={24} />
        </Link>
        <div className="text-center">
          <h1
            className={`text-xl font-black text-[#4D455D] ${isUrdu ? "font-urdu" : ""}`}
            dir={isUrdu ? "rtl" : "ltr"}
          >
            {displayTitle}
          </h1>
          <p className="text-xs font-bold text-[#A0A0A0] uppercase tracking-wider">
            Page {currentPage + 1} of {totalPages}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FavoriteButton type="books" id={id} className="px-3 py-2 shadow-sm" label={false} />
          <button
            onClick={readAloud}
            className="bg-[#FFD93D] p-3 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#4D455D]"
            title="Read aloud"
          >
            <Volume2 size={24} />
          </button>
        </div>
      </header>

      {/* Progress bar */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#E96479] transition-all duration-300"
            style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Book content */}
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-xl border-x-[12px] border-[#FFD93D] min-h-[400px] p-10 md:p-16 flex flex-col justify-between">
        <div
          className={`flex-1 flex items-center ${isUrdu ? "text-right" : ""}`}
          dir={isUrdu ? "rtl" : "ltr"}
        >
          <p
            style={readingStyle(reading)}
            className={`max-w-[60ch] mx-auto font-medium ${
              isUrdu
                ? "font-urdu leading-loose"
                : "first-letter:text-6xl first-letter:font-black first-letter:text-[#D9536C] first-letter:float-left first-letter:mr-2"
            }`}
          >
            {displayText}
          </p>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-[#F5F5F5]">
          <button
            onClick={goPrev}
            disabled={currentPage === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-[#F5F5F5] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} /> Previous
          </button>
          <button
            onClick={goNext}
            className="flex items-center gap-2 bg-[#E96479] text-white px-6 py-3 rounded-2xl font-black shadow-lg hover:scale-105 transition-transform active:scale-95"
          >
            {isLast ? "Finish" : "Next"} <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <ReadingControls onListenOnly={handleListenOnly} />
      <ListenOnlyOverlay active={listenOnly} onStop={stopListening} />
    </div>
  );
}
