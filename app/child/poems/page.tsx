"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Volume2, RefreshCcw } from "lucide-react";
import { speak } from "@/lib/speech-utils";

const TOPICS = [
  { value: "animals", label: "Animals", emoji: "🐾" },
  { value: "colors", label: "Colors", emoji: "🌈" },
  { value: "days", label: "Days of the Week", emoji: "📅" },
  { value: "food", label: "Food", emoji: "🍎" },
  { value: "nature", label: "Nature", emoji: "🌿" },
  { value: "family", label: "Family", emoji: "👨‍👩‍👧" },
];

interface Poem {
  title: string;
  lines: string[];
  topic: string;
  language: string;
}

export default function PoemsPage() {
  const [topic, setTopic] = useState("animals");
  const [language, setLanguage] = useState("english");
  const [poem, setPoem] = useState<Poem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setPoem(null);
    try {
      const res = await fetch("/api/child/poems/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Generation failed");
      }
      setPoem(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const readAloud = () => {
    if (!poem) return;
    const text = poem.lines.join(". ");
    speak(text, null, language === "urdu" ? "ur-PK" : "en-US");
  };

  const isUrdu = language === "urdu";

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <header className="max-w-4xl mx-auto flex items-center justify-between mb-8">
        <Link
          href="/child/dashboard"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <h1 className="text-3xl font-black text-[#4D455D] flex items-center gap-3">
          <Sparkles className="text-[#FFD93D]" /> Poems & Rhymes
        </h1>
        <div className="w-20"></div>
      </header>

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Topic picker */}
        <section>
          <h2 className="text-lg font-black text-[#4D455D] mb-4">Pick a Topic</h2>
          <div className="flex flex-wrap gap-3">
            {TOPICS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTopic(t.value)}
                className={`px-5 py-3 rounded-2xl font-bold transition-all active:scale-95 flex items-center gap-2 ${
                  topic === t.value
                    ? "bg-[#FFD93D] text-[#4D455D] shadow-md"
                    : "bg-white text-[#707070] border-2 border-[#E5E5E5] hover:border-[#FFD93D]"
                }`}
              >
                <span className="text-xl">{t.emoji}</span> {t.label}
              </button>
            ))}
          </div>
        </section>

        {/* Language toggle */}
        <div className="flex gap-4">
          {[
            { value: "english", label: "English" },
            { value: "urdu", label: "اردو" },
          ].map((l) => (
            <button
              key={l.value}
              onClick={() => setLanguage(l.value)}
              className={`px-6 py-3 rounded-2xl font-black transition-all ${
                language === l.value
                  ? "bg-[#E96479] text-white shadow-md"
                  : "bg-white text-[#707070] border-2 border-[#E5E5E5]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Generate button */}
        <button
          onClick={generate}
          disabled={loading}
          className="w-full bg-[#FFD93D] text-[#4D455D] py-6 rounded-3xl font-black text-2xl shadow-xl hover:scale-105 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
        >
          {loading ? (
            <>Writing a Rhyme... <Sparkles className="animate-spin" size={24} /></>
          ) : poem ? (
            <><RefreshCcw size={24} /> Generate Another</>
          ) : (
            <><Sparkles size={24} /> Create My Poem!</>
          )}
        </button>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl font-bold text-center">
            {error}
          </div>
        )}

        {/* Poem display */}
        {poem && (
          <div
            className={`bg-white p-10 md:p-14 rounded-[40px] shadow-xl border-8 border-[#FFD93D] ${
              isUrdu ? "font-urdu text-right" : ""
            }`}
            dir={isUrdu ? "rtl" : "ltr"}
          >
            <h2 className="text-3xl font-black text-[#E96479] mb-8 text-center">
              {poem.title}
            </h2>
            <div className="space-y-3">
              {poem.lines.map((line, i) => (
                <p
                  key={i}
                  className="text-2xl font-medium text-[#4D455D] leading-relaxed"
                >
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <button
                onClick={readAloud}
                className="bg-[#E96479] text-white p-5 rounded-3xl shadow-lg hover:scale-110 transition-transform active:scale-95"
                title="Read aloud"
              >
                <Volume2 size={32} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
