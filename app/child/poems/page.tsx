"use client";

import { useState } from "react";
import { Sparkles, Volume2, RefreshCcw } from "lucide-react";
import { speak } from "@/lib/speech-utils";
import PremiumHero from "@/components/premium/PremiumHero";
import GlassCard from "@/components/premium/GlassCard";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";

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
    <div className="h-full overflow-y-auto bg-[#FDF9F0] p-4 sm:p-6 md:p-10 relative">
      <AnimatedSectionBg theme="poems" density="medium" />

      <div className="max-w-4xl mx-auto relative z-10">
        <PremiumHero
          backHref="/child/dashboard"
          eyebrow="Verse"
          title="Poems & Rhymes"
          subtitle="AI weaves a fresh rhyme just for you"
          gradient="linear-gradient(135deg, #F9A8D4 0%, #E879F9 50%, #C026D3 100%)"
          mascot="default"
        />

        <div className="mt-8 space-y-6">
          {/* Topic + language picker — glass card */}
          <GlassCard className="p-6 sm:p-7" tint="rgba(232, 121, 249, 0.18)" noLift>
            <h2 className="text-sm font-black text-[#3D3548] uppercase tracking-widest mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-[#E879F9]" /> Pick a topic
            </h2>
            <div className="flex flex-wrap gap-2 sm:gap-3 mb-5">
              {TOPICS.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTopic(t.value)}
                  className={`px-4 py-2.5 min-h-[44px] rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2 backdrop-blur-md ${
                    topic === t.value
                      ? "bg-[#E879F9] text-white shadow-md"
                      : "bg-white/70 text-[#707070] border-2 border-white/60 hover:border-[#E879F9]"
                  }`}
                >
                  <span className="text-xl">{t.emoji}</span>
                  <span className="text-xs sm:text-sm">{t.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              {[
                { value: "english", label: "English" },
                { value: "urdu", label: "اردو" },
              ].map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLanguage(l.value)}
                  className={`px-5 py-2.5 min-h-[44px] rounded-xl font-black transition-all backdrop-blur-md ${
                    language === l.value
                      ? "bg-[#3D3548] text-white shadow-md"
                      : "bg-white/70 text-[#707070] border-2 border-white/60"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Generate CTA */}
          <button
            onClick={generate}
            disabled={loading}
            className="w-full text-white py-5 rounded-3xl font-black text-xl sm:text-2xl active:scale-95 disabled:opacity-60 flex items-center justify-center gap-3 transition-all"
            style={{
              background:
                "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #E879F9 100%)",
              boxShadow:
                "0 16px 38px -12px rgba(232, 121, 249, 0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
              textShadow: "0 1px 2px rgba(0,0,0,0.18)",
            }}
          >
            {loading ? (
              <>
                Writing a Rhyme...
                <Sparkles className="animate-spin" size={24} />
              </>
            ) : poem ? (
              <>
                <RefreshCcw size={24} /> Generate Another
              </>
            ) : (
              <>
                <Sparkles size={24} /> Create My Poem!
              </>
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-50/90 backdrop-blur-md text-red-600 rounded-2xl font-bold text-center border border-red-200">
              {error}
            </div>
          )}

          {/* Poem display */}
          {poem && (
            <GlassCard
              className={`p-8 sm:p-12 ${isUrdu ? "font-urdu text-right" : ""}`}
              tint="rgba(255, 217, 61, 0.22)"
              noLift
              style={{ direction: isUrdu ? "rtl" : "ltr" }}
            >
              <h2 className="text-3xl sm:text-4xl font-black text-[#E96479] mb-7 text-center">
                {poem.title}
              </h2>
              <div className="space-y-3">
                {poem.lines.map((line, i) => (
                  <p
                    key={i}
                    className="text-xl sm:text-2xl font-medium text-[#3D3548] leading-relaxed"
                  >
                    {line}
                  </p>
                ))}
              </div>
              <div className="mt-8 flex justify-center">
                <button
                  onClick={readAloud}
                  className="bg-[#E96479] text-white p-4 sm:p-5 rounded-2xl shadow-lg hover:scale-110 transition-transform active:scale-95"
                  title="Read aloud"
                >
                  <Volume2 size={28} />
                </button>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
