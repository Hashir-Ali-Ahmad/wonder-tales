"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, Wand2, Rocket, TreePine, Fish, Candy, Smile, Shield, Heart, Mic, MicOff } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

export default function CreateStoryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    theme: "Magic Forest",
    character: "Brave Lion",
    moral: "Kindness",
    level: "beginner",
    language: "english",
  });

  const themes = [
    { name: "Space", icon: <Rocket size={40} />, color: "bg-purple-100 text-purple-600 border-purple-200" },
    { name: "Jungle", icon: <TreePine size={40} />, color: "bg-green-100 text-green-600 border-green-200" },
    { name: "Undersea", icon: <Fish size={40} />, color: "bg-blue-100 text-blue-600 border-blue-200" },
    { name: "Candy Land", icon: <Candy size={40} />, color: "bg-pink-100 text-pink-600 border-pink-200" },
  ];

  const characters = ["Brave Lion", "Clever Robot", "Magic Fairy", "Friendly Dragon"];
  const morals = [
    { name: "Kindness", icon: <Heart size={20} /> },
    { name: "Bravery", icon: <Shield size={20} /> },
    { name: "Sharing", icon: <Smile size={20} /> },
  ];

  const levels = [
    { name: "beginner", label: "Easy", emoji: "🌱", desc: "Simple words & short sentences" },
    { name: "intermediate", label: "Medium", emoji: "🌟", desc: "Longer story with more detail" },
    { name: "advanced", label: "Challenge", emoji: "🚀", desc: "Rich vocabulary & complex plot" },
  ];

  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setVoiceHint("Voice input is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setVoiceHint("Listening... say your story idea!");

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setVoiceHint(`You said: "${transcript}"`);
      setListening(false);

      // Try to match spoken words to available options.
      const themeMatch = themes.find((t) => transcript.includes(t.name.toLowerCase()));
      const charMatch = characters.find((c) => transcript.toLowerCase().includes(c.toLowerCase()));
      const moralMatch = morals.find((m) => transcript.includes(m.name.toLowerCase()));

      setFormData((prev) => ({
        ...prev,
        ...(themeMatch ? { theme: themeMatch.name } : {}),
        ...(charMatch ? { character: charMatch } : {}),
        ...(moralMatch ? { moral: moralMatch.name } : {}),
      }));
    };

    recognition.onerror = () => {
      setVoiceHint("Couldn't hear you. Try again!");
      setListening(false);
    };

    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleGenerate = async () => {
    if (!session?.user) return;
    setLoading(true);

    try {
      const res = await fetch("/api/child/stories/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          childId: session.user.id,
        }),
      });

      const data = await res.json();
      if (data._id) {
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "created a new story!",
          `"${data.title}" — ${formData.theme} adventure`
        );
        router.push(`/child/stories/${data._id}`);
      }
    } catch (err) {
      console.error("Story generation failed", err);
      setGenerationError(
        "Wonder couldn't weave the magic this time. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    /* On phones/tablets we let the whole page scroll naturally — trying
       to fit everything into a fixed viewport was crushing sections so
       hero labels and difficulty text got clipped. The fit-everything
       layout only kicks in on lg+ where there's actually room. */
    <div className="min-h-full lg:h-full lg:overflow-hidden bg-[#FFFDD0] p-3 md:p-5 flex flex-col gap-3">
      {/* Compact header */}
      <header className="flex-shrink-0 flex items-center gap-2 sm:gap-3">
        <Link
          href="/child/stories"
          className="bg-white p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#E96479] flex-shrink-0"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg sm:text-xl md:text-2xl font-black text-[#4D455D] leading-tight truncate">Start an Adventure</h1>
          <p className="text-[#707070] font-bold text-[11px] sm:text-xs md:text-sm truncate">What magic shall we create today?</p>
        </div>
        <button
          onClick={handleVoiceInput}
          disabled={listening}
          className={`p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-90 flex-shrink-0 ${
            listening ? "bg-red-500 text-white animate-pulse" : "bg-white text-[#4D455D] hover:text-[#E96479]"
          }`}
          title="Speak your story idea"
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      </header>

      {voiceHint && (
        <div className="flex-shrink-0 bg-blue-50 border-2 border-blue-200 px-3 py-2 rounded-xl text-center font-bold text-blue-700 text-xs">
          {voiceHint}
        </div>
      )}

      {generationError && (
        <div className="flex-shrink-0 bg-red-50 border-2 border-red-200 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-start gap-2 sm:gap-3">
          <span className="text-xl sm:text-2xl flex-shrink-0">😟</span>
          <div className="flex-1 min-w-0">
            <p className="font-black text-red-700 text-sm">Oops!</p>
            <p className="font-bold text-red-600 text-xs">{generationError}</p>
          </div>
          <button
            onClick={() => setGenerationError(null)}
            className="flex-shrink-0 text-red-500 font-black text-xs px-2 py-1 hover:bg-red-100 rounded-lg"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* All choices — natural flow on phones (sections size to content),
          2-col fixed grid on lg+ desktop. */}
      <div className="lg:flex-1 lg:min-h-0 lg:overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-3 pb-2">
        {/* Theme picker */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#FFD93D] shrink-0" /> Pick a World
          </h2>
          <div className="grid grid-cols-4 gap-2 lg:flex-1 lg:min-h-0">
            {themes.map((t) => (
              <button
                key={t.name}
                onClick={() => setFormData({ ...formData, theme: t.name })}
                className={`rounded-xl sm:rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 p-1.5 active:scale-95 min-w-0 ${
                  formData.theme === t.name
                    ? "border-[#E96479] bg-[#FFFDD0] shadow-md"
                    : "border-transparent bg-[#FAFAFA] hover:bg-white hover:border-[#E5E5E5]"
                }`}
              >
                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${t.color}`}>
                  <span className="[&_svg]:w-4 [&_svg]:h-4 sm:[&_svg]:w-5 sm:[&_svg]:h-5">{t.icon}</span>
                </div>
                <span className="font-black text-[#4D455D] text-[9px] sm:text-[10px] leading-tight text-center w-full break-words">{t.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Character picker */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Wand2 size={14} className="text-[#E96479] shrink-0" /> Choose Your Hero
          </h2>
          <div className="grid grid-cols-2 gap-2 lg:flex-1 lg:min-h-0">
            {characters.map((c) => (
              <button
                key={c}
                onClick={() => setFormData({ ...formData, character: c })}
                className={`rounded-xl font-black transition-all border-2 text-[11px] sm:text-xs px-2 py-2 active:scale-95 min-w-0 truncate ${
                  formData.character === c
                    ? "bg-[#E96479] text-white border-[#E96479] shadow-md"
                    : "bg-[#FAFAFA] text-[#4D455D] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* Lesson to Learn */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Smile size={14} className="text-green-500 shrink-0" /> Lesson to Learn
          </h2>
          <div className="grid grid-cols-3 gap-2 lg:flex-1 lg:min-h-0">
            {morals.map((m) => (
              <button
                key={m.name}
                onClick={() => setFormData({ ...formData, moral: m.name })}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl font-black border-2 transition-all active:scale-95 text-[11px] sm:text-xs px-1 py-2 min-w-0 ${
                  formData.moral === m.name
                    ? "bg-green-100 text-green-600 border-green-500 shadow-md"
                    : "bg-[#FAFAFA] text-[#707070] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                }`}
              >
                <span className="[&_svg]:w-3 [&_svg]:h-3 sm:[&_svg]:w-3.5 sm:[&_svg]:h-3.5 shrink-0">{m.icon}</span>
                <span className="truncate">{m.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Difficulty */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Rocket size={14} className="text-[#4D96FF] shrink-0" /> Difficulty
          </h2>
          <div className="grid grid-cols-3 gap-2 lg:flex-1 lg:min-h-0">
            {levels.map((l) => (
              <button
                key={l.name}
                onClick={() => setFormData({ ...formData, level: l.name })}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl font-black border-2 transition-all active:scale-95 px-1 py-2 min-w-0 ${
                  formData.level === l.name
                    ? "bg-blue-50 text-[#4D96FF] border-[#4D96FF] shadow-md"
                    : "bg-[#FAFAFA] text-[#707070] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                }`}
              >
                <span className="text-base sm:text-lg">{l.emoji}</span>
                <span className="text-[10px] sm:text-[11px] truncate w-full text-center">{l.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Language picker — full width on desktop, single row on phone */}
        <section className="md:col-span-2 lg:col-span-2 bg-white rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5 flex-shrink-0">
            <Heart size={14} className="text-[#E96479] shrink-0" /> Language
          </h2>
          <div className="flex gap-2 flex-1 min-w-0">
            {[
              { value: "english", label: "English", emoji: "🇬🇧" },
              { value: "urdu", label: "اردو", emoji: "🇵🇰" },
            ].map((lang) => (
              <button
                key={lang.value}
                onClick={() => setFormData({ ...formData, language: lang.value })}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl font-black border-2 transition-all active:scale-95 text-xs sm:text-sm flex-1 min-w-0 ${
                  formData.language === lang.value
                    ? "bg-[#E96479] text-white border-[#E96479] shadow-md"
                    : "bg-[#FAFAFA] text-[#707070] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                }`}
              >
                <span className="text-base sm:text-lg">{lang.emoji}</span>
                <span className="truncate">{lang.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Generate button — fixed at bottom */}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className={`flex-shrink-0 w-full py-3 sm:py-4 rounded-2xl font-black text-base sm:text-lg md:text-xl transition-all shadow-xl flex items-center justify-center gap-2 sm:gap-3 active:scale-95 ${
          loading
            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
            : "bg-[#FFD93D] text-[#4D455D] hover:bg-[#FFC107]"
        }`}
      >
        {loading ? (
          <>Mixing Magic Dust... <Sparkles className="animate-spin" size={20} /></>
        ) : (
          <>TELL ME A STORY! <Wand2 size={20} /></>
        )}
      </button>

      {loading && <GenerationProgress theme={formData.theme} character={formData.character} />}
    </div>
  );
}

function GenerationProgress({ theme, character }: { theme: string; character: string }) {
  const stages = [
    { label: `Imagining the ${theme} world…`, emoji: "🌌" },
    { label: `Casting ${character} as your hero…`, emoji: "✨" },
    { label: "Weaving the tale…", emoji: "📖" },
    { label: "Adding the moral lesson…", emoji: "💖" },
    { label: "Almost ready!", emoji: "🎉" },
  ];
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (stage >= stages.length - 1) return;
    const id = setTimeout(() => setStage((s) => s + 1), 1500);
    return () => clearTimeout(id);
  }, [stage, stages.length]);

  return (
    <div className="fixed inset-0 bg-[#FFFDD0]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-6">
      <div className="w-48 h-48 sm:w-64 sm:h-64 relative mb-6">
        <div className="absolute inset-0 border-8 border-[#FFD93D] border-t-transparent rounded-full animate-spin" />
        <div className="absolute inset-4 border-8 border-[#E96479] border-b-transparent rounded-full animate-spin [animation-duration:1.5s] [animation-direction:reverse]" />
        <div className="absolute inset-0 flex items-center justify-center text-7xl sm:text-8xl animate-bounce">
          {stages[stage].emoji}
        </div>
      </div>
      <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] mb-2">Creating Magic...</h2>
      <p className="text-base sm:text-lg font-bold text-[#3D3548] min-h-[2em]">
        {stages[stage].label}
      </p>
      <div className="mt-6 flex gap-2">
        {stages.map((_, i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full transition-colors"
            style={{ background: i <= stage ? "#D9536C" : "#E5E5E5" }}
          />
        ))}
      </div>
    </div>
  );
}
