/**
 * Lightweight sound effects system for WonderTales.
 * Uses Web Audio API to synthesize sounds — no audio files, no dependencies.
 * All sounds are gentle and kid-appropriate.
 * Respects user preference via localStorage key `wondertales:sounds`.
 */

let audioContext: AudioContext | null = null;
let unlockListenersAttached = false;

/**
 * One-time eager unlock. Chrome/Safari start every AudioContext suspended
 * until the user makes a gesture; resume() called from inside the first
 * pointerdown / click / keydown lets us guarantee the context is RUNNING
 * by the time any celebration sound fires from a useEffect (which sits
 * outside the original gesture chain). Without this the very first
 * chime/fanfare was silent and only the 2nd attempt onward made sound.
 */
function attachUnlockOnce() {
  if (unlockListenersAttached || typeof window === "undefined") return;
  unlockListenersAttached = true;
  const unlock = () => {
    let ctx = audioContext;
    if (!ctx) {
      try {
        ctx = new (window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext)();
        audioContext = ctx;
      } catch {
        return;
      }
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  };
  for (const ev of ["pointerdown", "click", "keydown", "touchstart"] as const) {
    // once:true lets the browser self-clean each listener after its first
    // fire, so we don't leak handlers for the lifetime of the tab.
    window.addEventListener(ev, unlock, { once: true, capture: true });
  }
}

if (typeof window !== "undefined") {
  attachUnlockOnce();
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch {
      return null;
    }
  }
  // Chrome/Safari start every AudioContext in a "suspended" state until a
  // user gesture resumes it. Our first chime fires from a useEffect after
  // setResult — by then React has crossed an async boundary so the
  // browser doesn't see the still-active gesture chain. Result: silent
  // celebration on the FIRST attempt, then audible from the 2nd onward
  // (because the failed first call left the context primed for resume).
  // Calling resume() here is idempotent and the request still rides on
  // the kid's pointer-up gesture's microtask, which is enough for Chrome.
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function soundsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  const pref = localStorage.getItem("wondertales:sounds");
  return pref !== "off"; // Enabled by default.
}

/**
 * Play a single oscillator tone.
 */
function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08
) {
  const ctx = getCtx();
  if (!ctx || !soundsEnabled()) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Silent fail — don't break the app over audio.
  }
}

/**
 * Subtle tick/click sound.
 */
export function playClick() {
  playTone(800, 0.05, "square", 0.05);
}

/**
 * Cheerful ascending chime for XP gained / correct answers.
 */
export function playChime() {
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 — major arpeggio
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.25, "triangle", 0.1), i * 90);
  });
}

/**
 * Big celebration fanfare (badges, 100% quiz).
 */
export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.4, "triangle", 0.12), i * 100);
  });
}

/**
 * Page turn sound — airy whoosh.
 */
export function playPageTurn() {
  const ctx = getCtx();
  if (!ctx || !soundsEnabled()) return;

  try {
    const bufferSize = 2 * ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.15;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200;

    source.connect(filter);
    filter.connect(ctx.destination);
    source.start();
  } catch {}
}

/**
 * Gentle "wrong answer" beep (not harsh).
 */
export function playBoop() {
  playTone(220, 0.2, "sine", 0.08);
}

/**
 * Toggle sounds globally.
 */
export function toggleSounds(): boolean {
  if (typeof window === "undefined") return true;
  const current = localStorage.getItem("wondertales:sounds");
  const newValue = current === "off" ? "on" : "off";
  localStorage.setItem("wondertales:sounds", newValue);
  return newValue === "on";
}

export function areSoundsEnabled(): boolean {
  return soundsEnabled();
}
