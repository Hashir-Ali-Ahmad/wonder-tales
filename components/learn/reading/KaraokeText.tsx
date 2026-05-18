"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { speak, stopSpeaking } from "@/lib/speech-utils";

/**
 * KaraokeText — renders text as space-separated word spans and walks
 * a highlight across them in time with TTS playback.
 *
 * Two language paths:
 *   • English (default) — uses `window.speechSynthesis` directly so we
 *     can listen for the `onboundary` word event (Chrome / Edge /
 *     Firefox give us per-word events; Safari falls back to time-based).
 *   • Urdu (lang="ur") — goes through our server-side TTS proxy via
 *     `speak()` from speech-utils. Proxy audio doesn't fire boundary
 *     events, so we always use the time-based sweep for Urdu.
 *
 * The active word pulses with a colour-tinted background + scales up
 * 1.12 — "this is the word being read NOW" is obvious from across
 * the room.
 */

interface Props {
  /** Sentence to render + speak. */
  sentence: string;
  /** Theme colour for the active-word highlight. */
  color: string;
  /** Fires once playback (and the highlight sweep) completes. */
  onComplete?: () => void;
  /** When true, kick off TTS + karaoke. Toggling true→false stops it. */
  active: boolean;
  /** Average per-word duration for the fallback timer (ms). Tuned
   *  to typical kid-paced TTS speeds (around 110-130 WPM) so the
   *  highlight stays roughly in sync with the actual spoken word.
   *  English default 520 ms, Urdu default 620 ms (slightly slower
   *  to track Nastaliq reading pace). */
  msPerWord?: number;
  /** Language path. "en" = browser TTS + onboundary; "ur" = proxy
   *  TTS + always-time-based highlight. */
  lang?: "en" | "ur";
}

