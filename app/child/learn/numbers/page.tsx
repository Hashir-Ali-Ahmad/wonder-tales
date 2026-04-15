"use client";

import { useEffect, useRef, useState } from "react";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { ArrowLeft, Volume2, Hash, Check } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

const NUMBERS = [
  { val: 1, word: "One", color: "#FF6B6B", items: "🍎" },
  { val: 2, word: "Two", color: "#4D96FF", items: "⚽⚽" },
  { val: 3, word: "Three", color: "#6BCB77", items: "🐱🐱🐱" },
  { val: 4, word: "Four", color: "#FFD93D", items: "🚗🚗🚗🚗" },
  { val: 5, word: "Five", color: "#6C5CE7", items: "🤚🤚🤚🤚🤚" },
  { val: 6, word: "Six", color: "#FD72AF", items: "🍦🍦🍦🍦🍦🍦" },
  { val: 7, word: "Seven", color: "#A8E6CF", items: "🌈🌈🌈🌈🌈🌈🌈" },
  { val: 8, word: "Eight", color: "#FF8C94", items: "🦋🦋🦋🦋🦋🦋🦋🦋" },
  { val: 9, word: "Nine", color: "#95E1D3", items: "⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️" },
  { val: 10, word: "Ten", color: "#FCE38A", items: "🍎🍎🍎🍎🍎🍎🍎🍎🍎🍎" },
];

export default function NumbersPage() {
  const { data: session } = useSession();
  const [selected, setSelected] = useState<any>(null);
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gridRef.current) {
      gsap.fromTo(
        gridRef.current.children,
        { y: 50, opacity: 0, scale: 0.8 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: "elastic.out(1, 0.75)" }
      );
    }
  }, []);

  const handleNumberClick = async (item: any) => {
    setSelected(item);
    setVisited((prev) => new Set(prev).add(item.val));
    speak(item.word);

    gsap.fromTo(
      ".number-modal",
      { scale: 0, rotate: -180 },
      { scale: 1, rotate: 0, duration: 0.8, ease: "back.out(1.7)" }
    );

    try {
      await fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 5, type: "numbers", itemId: String(item.val) }),
      });
      if (session?.user) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "is learning numbers",
          `Practiced number ${item.val} — ${item.word}`
        );
      }
    } catch (err) {
      console.error("Failed to update progress", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-12">
        <Link
          href="/child/learn"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <div className="text-center">
          <h1 className="text-3xl font-black text-[#4D455D] flex items-center gap-3">
            <Hash className="text-green-500" />
            Magic Numbers
          </h1>
          <p className="text-sm font-bold text-[#707070] mt-1">
            {visited.size}/{NUMBERS.length} numbers explored
            {visited.size === NUMBERS.length && " — All done! "}
          </p>
        </div>
        <div className="w-20"></div>
      </header>

      <div
        ref={gridRef}
        className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8"
      >
        {NUMBERS.map((n) => (
          <button
            key={n.val}
            onClick={() => handleNumberClick(n)}
            className={`aspect-square bg-white rounded-[50px] border-[6px] shadow-xl flex flex-col items-center justify-center transition-all hover:-rotate-6 active:scale-90 group relative ${
              visited.has(n.val) ? "border-green-300" : "border-white hover:border-green-400"
            }`}
          >
            {visited.has(n.val) && (
              <div className="absolute top-3 right-3 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center">
                <Check size={16} className="text-white" />
              </div>
            )}
            <span className="text-8xl font-black mb-2" style={{ color: n.color }}>{n.val}</span>
            <span className="text-xl font-bold text-[#707070]">{n.word}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="number-modal bg-white rounded-[60px] p-12 max-w-xl w-full text-center border-8 border-green-400 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[180px] font-black leading-none mb-4" style={{ color: selected.color }}>
              {selected.val}
            </div>

            <div className="text-4xl font-black text-[#4D455D] mb-8 uppercase tracking-widest">
              {selected.word}
            </div>

            <div className="bg-green-50 p-8 rounded-[40px] mb-8 text-6xl break-all">
              {selected.items}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                speak(selected.word);
              }}
              className="bg-green-500 text-white p-6 rounded-3xl shadow-xl hover:bg-green-600 transition-all active:scale-90"
            >
              <Volume2 size={40} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
