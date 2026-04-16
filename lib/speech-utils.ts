/**
 * Robust Text-to-Speech utility for WonderTales.
 * Uses server-side proxy for Urdu audio to bypass CORS restrictions.
 * Long text is chunked into ~180-char sentences to stay within
 * Google Translate TTS's per-request limit.
 */

const audioCache = new Map<string, HTMLAudioElement>();

/**
 * Split text into chunks small enough for Google Translate TTS (~200 char limit).
 * Splits on sentence boundaries (Urdu full stop ۔, period ., newline) first,
 * then falls back to comma/space if a sentence is still too long.
 */
function chunkText(text: string, maxLen = 180): string[] {
  // Split on sentence-ending punctuation.
  const raw = text.split(/(?<=[۔\.!\?؟\n])\s*/);
  const chunks: string[] = [];

  for (const sentence of raw) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length <= maxLen) {
      chunks.push(trimmed);
    } else {
      // Sentence too long — split further on commas / conjunctions.
      const subParts = trimmed.split(/(?<=[،,])\s*/);
      let buffer = "";
      for (const part of subParts) {
        if ((buffer + " " + part).trim().length > maxLen && buffer) {
          chunks.push(buffer.trim());
          buffer = part;
        } else {
          buffer = buffer ? buffer + " " + part : part;
        }
      }
      if (buffer.trim()) chunks.push(buffer.trim());
    }
  }

  return chunks;
}

/**
 * Play a single short chunk via the TTS proxy. Returns a promise
 * that resolves when the audio finishes playing.
 */
function playChunk(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    const cacheKey = `${lang}-${text}`;

    if (audioCache.has(cacheKey)) {
      const audio = audioCache.get(cacheKey)!;
      audio.currentTime = 0;
      audio.onended = () => resolve();
      audio.onerror = () => resolve(); // Don't block the queue on one bad chunk.
      audio.play().catch(() => resolve());
      return;
    }

    const audio = new Audio();
    audio.src = `/api/tts?text=${encodeURIComponent(text)}&lang=${lang}`;
    audioCache.set(cacheKey, audio);

    audio.onended = () => resolve();
    audio.onerror = () => {
      console.warn("TTS chunk failed, skipping:", text.slice(0, 40));
      resolve();
    };

    audio.play().catch(() => resolve());
  });
}

// Track whether a long narration is in progress so `speak()` can cancel it.
let narrationAbort = false;

/**
 * Play Urdu (or any proxy-based) TTS. Handles long text by chunking.
 */
async function playProxyTTS(text: string, lang = "ur"): Promise<void> {
  narrationAbort = false;
  const chunks = chunkText(text);

  for (const chunk of chunks) {
    if (narrationAbort) break;
    await playChunk(chunk, lang);
  }
}

/**
 * Primary speak function with guaranteed Urdu support.
 */
export const speak = async (
  text: string,
  voice: SpeechSynthesisVoice | null = null,
  lang = "en-US",
) => {
  if (typeof window === "undefined") return;

  // FOR URDU: Use server-side TTS proxy with chunking.
  if (lang === "ur" || lang === "ur-PK") {
    playProxyTTS(text, "ur");
    return;
  }

  // For other languages, use browser speech synthesis.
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

/**
 * Stop any ongoing speech (browser or proxy-based).
 */
export const stopSpeaking = () => {
  narrationAbort = true;
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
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
