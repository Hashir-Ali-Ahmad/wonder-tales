"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Check, Home, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { ComboMeter, useJuice } from "@/components/juice";
import { QAIDA, type QaidaLetter } from "@/lib/learn/islamic/qaida";

/**
 * Qaida page — Arabic alphabet recognition.
 *
 * Mirrors the v2.5a Urdu recognition flow: a grid of 29 letters
 * rendered in Naskh, tap a letter → portal modal with the big
 * glyph, romanised name, Listen button, and an "I learnt this!"
 * CTA. Tapping the CTA logs mastery through the existing
 * `/api/child/learn/trace-attempt` endpoint with stars=3, score=100.
 *
 * Grid renders RTL so the kid sees letters in standard Arabic reading
 * order (right to left), same as a Madani Qaida book.
 *
 * **Mastery namespacing**: Arabic letters share Unicode codepoints
 * with Urdu (ا، ب، ت… same character in both languages). To prevent
 * Urdu progress from bleeding into Qaida tiles (kid marks ا in Urdu
 * → green-check shows up here too), we namespace all Qaida mastery
 * keys as `qaida:<letter>` in the API + the local mastered Set.
 * `inferLearningModule` on the server routes the qaida: prefix to
 * the `islamic_qaida` learning module bucket.
 */

/** Build the namespaced trace-attempt key for an Arabic letter. */
function masteryKey(letter: string): string {
  return `qaida:${letter}`;
}

