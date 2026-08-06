"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Sparkles, Wand2, Rocket, TreePine, Fish, Candy, Smile, Shield, Heart, Mic, MicOff, MapPin, Users2, BookHeart, PenLine } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import { WonderOwl } from "@/components/Mascot";

type StoryMode = "quick" | "custom";

const CUSTOM_EXAMPLES: { setting: string; characters: string; lesson: string; extra: string }[] = [
  {
    setting: "An old grandpa's house in Lahore",
    characters: "Grandpa Iqbal and his three sons",
    lesson: "Hard work and family love",
    extra: "The youngest son is shy but very kind",
  },
  {
    setting: "A small village near the mountains in Hunza",
    characters: "A girl named Aiza and her pet sparrow",
    lesson: "Looking after nature and animals",
    extra: "Aiza saves the sparrow from a storm",
  },
  {
    setting: "A busy bazaar in Karachi on a Friday morning",
    characters: "A young boy and his uncle the spice seller",
    lesson: "Honesty and helping others",
    extra: "They find a lost wallet",
  },
];

/**
 * Suspense boundary required because the inner component calls
 * `useSearchParams()`. Next 15+ won't statically prerender any
 * client component that reads searchParams without an explicit
 * boundary — this wraps the picker in one and shows a light
 * skeleton while React hydrates the query string.
 */
export default function CreateStoryPage() {
  return (
    <Suspense fallback={<CreateStoryFallback />}>
      <CreateStoryInner />
    </Suspense>
  );
}

