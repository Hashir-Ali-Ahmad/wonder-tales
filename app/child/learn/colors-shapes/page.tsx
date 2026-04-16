"use client";

import { useState } from "react";
import { speak } from "@/lib/speech-utils";
import { COLORS, SHAPES } from "@/lib/constants/colors-shapes";
import Link from "next/link";
import { ArrowLeft, Palette, Check } from "lucide-react";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

export default function ColorsShapesPage() {
  const { data: session } = useSession();
  const [visitedColors, setVisitedColors] = useState<Set<string>>(new Set());
  const [visitedShapes, setVisitedShapes] = useState<Set<string>>(new Set());

  const handleColorClick = async (name: string) => {
    setVisitedColors((prev) => new Set(prev).add(name));
    speak(`This is ${name}`);

    try {
      await fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 5, type: "colors", itemId: name }),
      });
      if (session?.user) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "is learning colors",
          `Practiced color: ${name}`
        );
      }
    } catch {}
  };

  const handleShapeClick = async (name: string) => {
    setVisitedShapes((prev) => new Set(prev).add(name));
    speak(`This is a ${name}`);

    try {
      await fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 5, type: "shapes", itemId: name }),
      });
      if (session?.user) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "is learning shapes",
          `Practiced shape: ${name}`
        );
      }
    } catch {}
  };

  const totalItems = COLORS.length + SHAPES.length;
  const visited = visitedColors.size + visitedShapes.size;

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-8">
        <Link
          href="/child/learn"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <div className="text-center">
          <h1 className="text-3xl font-black text-[#4D455D] flex items-center gap-3">
            <Palette className="text-purple-500" />
            Colors & Shapes
          </h1>
          <p className="text-sm font-bold text-[#707070] mt-1">
            {visited}/{totalItems} explored
          </p>
        </div>
        <div className="w-20"></div>
      </header>

      {/* Colors Section */}
      <div className="max-w-6xl mx-auto mb-12">
        <h2 className="text-2xl font-black text-[#4D455D] mb-6">
          Colors ({visitedColors.size}/{COLORS.length})
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {COLORS.map((c) => (
            <button
              key={c.name}
              onClick={() => handleColorClick(c.name)}
              className={`aspect-square rounded-3xl border-4 shadow-lg flex flex-col items-center justify-center gap-2 transition-all hover:-translate-y-2 active:scale-90 relative ${
                visitedColors.has(c.name) ? "border-green-300" : "border-transparent"
              }`}
              style={{ backgroundColor: c.hex }}
            >
              {visitedColors.has(c.name) && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Check size={14} className="text-white" />
                </div>
              )}
              <span
                className="text-lg font-black drop-shadow-md"
                style={{ color: ["Black", "Brown", "Blue", "Purple"].includes(c.name) ? "white" : "#4D455D" }}
              >
                {c.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Shapes Section */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-black text-[#4D455D] mb-6">
          Shapes ({visitedShapes.size}/{SHAPES.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {SHAPES.map((s) => (
            <button
              key={s.name}
              onClick={() => handleShapeClick(s.name)}
              className={`bg-white aspect-square rounded-3xl border-4 shadow-lg flex flex-col items-center justify-center gap-3 transition-all hover:-translate-y-2 active:scale-90 relative ${
                visitedShapes.has(s.name) ? "border-green-300" : "border-transparent hover:border-[#FFD93D]"
              }`}
            >
              {visitedShapes.has(s.name) && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Check size={14} className="text-white" />
                </div>
              )}
              <span className="text-6xl">{s.emoji}</span>
              <span className="text-xl font-black text-[#4D455D]">{s.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