// Renamed from default export → named QaidaInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function QaidaInteractive() {
  const { data: session } = useSession();
  const [active, setActive] = useState<QaidaLetter | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);
  const { recordCorrect } = useJuice();

  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setMastered(new Set<string>(data.masteredLetters || [])))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const animatedRef = useRef(false);
  useEffect(() => {
    if (loading || animatedRef.current || !gridRef.current) return;
    animatedRef.current = true;
    gsap.fromTo(
      gridRef.current.children,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        stagger: 0.02,
        ease: "back.out(1.4)",
        clearProps: "transform,opacity",
      },
    );
  }, [loading]);

  function openLetter(item: QaidaLetter) {
    setActive(item);
    // Audio intentionally removed from the Islamic module — Google's
    // Urdu TTS reciting Arabic letter names is religiously/lingu-
    // istically inaccurate. Re-enable later only with commissioned
    // VO from a qualified Arabic teacher per §15's risk note.
    if (session?.user) {
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is learning Arabic Qaida",
        `Letter ${item.letter} — ${item.name}`,
      );
    }
  }

  async function markLearnt() {
    if (!active) return;
    playChime();
    recordCorrect({ color: active.color });
    try {
      const res = await fetch("/api/child/learn/trace-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          // Namespaced key so Qaida mastery never collides with Urdu
          // alphabet mastery (same Unicode codepoints).
          glyph: masteryKey(active.letter),
          stars: 3,
          score: 100,
        }),
      });
      const body = await res.json();
      if (body.masteredLetters) {
        setMastered(new Set<string>(body.masteredLetters));
      }
      if (body.justMastered) playFanfare();
    } catch {
      // best-effort
    }
    setTimeout(advanceToNext, 600);
  }

  function advanceToNext() {
    if (!active) return;
    const idx = QAIDA.findIndex((l) => l.letter === active.letter);
    for (let i = idx + 1; i < QAIDA.length; i++) {
      if (!mastered.has(masteryKey(QAIDA[i].letter))) {
        const next = QAIDA[i];
        setActive(next);
        return;
      }
    }
    setActive(null);
  }

  const masteredCount = QAIDA.filter((l) => mastered.has(masteryKey(l.letter))).length;
  const total = QAIDA.length;
  const progress = Math.round((masteredCount / total) * 100);

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/learn/islamic"
          title="عربی قاعدہ"
          subtitle={`${masteredCount}/${total} · ${progress}%${progress === 100 ? " · مکمل" : ""}`}
          rightSlot={<ComboMeter color={active?.color ?? "#0F766E"} />}
        />

        <div className="mt-4 mb-6 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #0F766E 100%)",
            }}
          />
        </div>

        {/* RTL grid — letters read right-to-left like a real Qaida.
            Inner tiles stay LTR so the check badge sits in its
            familiar corner. */}
        <div
          ref={gridRef}
          dir="rtl"
          className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-3 sm:gap-4"
        >
          {QAIDA.map((item) => {
            const isMastered = mastered.has(masteryKey(item.letter));
            // `overflow-visible` on the tile + `pt-3 pb-3` inside the
            // flex column guarantee the Nastaliq tts label has room to
            // draw its dots/marks even on the narrowest 3-column mobile
            // layout where aspect-square tiles get cramped.
            return (
              <button
                key={item.letter}
                dir="ltr"
                onClick={() => openLetter(item)}
                className={`relative aspect-square bg-white rounded-2xl shadow-sm flex flex-col items-center justify-center gap-2 pt-3 pb-3 overflow-visible transition-all hover:-translate-y-1 active:scale-95 ${
                  isMastered
                    ? "border-2 border-green-400"
                    : "border-2 border-transparent hover:border-[#FFD93D]"
                }`}
              >
                {isMastered && (
                  <div
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-sm z-10"
                    aria-label="Mastered"
                  >
                    <Check size={14} className="text-white" />
                  </div>
                )}
                <span
                  className="text-3xl sm:text-4xl md:text-5xl font-black font-arabic"
                  style={{ color: item.color, lineHeight: 1.2 }}
                >
                  {item.letter}
                </span>
                {/* Urdu transliteration (الف / بے / جیم …). Needs an
                    inline-block + explicit paddingTop so the Nastaliq
                    glyph's tall ascender (dots above ن / ت / ث and the
                    hamza-above on ہمزہ) sits inside the span's box and
                    can't be clipped by line-box geometry or the gap
                    between the Arabic letter above and the tts below. */}
                <span
                  className="font-urdu text-sm font-bold text-[#707070] whitespace-nowrap"
                  style={{
                    display: "inline-block",
                    lineHeight: 1.4,
                    paddingTop: "0.75rem",
                    paddingBottom: "0.1rem",
                    overflow: "visible",
                  }}
                >
                  {item.tts}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <LearnLetterModal
        letter={active}
        mastered={active ? mastered.has(masteryKey(active.letter)) : false}
        onClose={() => setActive(null)}
        onLearnt={markLearnt}
      />
    </div>
  );
}

function LearnLetterModal({
  letter,
  mastered,
  onClose,
  onLearnt,
}: {
  letter: QaidaLetter | null;
  mastered: boolean;
  onClose: () => void;
  onLearnt: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  useEffect(() => setMounted(true), []);

  const initialMasteredRef = useRef(false);
  const letterIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (letter && letterIdRef.current !== letter.letter) {
      initialMasteredRef.current = mastered;
      letterIdRef.current = letter.letter;
    }
  }, [letter, mastered]);
  useEffect(() => {
    if (!letter) return;
    if (mastered && !initialMasteredRef.current) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 1500);
      initialMasteredRef.current = true;
      return () => clearTimeout(t);
    }
  }, [mastered, letter]);

  useEffect(() => {
    if (!letter) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [letter]);

  if (!letter || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Learn the letter ${letter.name}`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl text-center p-5 sm:p-7"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            color: "#3D3548",
          }}
        >
          <X size={18} />
        </button>

        <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-2">
                    <span
            className="font-urdu text-sm"
            style={{ lineHeight: 1.8, display: "inline-block" }}
          >
            قاعدہ
          </span>
        </div>

        <div
          className="font-arabic select-none mt-2 mb-3 flex items-center justify-center"
          style={{
            color: letter.color,
            fontSize: "clamp(4.5rem, 16vh, 6.5rem)",
            fontWeight: 900,
            lineHeight: 1.7,
            paddingTop: "0.5rem",
            paddingBottom: "0.5rem",
            textShadow: "0 6px 18px rgba(0,0,0,0.08)",
          }}
        >
          {letter.letter}
        </div>

        {mastered && (
          <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">
            <Check size={10} /> Learnt
          </div>
        )}

        {/* Urdu transliteration of the letter name. Romanised "Jeem"
            / "Alif" labels removed — Islamic content reads cleaner
            without anglicisation. */}
        <div
          className="font-urdu text-[#3D3548] font-black text-xl sm:text-2xl mb-4"
          style={{ lineHeight: 1.6 }}
        >
          {letter.tts}
        </div>

        <button
          onClick={onLearnt}
          className="inline-flex items-center justify-center gap-2 w-full bg-[#0F766E] hover:bg-[#115E59] text-white px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all"
        >
          {mastered ? (
            <>
              <ArrowRight size={16} /> Next letter
            </>
          ) : (
            <>
              <Check size={16} /> I learnt this!
            </>
          )}
        </button>

        <ConfettiBurst trigger={showConfetti} />

        <Link
          href="/child/learn/islamic"
          className="mt-3 inline-flex items-center justify-center gap-1.5 text-[10px] font-bold text-[#707070] hover:text-[#0F766E]"
        >
          <Home size={11} /> Back to Islamic Studies
        </Link>
      </div>
    </div>,
    document.body,
  );
}