export default function KaraokeText({
  sentence,
  color,
  onComplete,
  active,
  msPerWord,
  lang = "en",
}: Props) {
  // Defaults tuned to kid-paced reading. English voices at rate 0.7
  // typically take ~480-550 ms per word; Urdu proxy TTS is similar
  // but slightly slower owing to Nastaliq + diacritics.
  const effectiveMsPerWord = msPerWord ?? (lang === "ur" ? 620 : 520);
  // Split into words, preserving the index → char range map so onboundary
  // events (which give char indices) can be mapped back to word index.
  const { words, wordStarts } = useMemo(() => {
    const w: string[] = [];
    const starts: number[] = [];
    let i = 0;
    let buf = "";
    let bufStart = 0;
    while (i < sentence.length) {
      const c = sentence[i];
      if (c === " " || c === "\t" || c === "\n") {
        if (buf) {
          w.push(buf);
          starts.push(bufStart);
          buf = "";
        }
      } else {
        if (!buf) bufStart = i;
        buf += c;
      }
      i++;
    }
    if (buf) {
      w.push(buf);
      starts.push(bufStart);
    }
    return { words: w, wordStarts: starts };
  }, [sentence]);

  const [active_, setActiveIndex] = useState(-1);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!active) {
      setActiveIndex(-1);
      return;
    }

    // ─── Urdu path: proxy TTS + time-based highlight only ───────
    // Proxy audio doesn't expose word boundaries, so we use a slower
    // time-based sweep that tracks the typical Urdu TTS speed.
    if (lang === "ur") {
      speak(sentence, null, "ur-PK");
      let i = 0;
      const t = window.setInterval(() => {
        setActiveIndex(i);
        i++;
        if (i >= words.length) {
          window.clearInterval(t);
          // Wait extra time after the last word so the Urdu TTS
          // (which often runs slower than our timer estimate) has
          // a chance to finish speaking before the page advances.
          setTimeout(() => onCompleteRef.current?.(), 900);
        }
      }, effectiveMsPerWord);
      return () => {
        window.clearInterval(t);
        stopSpeaking();
      };
    }

    // ─── English path: browser TTS + onboundary if available ────
    if (typeof window === "undefined" || !window.speechSynthesis) {
      // No TTS available — just sweep using the timer.
      let i = 0;
      const t = window.setInterval(() => {
        setActiveIndex(i);
        i++;
        if (i >= words.length) {
          window.clearInterval(t);
          setTimeout(() => onCompleteRef.current?.(), 600);
        }
      }, effectiveMsPerWord);
      return () => window.clearInterval(t);
    }

    // Cancel any in-flight speech before we start ours.
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(sentence);
    utter.lang = "en-US";
    // Kid-paced reading. 0.9 was too fast — kids couldn't follow the
    // karaoke highlight by ear, and the sentence ended before they
    // could finish reading along.
    utter.rate = 0.7;
    utter.pitch = 1.05;

    let usedBoundary = false;
    let timerId: number | null = null;

    function startFallback() {
      let i = 0;
      timerId = window.setInterval(() => {
        if (usedBoundary) return;
        setActiveIndex(i);
        i++;
        if (i >= words.length && timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }, effectiveMsPerWord);
    }

    utter.onboundary = (e) => {
      if (e.name !== "word") return;
      usedBoundary = true;
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      let idx = -1;
      for (let j = 0; j < wordStarts.length; j++) {
        if (wordStarts[j] <= e.charIndex) idx = j;
        else break;
      }
      if (idx >= 0) setActiveIndex(idx);
    };

    utter.onend = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      setActiveIndex(words.length - 1);
      // Generous pause after TTS finishes so the kid sees the LAST
      // word highlighted and registers the end of the sentence
      // before the page advances. 300 ms was too snappy — kids felt
      // the sentence ended before they'd finished hearing it.
      setTimeout(() => onCompleteRef.current?.(), 700);
    };

    utter.onerror = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      setTimeout(() => onCompleteRef.current?.(), 500);
    };

    window.speechSynthesis.speak(utter);
    const fallbackKick = window.setTimeout(() => {
      if (!usedBoundary) startFallback();
    }, 500);

    return () => {
      window.clearTimeout(fallbackKick);
      if (timerId !== null) window.clearInterval(timerId);
      stopSpeaking();
    };
  }, [active, sentence, words.length, effectiveMsPerWord, wordStarts, lang]);

  const isUrdu = lang === "ur";
  return (
    <p
      className={`font-black text-[#3D3548] text-center ${isUrdu ? "font-urdu" : "leading-relaxed"}`}
      style={{
        fontSize: isUrdu
          ? "clamp(1.3rem, 5.5vw, 1.9rem)"
          : "clamp(1.1rem, 4.8vw, 1.6rem)",
        direction: isUrdu ? "rtl" : "ltr",
        // Urdu needs much more line-height so Nastaliq descenders
        // don't crash into the line below them or get clipped.
        lineHeight: isUrdu ? 2.4 : 1.5,
      }}
    >
      {words.map((w, i) => {
        const isActive = i === active_;
        const wasRead = i < active_;
        const baseStyle: CSSProperties = {
          display: "inline-block",
          // Urdu pills need bottom padding so descenders sit INSIDE
          // the highlight pill instead of bleeding below it.
          padding: isUrdu ? "4px 10px 10px" : "2px 6px",
          margin: "0 1px",
          borderRadius: 8,
          transition: "color 180ms, background 180ms, transform 180ms",
          transform: isActive ? "scale(1.12)" : "scale(1)",
          background: isActive ? `${color}22` : "transparent",
          color: isActive ? color : wasRead ? "#3D3548" : "#9CA3AF",
          fontWeight: 900,
          lineHeight: 1,
        };
        return (
          <span key={i} style={baseStyle}>
            {w}
            {/* Preserve visual word spacing (the inline-block kills the
                normal space). */}
            {i < words.length - 1 && (
              <span style={{ display: "inline-block", width: 4 }} />
            )}
          </span>
        );
      })}
    </p>
  );
}
