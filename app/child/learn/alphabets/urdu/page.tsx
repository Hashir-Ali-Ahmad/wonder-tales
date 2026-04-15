"use client";

import { useEffect, useRef, useState } from "react";
import { URDU_ALPHABETS } from "@/lib/constants/alphabets";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { ArrowLeft, Volume2, Sparkles, Check } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

export default function UrduAlphabetPage() {
  const { data: session } = useSession();
  const [selectedLetter, setSelectedLetter] = useState<any>(null);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }

    if (gridRef.current) {
      gsap.fromTo(
        gridRef.current.children,
        { scale: 0, opacity: 0, scaleY: 0 },
        { scale: 1, opacity: 1, scaleY: 1, duration: 0.6, stagger: 0.1, ease: "back.out(2)" }
      );
    }
  }, []);

  const handleLetterClick = async (item: any) => {
    setSelectedLetter(item);
    setVisited((prev) => new Set(prev).add(item.letter));
    speak(`${item.letter} سے ${item.word}`, null, "ur-PK");

    gsap.fromTo(
      ".selection-modal",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }
    );

    try {
      await fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 5, type: "urdu_alphabet", itemId: item.letter }),
      });
      if (session?.user) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "is learning Urdu alphabets",
          `Practiced letter ${item.letter} — ${item.word}`
        );
      }
    } catch (err) {
      console.error("Failed to update progress", err);
    }
  };

  const progress = Math.round((visited.size / URDU_ALPHABETS.length) * 100);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FDF9F0] p-6" dir="rtl">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-8">
        <Link
          href="/child/learn"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} className="rotate-180" /> واپس
        </Link>

        <div className="text-center">
          <h1 className="text-4xl font-black text-[#4D455D] flex items-center gap-3 font-urdu">
            اردو حروف تہجی
            <Sparkles className="text-[#FFD93D]" />
          </h1>
          <p className="text-sm font-bold text-[#707070] mt-1">
            {visited.size}/{URDU_ALPHABETS.length} حروف سیکھے
            {progress === 100 && " — مکمل! "}
          </p>
        </div>

        <div className="w-20"></div>
      </header>

      <div
        ref={gridRef}
        className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8"
      >
        {URDU_ALPHABETS.map((item) => (
          <button
            key={item.letter}
            onClick={() => handleLetterClick(item)}
            className={`aspect-square bg-white rounded-[40px] border-4 shadow-lg flex flex-col items-center justify-center gap-2 transition-all hover:scale-105 group active:scale-95 relative ${
              visited.has(item.letter) ? "border-green-300" : "border-transparent hover:border-[#E96479]"
            }`}
          >
            {visited.has(item.letter) && (
              <div className="absolute top-2 left-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Check size={14} className="text-white" />
              </div>
            )}
            <span className="text-7xl font-black font-urdu" style={{ color: item.color }}>
              {item.letter}
            </span>
            <span className="text-xl font-bold text-[#707070] opacity-0 group-hover:opacity-100 transition-opacity font-urdu">
              {item.word}
            </span>
          </button>
        ))}
      </div>

      {selectedLetter && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          onClick={() => setSelectedLetter(null)}
        >
          <div
            className="selection-modal bg-white rounded-[60px] p-12 max-w-lg w-full text-center border-8 border-[#E96479] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className="text-[200px] leading-none font-black block mb-6 font-urdu"
              style={{ color: selectedLetter.color }}
            >
              {selectedLetter.letter}
            </span>

            <p className="text-5xl font-black text-[#4D455D] mb-8 font-urdu">
              {selectedLetter.word}
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speak(`${selectedLetter.letter} سے ${selectedLetter.word}`, null, "ur-PK");
                }}
                className="bg-[#E96479] text-white p-6 rounded-[30px] shadow-xl hover:bg-[#D85368] transition-all active:scale-90"
              >
                <Volume2 size={48} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