function CreateStoryFallback() {
  return (
    <div className="min-h-full bg-[#FFFDD0] p-3 md:p-5 flex flex-col gap-3">
      <div className="h-12 bg-white rounded-2xl animate-pulse" />
      <div className="h-32 bg-white rounded-3xl animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-40 bg-white rounded-2xl animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

function CreateStoryInner() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState<string | null>(null);
  const [mode, setMode] = useState<StoryMode>("quick");
  // Initial picker state — accepts `?theme=...&character=...&moral=...`
  // query params from the empty-shelf starter chips so a first-time
  // kid lands here with the picker pre-filled instead of staring at
  // a blank Brave-Lion-in-Space default.
  const allowedThemes = ["Space", "Jungle", "Undersea", "Candy Land"];
  const allowedChars = ["Brave Lion", "Clever Robot", "Magic Fairy", "Friendly Dragon"];
  const allowedMorals = ["Kindness", "Bravery", "Sharing"];
  const qpTheme = searchParams.get("theme");
  const qpChar = searchParams.get("character");
  const qpMoral = searchParams.get("moral");
  const [formData, setFormData] = useState({
    theme: qpTheme && allowedThemes.includes(qpTheme) ? qpTheme : "Space",
    character:
      qpChar && allowedChars.includes(qpChar) ? qpChar : "Brave Lion",
    moral: qpMoral && allowedMorals.includes(qpMoral) ? qpMoral : "Kindness",
    level: "beginner",
    language: "english",
  });
  const [customData, setCustomData] = useState({
    setting: "",
    characters: "",
    lesson: "",
    extra: "",
  });

  function loadExample(i: number) {
    const ex = CUSTOM_EXAMPLES[i % CUSTOM_EXAMPLES.length];
    setCustomData(ex);
  }

  const themes = [
    {
      name: "Space",
      icon: <Rocket size={40} />,
      gradient: "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
      ring: "#7C3AED",
    },
    {
      name: "Jungle",
      icon: <TreePine size={40} />,
      gradient: "linear-gradient(135deg, #059669 0%, #6EE7B7 100%)",
      ring: "#059669",
    },
    {
      name: "Undersea",
      icon: <Fish size={40} />,
      gradient: "linear-gradient(135deg, #2563EB 0%, #93C5FD 100%)",
      ring: "#2563EB",
    },
    {
      name: "Candy Land",
      icon: <Candy size={40} />,
      gradient: "linear-gradient(135deg, #EC4899 0%, #FBCFE8 100%)",
      ring: "#EC4899",
    },
  ];

  const characters = [
    { name: "Brave Lion", emoji: "🦁", color: "#F59E0B" },
    { name: "Clever Robot", emoji: "🤖", color: "#4D96FF" },
    { name: "Magic Fairy", emoji: "🧚", color: "#EC4899" },
    { name: "Friendly Dragon", emoji: "🐉", color: "#059669" },
  ];
  const morals = [
    { name: "Kindness", icon: <Heart size={20} />, color: "#E96479" },
    { name: "Bravery", icon: <Shield size={20} />, color: "#F59E0B" },
    { name: "Sharing", icon: <Smile size={20} />, color: "#059669" },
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
      const charMatch = characters.find((c) => transcript.includes(c.name.toLowerCase()));
      const moralMatch = morals.find((m) => transcript.includes(m.name.toLowerCase()));

      setFormData((prev) => ({
        ...prev,
        ...(themeMatch ? { theme: themeMatch.name } : {}),
        ...(charMatch ? { character: charMatch.name } : {}),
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
    setGenerationError(null);

    // Pre-flight validation for custom mode so the kid sees a friendly
    // error before we spin up the loading screen.
    if (mode === "custom") {
      if (customData.setting.trim().length < 3) {
        setGenerationError("Tell me where the story happens — at least a few words.");
        return;
      }
      if (customData.characters.trim().length < 3) {
        setGenerationError("Tell me who the story is about — at least a few words.");
        return;
      }
      if (customData.lesson.trim().length < 3) {
        setGenerationError("Tell me what they should learn — at least a few words.");
        return;
      }
    }
    setLoading(true);

    try {
      const payload =
        mode === "custom"
          ? {
              mode: "custom" as const,
              level: formData.level,
              language: formData.language,
              customSetting: customData.setting,
              customCharacters: customData.characters,
              customLesson: customData.lesson,
              customExtra: customData.extra,
              childId: session.user.id,
            }
          : {
              mode: "quick" as const,
              ...formData,
              childId: session.user.id,
            };

      const res = await fetch("/api/child/stories/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setGenerationError(
          data?.error ||
            "Wonder couldn't weave the magic this time. Please try again.",
        );
        return;
      }
      if (data._id) {
        const blurb =
          mode === "custom"
            ? `"${data.title}" — your own creation`
            : `"${data.title}" — ${formData.theme} adventure`;
        emitChildActivity(
          session.user.parentId || "",
          session.user.name || "Your child",
          "created a new story!",
          blurb,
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
    /* Page scrolls naturally on every viewport. The earlier "fit in
       one screen" trick worked when this was a 5-tap picker — but the
       Custom mode adds 4 textareas and the difficulty + language rows
       end up clipped against the bottom of the viewport otherwise. */
    <div className="min-h-full bg-[#FFFDD0] p-3 md:p-5 flex flex-col gap-3">
      {/* Back row — slim, sits above the hero */}
      <div className="shrink-0 flex items-center justify-between gap-2">
        <Link
          href="/child/stories"
          className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] px-3 py-2 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 text-[#3D3548] font-black text-xs sm:text-sm"
        >
          <ArrowLeft size={14} /> My Stories
        </Link>
        <button
          onClick={handleVoiceInput}
          disabled={listening}
          aria-label="Speak your story idea"
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl shadow-sm transition-all active:scale-95 font-black text-xs sm:text-sm ${
            listening
              ? "bg-red-500 text-white animate-pulse"
              : "bg-white border border-[#FFD93D] text-[#3D3548] hover:bg-[#FFFDD0]"
          }`}
        >
          {listening ? <MicOff size={14} /> : <Mic size={14} />}
          {listening ? "Listening…" : "Use voice"}
        </button>
      </div>

      {/* Premium hero — what the kid is about to create. Live preview
          chip updates as they pick world / hero / lesson so the hero
          itself reflects their choices in real time. */}
      <section
        className="relative overflow-hidden rounded-3xl p-4 sm:p-6 text-white shadow-xl shrink-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #E96479 0%, #FF8F56 50%, #FFD93D 110%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
          aria-hidden
        />
        <div
          className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/25 blur-3xl pointer-events-none"
          aria-hidden
        />

        <div className="relative z-10 flex items-center gap-3 sm:gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0">
            <WonderOwl size={48} mood="celebrating" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-2.5 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.22em]">
              <Sparkles size={10} /> AI Story Studio
            </p>
            <h1 className="font-black tracking-tight text-xl sm:text-2xl md:text-3xl leading-tight mt-1">
              Start an Adventure
            </h1>
            <p
              className="text-base sm:text-lg text-[#FFFDD0]/95 mt-0.5"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                lineHeight: 1.5,
              }}
              dir="rtl"
              lang="ur"
            >
              ایک نئی کہانی
            </p>
          </div>
        </div>

        {/* Live preview chip — updates as the kid picks */}
        <div className="relative z-10 mt-3 sm:mt-4 inline-flex items-start gap-2 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-3 py-2 max-w-full">
          <Wand2 size={14} className="shrink-0 mt-0.5 text-[#FFFDD0]" aria-hidden />
          <p className="text-xs sm:text-sm font-bold leading-snug">
            {mode === "custom" ? (
              <>
                Wonder will write a custom story
                {customData.setting && <> set in <span className="font-black text-[#FFFDD0]">{customData.setting}</span></>}
                {customData.characters && <> with <span className="font-black text-[#FFFDD0]">{customData.characters}</span></>}
                {customData.lesson && <> teaching <span className="font-black text-[#FFFDD0]">{customData.lesson.toLowerCase()}</span></>}
                {!customData.setting && !customData.characters && !customData.lesson && (
                  <> — fill in your own setting, hero, and lesson below.</>
                )}
              </>
            ) : (
              <>
                Wonder will write a story about a{" "}
                <span className="font-black text-[#FFFDD0]">{formData.character}</span>
                {" "}in{" "}
                <span className="font-black text-[#FFFDD0]">{formData.theme}</span>
                {" "}learning{" "}
                <span className="font-black text-[#FFFDD0]">
                  {formData.moral.toLowerCase()}
                </span>
                {" "}
                <span className="text-[#FFFDD0]/80">
                  ({formData.level} · {formData.language === "english" ? "English" : "اردو"})
                </span>
              </>
            )}
          </p>
        </div>
      </section>

      {voiceHint && (
        <div className="shrink-0 bg-blue-50 border-2 border-blue-200 px-3 py-2 rounded-xl text-center font-bold text-blue-700 text-xs">
          {voiceHint}
        </div>
      )}

      {generationError && (
        <div className="shrink-0 bg-red-50 border-2 border-red-200 px-3 sm:px-4 py-2 sm:py-3 rounded-xl flex items-start gap-2 sm:gap-3">
          <span className="text-xl sm:text-2xl shrink-0">😟</span>
          <div className="flex-1 min-w-0">
            <p className="font-black text-red-700 text-sm">Oops!</p>
            <p className="font-bold text-red-600 text-xs">{generationError}</p>
          </div>
          <button
            onClick={() => setGenerationError(null)}
            className="shrink-0 text-red-500 font-black text-xs px-2 py-1 hover:bg-red-100 rounded-lg"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Mode picker — two big tile-buttons instead of a sliding pill so
          there is no chance of an invisible-active-label bug. Active mode
          fills with its gradient and pops a soft shadow; inactive sits
          on a neutral surface with a thin border. */}
      <div className="shrink-0 grid grid-cols-2 gap-2 sm:gap-3">
        <ModeTile
          active={mode === "quick"}
          onClick={() => setMode("quick")}
          icon={<Wand2 size={18} />}
          title="Quick Pick"
          subtitle="Tap to choose"
          gradient="linear-gradient(135deg, #E96479 0%, #FFB347 100%)"
        />
        <ModeTile
          active={mode === "custom"}
          onClick={() => setMode("custom")}
          icon={<PenLine size={18} />}
          title="My Own Story"
          subtitle="Write your way"
          gradient="linear-gradient(135deg, #7C3AED 0%, #4D96FF 100%)"
        />
      </div>

      {/* All choices — sections size to content; 2-col grid on lg+. */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-2">
        {mode === "custom" && (
          <CustomStoryPanel
            data={customData}
            onChange={setCustomData}
            onExample={loadExample}
          />
        )}

        {mode === "quick" && (
        <>
        {/* Theme picker */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#FFD93D] shrink-0" /> Pick a World
          </h2>
          <div className="grid grid-cols-4 gap-2 lg:flex-1 lg:min-h-0">
            {themes.map((t) => {
              const isActive = formData.theme === t.name;
              return (
                <button
                  key={t.name}
                  onClick={() => setFormData({ ...formData, theme: t.name })}
                  className={`group relative overflow-hidden rounded-xl sm:rounded-2xl transition-all flex flex-col items-center justify-center gap-1.5 p-2 sm:p-2.5 active:scale-95 min-w-0 ${
                    isActive
                      ? "text-white shadow-lg -translate-y-0.5"
                      : "bg-[#FAFAFA] text-[#3D3548] hover:bg-white border-2 border-transparent hover:border-[#E5E5E5]"
                  }`}
                  style={isActive ? { backgroundImage: t.gradient } : undefined}
                >
                  {isActive && (
                    <span
                      className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/20 blur-xl pointer-events-none"
                      aria-hidden
                    />
                  )}
                  <span
                    className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-white/25 backdrop-blur"
                        : "bg-white"
                    }`}
                    style={!isActive ? { color: t.ring } : { color: "white" }}
                  >
                    <span className="[&_svg]:w-5 [&_svg]:h-5">{t.icon}</span>
                  </span>
                  <span className="relative font-black text-[10px] sm:text-[11px] leading-tight text-center w-full wrap-break-word">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Character picker */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Wand2 size={14} className="text-[#E96479] shrink-0" /> Choose Your Hero
          </h2>
          <div className="grid grid-cols-2 gap-2 lg:flex-1 lg:min-h-0">
            {characters.map((c) => {
              const isActive = formData.character === c.name;
              return (
                <button
                  key={c.name}
                  onClick={() => setFormData({ ...formData, character: c.name })}
                  className={`relative flex items-center gap-2 rounded-xl font-black transition-all border-2 text-[11px] sm:text-xs px-2 py-2 active:scale-95 min-w-0 overflow-hidden ${
                    isActive
                      ? "text-white shadow-md -translate-y-0.5"
                      : "bg-[#FAFAFA] text-[#3D3548] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: c.color, borderColor: c.color }
                      : undefined
                  }
                >
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-base sm:text-lg shrink-0 ${
                      isActive ? "bg-white/25 backdrop-blur" : "bg-white"
                    }`}
                  >
                    {c.emoji}
                  </span>
                  <span className="truncate">{c.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lesson to Learn */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Smile size={14} className="text-green-500 shrink-0" /> Lesson to Learn
          </h2>
          <div className="grid grid-cols-3 gap-2 lg:flex-1 lg:min-h-0">
            {morals.map((m) => {
              const isActive = formData.moral === m.name;
              return (
                <button
                  key={m.name}
                  onClick={() => setFormData({ ...formData, moral: m.name })}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl font-black border-2 transition-all active:scale-95 text-[11px] sm:text-xs px-1 py-2 min-w-0 ${
                    isActive
                      ? "text-white shadow-md -translate-y-0.5"
                      : "bg-[#FAFAFA] text-[#3D3548] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: m.color, borderColor: m.color }
                      : undefined
                  }
                >
                  <span className="[&_svg]:w-3 [&_svg]:h-3 sm:[&_svg]:w-3.5 sm:[&_svg]:h-3.5 shrink-0">
                    {m.icon}
                  </span>
                  <span className="truncate">{m.name}</span>
                </button>
              );
            })}
          </div>
        </section>
        </>
        )}

        {/* Difficulty — applies to both quick AND custom mode */}
        <section className="bg-white rounded-2xl p-3 flex flex-col gap-2 lg:min-h-0 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5">
            <Rocket size={14} className="text-[#4D96FF] shrink-0" /> Difficulty
          </h2>
          <div className="grid grid-cols-3 gap-2 lg:flex-1 lg:min-h-0">
            {levels.map((l, idx) => {
              const isActive = formData.level === l.name;
              return (
                <button
                  key={l.name}
                  onClick={() => setFormData({ ...formData, level: l.name })}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl font-black border-2 transition-all active:scale-95 px-1 py-2 min-w-0 ${
                    isActive
                      ? "bg-[#4D96FF] text-white border-[#4D96FF] shadow-md -translate-y-0.5"
                      : "bg-[#FAFAFA] text-[#3D3548] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                  }`}
                >
                  <span className="text-base sm:text-lg">{l.emoji}</span>
                  <span className="text-[10px] sm:text-[11px] truncate w-full text-center">
                    {l.label}
                  </span>
                  <span className="flex gap-0.5 mt-0.5" aria-hidden>
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="w-1 h-1 rounded-full"
                        style={{
                          background:
                            d <= idx
                              ? isActive
                                ? "rgba(255,255,255,0.95)"
                                : "#4D96FF"
                              : isActive
                                ? "rgba(255,255,255,0.35)"
                                : "#E5E5E5",
                        }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Language picker — full width on desktop, single row on phone */}
        <section className="md:col-span-2 lg:col-span-2 bg-white rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 shadow-sm border border-[#F0F0F0]">
          <h2 className="text-sm font-black text-[#4D455D] flex items-center gap-1.5 shrink-0">
            <Heart size={14} className="text-[#E96479] shrink-0" /> Language
          </h2>
          <div className="flex gap-2 flex-1 min-w-0">
            {[
              {
                value: "english",
                label: "English",
                native: "Hello",
                emoji: "🇬🇧",
              },
              {
                value: "urdu",
                label: "Urdu",
                native: "اردو",
                emoji: "🇵🇰",
                nastaliq: true,
              },
            ].map((lang) => {
              const isActive = formData.language === lang.value;
              return (
                <button
                  key={lang.value}
                  onClick={() =>
                    setFormData({ ...formData, language: lang.value })
                  }
                  className={`relative overflow-hidden flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 rounded-xl font-black border-2 transition-all active:scale-95 text-xs sm:text-sm flex-1 min-w-0 ${
                    isActive
                      ? "text-white shadow-md -translate-y-0.5"
                      : "bg-[#FAFAFA] text-[#3D3548] border-transparent hover:bg-white hover:border-[#E5E5E5]"
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundImage:
                            "linear-gradient(135deg, #E96479 0%, #D9536C 100%)",
                          borderColor: "#E96479",
                        }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="text-base sm:text-lg shrink-0">
                      {lang.emoji}
                    </span>
                    <span className="truncate">{lang.label}</span>
                  </span>
                  <span
                    className={`text-base sm:text-lg shrink-0 ${
                      isActive ? "text-white/90" : "text-[#E96479]"
                    }`}
                    style={
                      lang.nastaliq
                        ? { fontFamily: "var(--font-nastaliq), serif" }
                        : undefined
                    }
                    dir={lang.nastaliq ? "rtl" : undefined}
                    lang={lang.nastaliq ? "ur" : undefined}
                  >
                    {lang.native}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Generate button — gradient with shimmer sweep on hover. The
          gradient pulls the brand's warm coral→yellow palette into
          a single confident action; the shimmer hints there's magic
          waiting on the other side of the tap. */}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className={`group shrink-0 relative overflow-hidden w-full py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg md:text-xl transition-all shadow-xl flex items-center justify-center gap-2 sm:gap-3 active:scale-[0.98] ${
          loading
            ? "bg-gray-200 text-gray-400 cursor-not-allowed"
            : "text-white shadow-[#E96479]/40"
        }`}
        style={
          loading
            ? undefined
            : {
                backgroundImage:
                  "linear-gradient(120deg, #E96479 0%, #FFB347 45%, #FFD93D 100%)",
              }
        }
      >
        {!loading && (
          <>
            {/* Shimmer sweep */}
            <span
              aria-hidden
              className="absolute inset-y-0 -left-1/4 w-1/3 -skew-x-12 bg-white/25 opacity-0 group-hover:opacity-100 group-hover:translate-x-[400%] transition-all duration-1000 pointer-events-none"
            />
            <Sparkles
              size={18}
              className="text-white/90 absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 wt-twinkle hidden sm:block"
              aria-hidden
            />
          </>
        )}
        <span className="relative inline-flex items-center gap-2 sm:gap-3 tracking-wide">
          {loading ? (
            <>
              Mixing Magic Dust...{" "}
              <Sparkles className="animate-spin" size={20} />
            </>
          ) : (
            <>
              TELL ME A STORY! <Wand2 size={20} />
            </>
          )}
        </span>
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

/* ------------------------------------------------------------------ */
/*                          MODE TILE                                 */
/* ------------------------------------------------------------------ */

function ModeTile({
  active,
  onClick,
  icon,
  title,
  subtitle,
  gradient,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  gradient: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative overflow-hidden rounded-2xl p-3 sm:p-3.5 text-left transition-all active:scale-[0.98] ${
        active
          ? "text-white shadow-lg -translate-y-0.5"
          : "bg-white text-[#3D3548] border-2 border-[#F0F0F0] hover:border-[#E96479] shadow-sm"
      }`}
      style={active ? { backgroundImage: gradient } : undefined}
    >
      {active && (
        <span
          className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/20 blur-xl pointer-events-none"
          aria-hidden
        />
      )}
      <div className="relative flex items-center gap-2.5">
        <span
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
            active
              ? "bg-white/25 backdrop-blur text-white"
              : "bg-[#FFFDD0] text-[#E96479]"
          }`}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="font-black text-sm sm:text-base leading-tight truncate">
            {title}
          </p>
          <p
            className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest truncate leading-tight mt-0.5 ${
              active ? "text-white/85" : "text-[#A0A0A0]"
            }`}
          >
            {subtitle}
          </p>
        </div>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*                      CUSTOM STORY PANEL                            */
/* ------------------------------------------------------------------ */

interface CustomData {
  setting: string;
  characters: string;
  lesson: string;
  extra: string;
}

function CustomStoryPanel({
  data,
  onChange,
  onExample,
}: {
  data: CustomData;
  onChange: (d: CustomData) => void;
  onExample: (i: number) => void;
}) {
  return (
    <section className="lg:col-span-2 relative overflow-hidden bg-white rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-sm border border-[#F0F0F0]">
      {/* Soft glow corners — give the panel some atmosphere without a
          full coloured background. */}
      <div
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#7C3AED]/10 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#E96479]/10 blur-3xl pointer-events-none"
        aria-hidden
      />

      {/* Header */}
      <header className="relative flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl shrink-0 flex items-center justify-center text-white shadow-md"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #7C3AED 0%, #4D96FF 100%)",
            }}
            aria-hidden
          >
            <PenLine size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-black text-[#3D3548] leading-tight">
              Write your own story
            </h2>
            <p className="text-[11px] sm:text-xs font-bold text-[#707070] leading-snug mt-0.5">
              Tell Wonder the setting, the characters, and the lesson.
            </p>
          </div>
        </div>
      </header>

      {/* Example chips row */}
      <div className="relative flex items-center gap-2 flex-wrap">
        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] text-[#A0A0A0]">
          Try an example
        </span>
        {[
          { i: 0, emoji: "👴", label: "Grandpa" },
          { i: 1, emoji: "🐦", label: "Aiza & Sparrow" },
          { i: 2, emoji: "🌶️", label: "Bazaar" },
        ].map((ex) => (
          <button
            key={ex.i}
            type="button"
            onClick={() => onExample(ex.i)}
            className="bg-[#FFFDD0] border-2 border-[#FFD93D] hover:border-[#E96479] hover:bg-white text-[#3D3548] font-black text-[10px] sm:text-xs px-2.5 py-1 rounded-full transition-all active:scale-95 inline-flex items-center gap-1"
          >
            <span>{ex.emoji}</span>
            <span>{ex.label}</span>
          </button>
        ))}
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
        <CustomField
          icon={<MapPin size={16} />}
          accent="#E96479"
          label="Where does the story happen?"
          placeholder="An old grandpa's house in Lahore..."
          value={data.setting}
          onChange={(v) => onChange({ ...data, setting: v })}
          maxLen={160}
        />
        <CustomField
          icon={<Users2 size={16} />}
          accent="#4D96FF"
          label="Who is the story about?"
          placeholder="Grandpa Iqbal and his three sons..."
          value={data.characters}
          onChange={(v) => onChange({ ...data, characters: v })}
          maxLen={200}
        />
        <CustomField
          icon={<BookHeart size={16} />}
          accent="#059669"
          label="What should they learn?"
          placeholder="Hard work and family love..."
          value={data.lesson}
          onChange={(v) => onChange({ ...data, lesson: v })}
          maxLen={160}
        />
        <CustomField
          icon={<Sparkles size={16} />}
          accent="#F59E0B"
          optional
          label="Anything else?"
          placeholder="The youngest son is very shy..."
          value={data.extra}
          onChange={(v) => onChange({ ...data, extra: v })}
          maxLen={240}
        />
      </div>
    </section>
  );
}

function CustomField({
  icon,
  accent,
  label,
  optional,
  placeholder,
  value,
  onChange,
  maxLen,
}: {
  icon: React.ReactNode;
  accent: string;
  label: string;
  optional?: boolean;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  maxLen: number;
}) {
  const id = `wt-custom-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const tooLong = value.length >= maxLen;
  const hasValue = value.length > 0;
  return (
    <div className="relative">
      <label
        htmlFor={id}
        className="flex items-center gap-2 mb-1.5 ml-0.5"
      >
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
          style={{ backgroundColor: accent }}
          aria-hidden
        >
          {icon}
        </span>
        <span className="flex items-center gap-1.5 text-[11px] sm:text-xs font-black text-[#3D3548] uppercase tracking-[0.12em] leading-tight">
          <span className="truncate">{label}</span>
          {optional && (
            <span className="font-bold text-[9px] text-[#A0A0A0] normal-case tracking-normal">
              (optional)
            </span>
          )}
        </span>
      </label>
      <div className="relative">
        <textarea
          id={id}
          rows={2}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, maxLen))}
          maxLength={maxLen}
          className="w-full px-3 py-2.5 bg-[#FAFAFA] border-2 focus:bg-white rounded-xl outline-none font-bold text-xs sm:text-sm text-[#3D3548] placeholder:text-[#A0A0A0] placeholder:font-medium transition-all resize-none leading-snug"
          style={{
            borderColor: hasValue ? accent : "transparent",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = accent;
            e.currentTarget.style.backgroundColor = "#FFFFFF";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = hasValue
              ? accent
              : "transparent";
            e.currentTarget.style.backgroundColor = hasValue
              ? "#FFFFFF"
              : "#FAFAFA";
          }}
        />
      </div>
      <div className="mt-1 flex justify-end items-center gap-1.5">
        {hasValue && !tooLong && (
          <span
            className="text-[9px] font-black uppercase tracking-widest"
            style={{ color: accent }}
          >
            Looks good
          </span>
        )}
        <span
          className={`text-[10px] font-bold tabular-nums ${
            tooLong ? "text-[#E96479]" : "text-[#A0A0A0]"
          }`}
        >
          {value.length} / {maxLen}
        </span>
      </div>
    </div>
  );
}
