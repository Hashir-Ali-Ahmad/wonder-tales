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
// The audio element currently playing (so we can pause it on stop / restart).
let currentAudio: HTMLAudioElement | null = null;

// ── speaking-state pub/sub ──────────────────────────────────────────────
// Lets UI components show a pulsing indicator while audio is playing.
type Listener = (speaking: boolean) => void;
const speakingListeners = new Set<Listener>();
let isSpeaking = false;

function setSpeaking(next: boolean) {
  if (isSpeaking === next) return;
  isSpeaking = next;
  speakingListeners.forEach((fn) => fn(next));
}

export function subscribeSpeaking(fn: Listener): () => void {
  speakingListeners.add(fn);
  fn(isSpeaking);
  return () => speakingListeners.delete(fn);
}

export function getSpeaking(): boolean {
  return isSpeaking;
}

/**
 * Play a single short chunk via the TTS proxy. Returns a promise
 * that resolves when the audio finishes playing.
 */
function playChunkTracked(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    const cacheKey = `${lang}-${text}`;
    let audio = audioCache.get(cacheKey);
    if (!audio) {
      audio = new Audio();
      audio.src = `/api/tts?text=${encodeURIComponent(text)}&lang=${lang}`;
      audioCache.set(cacheKey, audio);
    }
    currentAudio = audio;
    audio.currentTime = 0;
    audio.onplay = () => setSpeaking(true);
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.play().catch(() => resolve());
  });
}

/**
 * Play Urdu (or any proxy-based) TTS. Handles long text by chunking.
 * Cancels any prior narration before starting.
 */
async function playProxyTTS(text: string, lang = "ur"): Promise<void> {
  // Stop anything currently playing to avoid overlapping audio streams.
  if (currentAudio) {
    try {
      currentAudio.pause();
    } catch {}
    currentAudio = null;
  }
  narrationAbort = false;
  const chunks = chunkText(text);

  setSpeaking(true);
  try {
    for (const chunk of chunks) {
      if (narrationAbort) break;
      await playChunkTracked(chunk, lang);
    }
  } finally {
    setSpeaking(false);
  }
}

/**
 * Urdu TTS pronunciation overrides. Most Urdu TTS engines (including
 * the upstream we proxy through) default to fatha (a-sound) when no
 * diacritic is present, which makes common words like بلّی sound like
 * "balla" instead of "billi". Adding the right harakat (kasra ِ ,
 * fatha َ , damma ُ ) on the first letter forces the correct vowel.
 *
 * Dictionary applies whole-word, regex-bounded against Urdu spaces /
 * punctuation so we don't accidentally rewrite a substring. Keep this
 * list focused — only add entries when a real TTS mispronunciation is
 * confirmed.
 */
const URDU_TTS_OVERRIDES: Array<[string, string]> = [
  // Confirmed mispronunciations only — adding speculative entries
  // here is risky because Urdu-substring matches could rewrite
  // unintended words. Add new entries only after testing.
  ["بلّی", "بِلّی"], // billi (cat) — TTS was reading as "balla"
  ["بلی", "بِلی"], // billi (alt spelling without shadda)
];

/** Apply Urdu pronunciation overrides as whole-word replacements. */
function preprocessUrduForTTS(text: string): string {
  let out = text;
  for (const [from, to] of URDU_TTS_OVERRIDES) {
    // Word-boundary by non-Urdu-letter chars (space, punctuation, etc.)
    // — JS \b doesn't work for Urdu so we look-around for non-letter
    // chars (or string start/end). Escape `from` for safety.
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|[^\\u0600-\\u06FF])${escaped}(?=$|[^\\u0600-\\u06FF])`, "g");
    out = out.replace(re, `$1${to}`);
  }
  return out;
}

// ─── Speech failure pub/sub ─────────────────────────────────────────
// When TTS fails silently (no voices loaded, proxy 5xx, etc.) we
// notify subscribers so a HUD chip can prompt the kid: "tap again
// when ready" instead of looking broken.

type FailureListener = (when: number) => void;
const failureListeners = new Set<FailureListener>();
function notifySpeechFailure() {
  const now = Date.now();
  failureListeners.forEach((fn) => fn(now));
}
export function subscribeSpeechFailure(fn: FailureListener): () => void {
  failureListeners.add(fn);
  return () => {
    failureListeners.delete(fn);
  };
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

  // Always cancel anything in flight first so a re-tap of "Listen"
  // never causes overlapping audio streams.
  narrationAbort = true;
  if (currentAudio) {
    try {
      currentAudio.pause();
    } catch {}
    currentAudio = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();

  // FOR URDU: Use server-side TTS proxy with chunking. Apply the
  // pronunciation overrides FIRST so the proxy receives diacritic-
  // marked text and reads it correctly.
  if (lang === "ur" || lang === "ur-PK") {
    try {
      playProxyTTS(preprocessUrduForTTS(text), "ur");
    } catch {
      // Proxy unavailable / network error — surface so the kid knows
      // why nothing is playing.
      notifySpeechFailure();
    }
    return;
  }

  // For other languages, use browser speech synthesis.
  if (!window.speechSynthesis) {
    notifySpeechFailure();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1.1;
  utterance.onstart = () => setSpeaking(true);
  utterance.onend = () => setSpeaking(false);
  utterance.onerror = () => {
    setSpeaking(false);
    notifySpeechFailure();
  };

  // No setTimeout — kids expect audio the instant they tap a card.
  // The previous 50 ms gap between cancel() and speak() existed as a
  // safety net for an old Chrome quirk that no longer reproduces; with
  // it the tap → "A is for Apple" felt sluggish (~half a second).
  window.speechSynthesis.speak(utterance);
};

/**
 * Stop any ongoing speech (browser or proxy-based).
 */
export const stopSpeaking = () => {
  narrationAbort = true;
  if (currentAudio) {
    try {
      currentAudio.pause();
    } catch {}
    currentAudio = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  setSpeaking(false);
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
