"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, Wand2, Rocket, TreePine, Fish, Candy, Smile, Shield, Heart, Mic, MicOff } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

export default function CreateStoryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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
      alert("Magic failed! Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 lg:p-12">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center gap-6 mb-12">
          <Link
            href="/child/stories"
            className="bg-white p-4 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-90 text-[#E96479]"
          >
            <ArrowLeft size={24} />
          </Link>
          <div className="flex-1">
            <h1 className="text-4xl font-black text-[#4D455D]">Start an Adventure</h1>
            <p className="text-[#707070] font-bold">What magic shall we create today?</p>
          </div>
          <button
            onClick={handleVoiceInput}
            disabled={listening}
            className={`p-4 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-90 ${
              listening
                ? "bg-red-500 text-white animate-pulse"
                : "bg-white text-[#4D455D] hover:text-[#E96479]"
            }`}
            title="Speak your story idea"
          >
            {listening ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
        </header>

        {voiceHint && (
          <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-2xl mb-8 text-center font-bold text-blue-700">
            {voiceHint}
          </div>
        )}

        <div className="space-y-12">
          {/* Theme Section */}
          <section>
            <h2 className="text-2xl font-black text-[#4D455D] mb-6 flex items-center gap-2">
              <Sparkles className="text-[#FFD93D]" /> Pick a World
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {themes.map((t) => (
                <button
                  key={t.name}
                  onClick={() => setFormData({ ...formData, theme: t.name })}
                  className={`p-8 rounded-[40px] border-4 transition-all flex flex-col items-center gap-4 group active:scale-95 ${
                    formData.theme === t.name 
                    ? "border-[#E96479] bg-white shadow-xl scale-105" 
                    : "border-transparent bg-white/50 hover:bg-white hover:shadow-md"
                  }`}
                >
                  <div className={`w-20 h-20 rounded-3xl flex items-center justify-center transition-transform group-hover:rotate-12 ${t.color}`}>
                    {t.icon}
                  </div>
                  <span className="font-black text-[#4D455D]">{t.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Character Section */}
          <section>
            <h2 className="text-2xl font-black text-[#4D455D] mb-6 flex items-center gap-2">
              <Wand2 className="text-[#E96479]" /> Choose Your Hero
            </h2>
            <div className="flex flex-wrap gap-4">
              {characters.map((c) => (
                <button
                  key={c}
                  onClick={() => setFormData({ ...formData, character: c })}
                  className={`px-8 py-5 rounded-3xl font-bold transition-all border-4 text-xl active:scale-95 ${
                    formData.character === c
                    ? "bg-[#E96479] text-white border-[#E96479] shadow-lg"
                    : "bg-white text-[#4D455D] border-transparent hover:border-[#E96479]/30"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </section>

          {/* Moral Section */}
          <section>
            <h2 className="text-2xl font-black text-[#4D455D] mb-6 flex items-center gap-2">
              <Smile className="text-green-500" /> Lesson to Learn
            </h2>
            <div className="flex flex-wrap gap-6">
              {morals.map((m) => (
                <button
                  key={m.name}
                  onClick={() => setFormData({ ...formData, moral: m.name })}
                  className={`flex items-center gap-3 px-8 py-4 rounded-full font-black border-4 transition-all active:scale-90 ${
                    formData.moral === m.name
                    ? "bg-green-100 text-green-600 border-green-500 shadow-md"
                    : "bg-white text-[#707070] border-transparent"
                  }`}
                >
                  {m.icon} {m.name}
                </button>
              ))}
            </div>
          </section>

          {/* Level Section */}
          <section>
            <h2 className="text-2xl font-black text-[#4D455D] mb-6 flex items-center gap-2">
              <Rocket className="text-[#4D96FF]" /> Story Difficulty
            </h2>
            <div className="flex flex-wrap gap-6">
              {levels.map((l) => (
                <button
                  key={l.name}
                  onClick={() => setFormData({ ...formData, level: l.name })}
                  className={`flex flex-col items-center gap-2 px-8 py-6 rounded-3xl font-black border-4 transition-all active:scale-90 min-w-[140px] ${
                    formData.level === l.name
                    ? "bg-blue-50 text-[#4D96FF] border-[#4D96FF] shadow-md"
                    : "bg-white text-[#707070] border-transparent hover:border-blue-200"
                  }`}
                >
                  <span className="text-3xl">{l.emoji}</span>
                  <span className="text-lg">{l.label}</span>
                  <span className="text-xs font-medium text-[#A0A0A0]">{l.desc}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Language Section */}
          <section>
            <h2 className="text-2xl font-black text-[#4D455D] mb-6 flex items-center gap-2">
              <Heart className="text-[#E96479]" /> Story Language
            </h2>
            <div className="flex gap-6">
              {[
                { value: "english", label: "English", emoji: "🇬🇧" },
                { value: "urdu", label: "اردو", emoji: "🇵🇰" },
              ].map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => setFormData({ ...formData, language: lang.value })}
                  className={`flex items-center gap-3 px-8 py-5 rounded-3xl font-black border-4 transition-all active:scale-90 text-xl ${
                    formData.language === lang.value
                      ? "bg-[#E96479] text-white border-[#E96479] shadow-lg"
                      : "bg-white text-[#707070] border-transparent hover:border-[#E96479]/30"
                  }`}
                >
                  <span className="text-3xl">{lang.emoji}</span>
                  {lang.label}
                </button>
              ))}
            </div>
          </section>

          {/* Generate Button */}
          <div className="pt-8">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`w-full py-8 rounded-[50px] font-black text-3xl transition-all shadow-2xl flex items-center justify-center gap-4 active:scale-95 ${
                loading 
                ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                : "bg-[#FFD93D] text-[#4D455D] hover:bg-[#FFC107] hover:-translate-y-2"
              }`}
            >
              {loading ? (
                <>Mixing Magic Dust... <Sparkles className="animate-spin" /></>
              ) : (
                <>TELL ME A STORY! <Wand2 /></>
              )}
            </button>
            <p className="text-center mt-6 text-[#A0A0A0] font-bold">
              Groq AI is weaving your unique adventure...
            </p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-[#FDF9F0]/80 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-6">
          <div className="w-64 h-64 relative mb-8">
             <div className="absolute inset-0 border-8 border-[#FFD93D] border-t-transparent rounded-full animate-spin"></div>
             <div className="absolute inset-4 border-8 border-[#E96479] border-b-transparent rounded-full animate-spin-reverse [animation-duration:1.5s]"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <Wand2 size={80} className="text-[#4D455D] animate-bounce" />
             </div>
          </div>
          <h2 className="text-4xl font-black text-[#4D455D] mb-4">Creating Magic...</h2>
          <p className="text-xl font-bold text-[#707070]">Writing your {formData.theme} aventura starring {formData.character}!</p>
        </div>
      )}
    </div>
  );
}
