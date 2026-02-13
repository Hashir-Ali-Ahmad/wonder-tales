/**
 * Robust Text-to-Speech utility for WonderTales.
 * Uses server-side proxy for Urdu audio to bypass CORS restrictions.
 */

const audioCache = new Map<string, HTMLAudioElement>();

/**
 * Play audio using server-side TTS proxy
 */
const playUrduTTS = (text: string): void => {
  try {
    const cacheKey = `ur-${text}`;

    // Use cached audio if available
    if (audioCache.has(cacheKey)) {
      const audio = audioCache.get(cacheKey)!;
      audio.currentTime = 0;
      audio.play().catch((err) => console.error("❌ Audio play error:", err));
      console.log("🔊 Playing cached Urdu audio:", text);
      return;
    }

    // Create new audio element with our API proxy
    const audio = new Audio();
    audio.src = `/api/tts?text=${encodeURIComponent(text)}&lang=ur`;

    // Cache for future use
    audioCache.set(cacheKey, audio);

    audio.onloadeddata = () => {
      console.log("✅ Urdu audio loaded:", text);
    };

    audio.onerror = (err) => {
      console.error("❌ Urdu audio error:", err);
    };

    audio.play().catch((err) => {
      console.error("❌ Playback failed:", err);
    });

    console.log("🎤 Loading Urdu audio:", text);
  } catch (error) {
    console.error("❌ Failed to create Urdu audio:", error);
  }
};

/**
 * Primary speak function with guaranteed Urdu support
 */
export const speak = async (
  text: string,
  voice: SpeechSynthesisVoice | null = null,
  lang = "en-US",
) => {
  if (typeof window === "undefined") return;

  // FOR URDU: Use server-side TTS proxy
  if (lang === "ur" || lang === "ur-PK") {
    playUrduTTS(text);
    return;
  }

  // For other languages, use browser speech synthesis
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.1;

  setTimeout(() => {
    window.speechSynthesis.speak(utterance);
  }, 50);
};

export const getAvailableVoices = (): Promise<SpeechSynthesisVoice[]> => {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices());
    };

    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1000);
  });
};
