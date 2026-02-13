"use client";

import { useEffect, useRef, useState } from "react";
import { ENGLISH_ALPHABETS } from "@/lib/constants/alphabets";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { ArrowLeft, Volume2, Sparkles } from "lucide-react";
import Link from "next/link";

export default function EnglishAlphabetPage() {
  const [selectedLetter, setSelectedLetter] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Entrance animation for grid items
    if (gridRef.current) {
      gsap.fromTo(
        gridRef.current.children,
        { scale: 0, opacity: 0, rotate: -45 },
        { 
          scale: 1, 
          opacity: 1, 
          rotate: 0, 
          duration: 0.6, 
          stagger: 0.05, 
          ease: "back.out(1.7)" 
        }
      );
    }
  }, []);

  const handleLetterClick = async (item: any) => {
    setSelectedLetter(item);
    // Fix: Speak only once (A for Apple)
    speak(`${item.letter} for ${item.word}`);
    
    // Animation for selected letter
    gsap.fromTo(
      ".selection-modal",
      { scale: 0.5, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" }
    );

    // Update Progress API
    try {
      await fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 5, type: "english_alphabet" }),
      });
    } catch (err) {
      console.error("Failed to update progress", err);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FDF9F0] p-6">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-8">
        <Link 
          href="/child/dashboard" 
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <h1 className="text-3xl font-black text-[#4D455D] flex items-center gap-3">
          <Sparkles className="text-[#FFD93D]" />
          English Alphabets
        </h1>
        <div className="w-20"></div> {/* Spacer */}
      </header>

      <div 
        ref={gridRef}
        className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6"
      >
        {ENGLISH_ALPHABETS.map((item) => (
          <button
            key={item.letter}
            onClick={() => handleLetterClick(item)}
            className="aspect-square bg-white rounded-3xl border-4 border-transparent hover:border-[#FFD93D] shadow-lg flex flex-col items-center justify-center gap-2 transition-all hover:-translate-y-2 group active:scale-90"
          >
            <span 
              className="text-6xl font-black" 
              style={{ color: item.color }}
            >
              {item.letter}
            </span>
            <span className="text-sm font-bold text-[#707070] opacity-0 group-hover:opacity-100 transition-opacity">
              {item.word}
            </span>
          </button>
        ))}
      </div>

      {/* Detail Modal/View */}
      {selectedLetter && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setSelectedLetter(null)}>
          <div 
            className="selection-modal bg-white rounded-[50px] p-12 max-w-lg w-full text-center border-8 border-[#FFD93D] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedLetter(null)}
              className="absolute top-6 right-6 text-[#707070] hover:text-[#E96479] transition-colors"
            >
              <span className="text-3xl font-bold">×</span>
            </button>

            <span 
              className="text-[180px] leading-none font-black block mb-4 animate-bounce"
              style={{ color: selectedLetter.color }}
            >
              {selectedLetter.letter}
            </span>
            
            <p className="text-4xl font-black text-[#4D455D] mb-8">
              {selectedLetter.letter} for {selectedLetter.word}
            </p>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                speak(`${selectedLetter.letter} for ${selectedLetter.word}`);
              }}
              className="bg-[#E96479] text-white p-6 rounded-3xl shadow-xl shadow-red-100 hover:scale-110 active:scale-95 transition-all"
            >
              <Volume2 size={40} />
            </button>
            
            <p className="mt-8 text-[#A0A0A0] font-bold uppercase tracking-widest text-sm">Tap anywhere to go back</p>
          </div>
        </div>
      )}
    </div>
  );
}
