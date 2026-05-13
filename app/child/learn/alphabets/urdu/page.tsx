"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { speak } from "@/lib/speech-utils";
import gsap from "gsap";
import { Sparkles, Check, Volume2, X, ArrowRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";
import { URDU_LIST, type UrduLetter } from "@/lib/learn/letter-paths/urdu";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playChime, playFanfare } from "@/lib/sounds";

/**
 * Urdu alphabet — v2.5a "learn the letter" recognition flow.
 *
 * Tracing for Urdu requires hand-authored, stroke-order-correct
 * Nastaliq path data (commission queued v2.5b). For v2.5a we ship the
 * recognition pathway: kid sees the proper Nastaliq letter rendered
 * by the webfont, hears it spoken, sees the example word with emoji,
 * and taps "I learnt this!" to mark mastery. Mastery flows through
 * the same `/api/child/learn/trace-attempt` endpoint as English/numbers
 * (3-star credit) so every existing reward rail — sticker book, grid
 * green-checks, parent dashboard, badge engine — lights up identically.
 */
export default function UrduAlphabetPage() {
  const { data: session } = useSession();
  const [active, setActive] = useState<UrduLetter | null>(null);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setMastered(new Set<string>(data.masteredLetters || [])))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Grid entrance animation — once on first paint.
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

  function openLetter(item: UrduLetter) {
    setActive(item);
    // Speak the letter name + example word in Urdu. The proxy TTS
    // route (`/api/tts?lang=ur`) handles Urdu script correctly.
    speak(`${item.glyph} سے ${item.exampleWord}`, null, "ur");
    if (session?.user) {
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is learning Urdu letters",
        `Letter ${item.glyph} — ${item.exampleWord}`,
      );
    }
  }

  async function markLearnt() {
    if (!active) return;
    playChime();
    try {
      const res = await fetch("/api/child/learn/trace-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        // 3 stars + 100 score: recognition mode awards full mastery
        // credit on the FIRST acknowledgement. Tracing equivalents
        // require multiple stars; this lower bar reflects that v2.5a
        // is letter recognition, not penmanship.
        body: JSON.stringify({ glyph: active.glyph, stars: 3, score: 100 }),
      });
      const body = await res.json();
      if (body.masteredLetters) {
        setMastered(new Set<string>(body.masteredLetters));
      }
      if (body.justMastered) {
        playFanfare();
      }
    } catch {
      // Best-effort
    }
    // Advance to the next un-mastered letter automatically.
    setTimeout(advanceToNext, 600);
  }

  function advanceToNext() {
    if (!active) return;
    const idx = URDU_LIST.findIndex((l) => l.glyph === active.glyph);
    // First try the next un-mastered letter after current position;
    // fall back to closing the modal if everything from here on is
    // already learnt.
    for (let i = idx + 1; i < URDU_LIST.length; i++) {
      if (!mastered.has(URDU_LIST[i].glyph)) {
        const next = URDU_LIST[i];
        setActive(next);
        speak(`${next.glyph} سے ${next.exampleWord}`, null, "ur");
        return;
      }
    }
    setActive(null);
  }

  const masteredCount = URDU_LIST.filter((l) => mastered.has(l.glyph)).length;
  const total = URDU_LIST.length;
  const progress = Math.round((masteredCount / total) * 100);

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/learn"
          title="اردو حروف تہجی"
          subtitle={`${masteredCount}/${total} سیکھے · ${progress}%${
            progress === 100 ? " · مکمل! " : ""
          }`}
          icon={<Sparkles className="text-[#FFD93D]" />}
        />

        {/* Progress bar */}
        <div className="mt-4 mb-6 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
            }}
          />
        </div>

        {/* RTL flow so letters read right-to-left like a workbook;
            inner tiles stay LTR so the check badge sits in its
            familiar corner. */}
        <div
          ref={gridRef}
          dir="rtl"
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3 sm:gap-4"
        >
          {URDU_LIST.map((item) => {
            const isMastered = mastered.has(item.glyph);
            // Tile interior padding + `overflow-visible` guarantee
            // Nastaliq dots and tashkeel draw fully on every viewport —
            // earlier inline overflow on the inner spans alone wasn't
            // enough on the tightest 3-column mobile width.
            return (
              <button
                key={item.glyph}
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
                  className="text-2xl sm:text-3xl md:text-4xl font-black font-urdu"
                  style={{
                    color: item.color,
                    display: "inline-block",
                    lineHeight: 1.4,
                    paddingTop: "0.75rem",
                    paddingBottom: "0.1rem",
                    overflow: "visible",
                  }}
                >
                  {item.glyph}
                </span>
                {/* Example word — display:inline-block + ample paddingTop
                    keeps the tashkeel + 3-dot stacks (ش / ت / ث) inside
                    the visible span box across every grid breakpoint. */}
                <span
                  className="text-[11px] sm:text-xs font-bold text-[#707070] font-urdu whitespace-nowrap"
                  style={{
                    display: "inline-block",
                    lineHeight: 1.4,
                    paddingTop: "0.6rem",
                    paddingBottom: "0.1rem",
                    overflow: "visible",
                  }}
                >
                  {item.exampleWord}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <LearnLetterModal
        letter={active}
        mastered={active ? mastered.has(active.glyph) : false}
        onClose={() => setActive(null)}
        onLearnt={markLearnt}
      />
    </div>
  );
}

/**
 * Learn-the-letter modal. Big Nastaliq glyph (font-rendered, accurate),
 * example word, two listen buttons (letter + word), and a CTA pair:
 * "I learnt this!" (records mastery + advances) and "Next letter".
 *
 * Mounted via portal at z-9000 so it sits cleanly above the FinishBar
 * shelf (z-20) and dock (z-30).
 */
function LearnLetterModal({
  letter,
  mastered,
  onClose,
  onLearnt,
}: {
  letter: UrduLetter | null;
  mastered: boolean;
  onClose: () => void;
  onLearnt: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  useEffect(() => setMounted(true), []);

  // Confetti fires ONLY when the kid masters a letter that wasn't
  // mastered when the modal opened. Earlier we kept a single
  // `prevMasteredRef` which initialised to false — that caused a
  // false-positive confetti every time the modal opened on an
  // already-mastered letter (mastered=true, prev=false → looked like
  // a fresh mastery to the effect).
  //
  // Fix: snapshot the mastery state at the moment the modal opens
  // (when `letter` becomes non-null OR changes). Then confetti only
  // fires if `mastered` ends up `true` AND the snapshot was `false`.
  // The snapshot is updated to true after firing so the burst can't
  // repeat for the same letter.
  const initialMasteredRef = useRef(false);
  const letterIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (letter && letterIdRef.current !== letter.glyph) {
      // New letter just opened — snapshot its current mastery state.
      initialMasteredRef.current = mastered;
      letterIdRef.current = letter.glyph;
    }
  }, [letter, mastered]);
  useEffect(() => {
    if (!letter) return;
    if (mastered && !initialMasteredRef.current) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 1500);
      // Lock in so a state-update tick can't re-fire the burst.
      initialMasteredRef.current = true;
      return () => clearTimeout(t);
    }
  }, [mastered, letter]);

  // Body scroll lock while the modal is open.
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
      aria-label={`Learn the letter ${letter.glyph}`}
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
        {/* Close button */}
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

        {/* Header chip */}
        <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest mb-2">
          <Sparkles size={10} className="text-[#D9536C]" />
          Learn the letter
        </div>

        {/* Big Nastaliq letter — font-rendered. Sized to fit
            comfortably without clipping any part of the glyph:
            Nastaliq letters have dots ABOVE (ت ث ن ض ظ) AND BELOW
            (ب پ ٹ ج چ) the main body, plus long descenders (ج ل ر و
            ی ح). Earlier overflow:hidden clipped the dots of ب / پ /
            ج. Now: no clipping, modest fontSize (clamp 4-6 rem), and
            generous lineHeight 1.7 reserves room for both dot rows
            without bleed into the emoji row below. */}
        <div
          className="font-urdu select-none mt-2 mb-3 flex items-center justify-center"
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
          {letter.glyph}
        </div>

        {/* Mastered chip */}
        {mastered && (
          <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">
            <Check size={10} /> Mastered
          </div>
        )}

        {/* Example word + emoji — kept all-Urdu (no English romanised
            name in this modal; we're a Pakistani product, the Urdu
            speaks for itself). The example word + emoji sit together
            on a single line so the kid associates ج ↔ جہاز ✈️ visually. */}
        <div className="flex items-center justify-center gap-2 mb-4 px-2">
          <span className="text-3xl sm:text-4xl flex-shrink-0" aria-hidden>
            {letter.exampleEmoji}
          </span>
          <span
            className="font-urdu font-black"
            style={{
              color: letter.color,
              fontSize: "clamp(1.5rem, 6vw, 2rem)",
              lineHeight: 1.6,
              paddingBottom: "0.25rem",
            }}
          >
            {letter.exampleWord}
          </span>
        </div>

        {/* Listen buttons */}
        <div className="flex gap-2 justify-center mb-4 flex-wrap">
          <button
            onClick={() => speak(letter.glyph, null, "ur")}
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] text-[#3D3548] px-4 py-2 rounded-2xl font-black text-sm shadow-sm active:scale-95 hover:bg-[#F5C84B]"
            aria-label={`Listen to ${letter.glyph}`}
          >
            <Volume2 size={14} /> Letter
          </button>
          <button
            onClick={() => speak(letter.exampleWord, null, "ur")}
            className="inline-flex items-center gap-1.5 bg-white border border-[#E5E5E5] hover:border-[#D9536C] text-[#3D3548] px-4 py-2 rounded-2xl font-bold text-sm shadow-sm active:scale-95"
            aria-label={`Listen to ${letter.exampleWord}`}
          >
            <Volume2 size={14} /> Word
          </button>
        </div>

        {/* CTA — earn mastery */}
        <button
          onClick={onLearnt}
          className="inline-flex items-center justify-center gap-2 w-full bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all"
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

        {/* v2.5b promise — manages parent expectations. Tiny copy,
            footer-only. */}
        <p className="text-[10px] text-[#A0A0A0] mt-3">
          Urdu tracing with stroke-order practice is coming soon.
        </p>

        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>,
    document.body,
  );
}
