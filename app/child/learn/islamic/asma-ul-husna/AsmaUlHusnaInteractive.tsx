"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Home,
  Lock,
  RefreshCcw,
  Sparkles,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  ASMA_TOTAL,
  STAGES,
  masteryKey,
  type AsmaName,
  type AsmaStage,
} from "@/lib/learn/islamic/asma-ul-husna";

/**
 * Asma-ul-Husna — the 99 Names of Allah, learn-by-recognition flow.
 *
 * Progressive unlock UX: 99 names split into 9 stages of 11. The kid
 * sees ONE stage at a time (so the 99-tile wall never overwhelms), and
 * the next stage unlocks automatically once every name in the current
 * stage is mastered. The 9 stage tabs above the grid show the journey
 * — current is highlighted, completed get a green check, locked are
 * dimmed.
 *
 * Mastery flows through the existing trace-attempt endpoint with the
 * `asma:{n}` key namespace (n = position 1..99 in the Tirmidhi list),
 * so the sticker book / grid / parent dashboard wiring lights up
 * identically to Qaida + Kalimas + Duas.
 *
 * **Content review pending** — Tirmidhi-list standard names with
 * Pakistani-school standard Urdu meanings per §15 risk note.
 */
// Renamed from default export → named AsmaUlHusnaInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function AsmaUlHusnaInteractive() {
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [stageIdx, setStageIdx] = useState(0);
  const [active, setActive] = useState<AsmaName | null>(null);
  const [stageDone, setStageDone] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const initialUnlockRef = useRef(false);
  const { recordCorrect } = useJuice();

  // Pull existing mastery on mount. The server returns
  // `masteredLetters` as the canonical Set across all modules; we
  // filter for `asma:` keys when computing per-stage / total counts.
  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setMastered(new Set<string>(data.masteredLetters || [])))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Compute which stages are unlocked. A stage is unlocked if stage 1
  // OR the previous stage is fully mastered. We resolve this lazily
  // from the mastery set on every render — no separate state to keep
  // in sync.
  const isStageUnlocked = useMemo(() => {
    return (i: number) => {
      if (i === 0) return true;
      const prev = STAGES[i - 1];
      return prev.names.every((n) => mastered.has(masteryKey(n.number)));
    };
  }, [mastered]);

  // On first load, auto-advance the kid to the first stage that isn't
  // fully mastered yet. This means re-entering the page from "Set 4 in
  // progress" doesn't dump them back at Set 1.
  useEffect(() => {
    if (loading || initialUnlockRef.current) return;
    initialUnlockRef.current = true;
    for (let i = 0; i < STAGES.length; i++) {
      const allMastered = STAGES[i].names.every((n) =>
        mastered.has(masteryKey(n.number)),
      );
      if (!allMastered) {
        setStageIdx(i);
        return;
      }
    }
    // Everything mastered — keep at last stage but show the grand
    // celebration once.
    setStageIdx(STAGES.length - 1);
    setAllDone(true);
  }, [loading, mastered]);

  const stage = STAGES[stageIdx];
  const stageMasteredCount = stage.names.filter((n) =>
    mastered.has(masteryKey(n.number)),
  ).length;
  const totalMasteredCount = STAGES.reduce(
    (acc, s) =>
      acc + s.names.filter((n) => mastered.has(masteryKey(n.number))).length,
    0,
  );
  const totalProgress = Math.round((totalMasteredCount / ASMA_TOTAL) * 100);

  function openName(item: AsmaName) {
    setActive(item);
  }

  async function markLearnt() {
    if (!active) return;
    playChime();
    recordCorrect({ color: stage.color });
    const key = masteryKey(active.number);
    // Optimistic local update — server is best-effort.
    setMastered((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ glyph: key, stars: 3, score: 100 }),
    }).catch(() => {});

    // Advance to the next un-mastered name in the current stage, OR
    // fire the stage-complete celebration if every name is done.
    setTimeout(() => advanceWithin(stage), 500);
  }

  function advanceWithin(s: AsmaStage) {
    if (!active) return;
    const idx = s.names.findIndex((n) => n.number === active.number);
    for (let i = idx + 1; i < s.names.length; i++) {
      if (!mastered.has(masteryKey(s.names[i].number))) {
        setActive(s.names[i]);
        return;
      }
    }
    // Check earlier names in case the kid skipped some.
    for (let i = 0; i < idx; i++) {
      if (!mastered.has(masteryKey(s.names[i].number))) {
        setActive(s.names[i]);
        return;
      }
    }
    // All 11 mastered → close modal and trigger stage celebration.
    setActive(null);
    const allStageMastered = s.names.every(
      (n) =>
        n.number === active.number ||
        mastered.has(masteryKey(n.number)),
    );
    if (allStageMastered) {
      playFanfare();
      setShowConfetti(true);
      setStageDone(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }

  function goToStage(i: number) {
    if (!isStageUnlocked(i)) return;
    setStageIdx(i);
    setStageDone(false);
  }

  function advanceStage() {
    setStageDone(false);
    if (stageIdx < STAGES.length - 1) {
      setStageIdx(stageIdx + 1);
    } else {
      // Last stage just completed = entire list complete.
      setAllDone(true);
    }
  }

  if (loading) {
    return (
      <div className="h-full bg-[#FFFDD0] flex items-center justify-center">
        <Sparkles className="text-[#0F766E] animate-pulse" size={48} />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          backHref="/child/learn/islamic"
          title="اسماء الحسنیٰ"
          subtitle={`${totalMasteredCount}/${ASMA_TOTAL} · ${totalProgress}%${totalProgress === 100 ? " · مکمل" : ""}`}
          rightSlot={<ComboMeter color={stage.color} />}
        />

        {/* Overall progress bar */}
        <div className="mt-4 mb-4 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${totalProgress}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #0F766E 100%)",
            }}
          />
        </div>

        {/* Stage tabs — 9 chips showing journey. Tap an unlocked stage
            to jump there; locked ones (prev incomplete) are dimmed and
            non-interactive. */}
        <div className="flex justify-center gap-1.5 sm:gap-2 mb-5 flex-wrap">
          {STAGES.map((s, i) => {
            const unlocked = isStageUnlocked(i);
            const complete = s.names.every((n) =>
              mastered.has(masteryKey(n.number)),
            );
            const current = i === stageIdx;
            return (
              <button
                key={s.stage}
                onClick={() => goToStage(i)}
                disabled={!unlocked}
                aria-label={`${s.titleEnglish} — ${unlocked ? "unlocked" : "locked"}`}
                className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center ${
                  unlocked ? "active:scale-90 hover:-translate-y-0.5" : "opacity-40 cursor-not-allowed"
                }`}
                style={{
                  background: current
                    ? s.gradient
                    : complete
                      ? s.color + "22"
                      : "white",
                  color: current ? "white" : s.color,
                  border: current
                    ? "2px solid white"
                    : complete
                      ? `2px solid ${s.color}`
                      : "2px solid rgba(0,0,0,0.08)",
                  textShadow: current ? "0 1px 2px rgba(0,0,0,0.3)" : "none",
                }}
              >
                {complete && !current ? (
                  <Check size={14} />
                ) : (
                  <span>{i + 1}</span>
                )}
                {!unlocked && (
                  <Lock
                    size={10}
                    className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 text-[#A0A0A0]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Stage header — Urdu title + per-stage progress */}
        <div className="text-center mb-4">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-black text-sm shadow-sm"
            style={{ background: stage.gradient, color: "white" }}
          >
            <Sparkles size={14} />
            <span
              className="font-urdu"
              style={{ lineHeight: 1.6, display: "inline-block" }}
            >
              {stage.titleUrdu}
            </span>
            <span className="opacity-90">
              · {stageMasteredCount}/{stage.names.length}
            </span>
          </div>
        </div>

        {/* Names grid — 11 names of the current stage. RTL so they
            read right-to-left like a printed Asma poster. */}
        <div
          dir="rtl"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 pb-6"
        >
          {stage.names.map((item) => {
            const isMastered = mastered.has(masteryKey(item.number));
            return (
              <button
                key={item.number}
                dir="ltr"
                onClick={() => openName(item)}
                className={`relative bg-white rounded-2xl shadow-sm p-3 sm:p-4 pt-4 pb-4 flex flex-col items-center justify-center gap-2 overflow-visible transition-all hover:-translate-y-1 active:scale-95 ${
                  isMastered
                    ? "border-2 border-green-400"
                    : "border-2 border-transparent hover:border-[#FFD93D]"
                }`}
                style={{ minHeight: "120px" }}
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
                  className="text-[10px] font-black uppercase tracking-widest"
                  style={{ color: stage.color }}
                >
                  {item.number}
                </span>
                {/* Arabic name — Amiri Naskh with full tashkeel. The
                    `inline-block + paddingTop` pattern reserves room
                    for the tashkeel marks above the line-box so they
                    never clip. */}
                <span
                  className="font-arabic font-bold text-center"
                  style={{
                    color: stage.color,
                    display: "inline-block",
                    fontSize: "clamp(1.4rem, 4vw, 1.9rem)",
                    lineHeight: 1.4,
                    paddingTop: "0.4rem",
                    paddingBottom: "0.1rem",
                    overflow: "visible",
                  }}
                >
                  {item.arabic}
                </span>
                <span
                  className="font-urdu text-xs sm:text-sm font-bold text-[#707070] text-center"
                  style={{
                    display: "inline-block",
                    lineHeight: 1.5,
                    paddingTop: "0.3rem",
                    paddingBottom: "0.1rem",
                    overflow: "visible",
                  }}
                >
                  {item.urduMeaning}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <LearnNameModal
        name={active}
        stage={stage}
        mastered={active ? mastered.has(masteryKey(active.number)) : false}
        onClose={() => setActive(null)}
        onLearnt={markLearnt}
      />

      {stageDone && !allDone && (
        <StageDoneModal
          stage={stage}
          onContinue={advanceStage}
          isLastStage={stageIdx === STAGES.length - 1}
        />
      )}
      {allDone && <AllDoneModal onClose={() => setAllDone(false)} />}

      <ConfettiBurst trigger={showConfetti} />
    </div>
  );
}

/* ─── Learn modal ──────────────────────────────────────────────── */

function LearnNameModal({
  name,
  stage,
  mastered,
  onClose,
  onLearnt,
}: {
  name: AsmaName | null;
  stage: AsmaStage;
  mastered: boolean;
  onClose: () => void;
  onLearnt: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Transient "just learnt" state — kicks in the moment the kid taps
  // "I learnt this!", clears when the modal switches to a new name.
  // Without this, parent's `mastered` flag flips to `true` immediately
  // and the button briefly renders "Next name" before the 500ms auto-
  // advance fires, which was the flash the user was seeing.
  const [justLearnt, setJustLearnt] = useState(false);
  useEffect(() => {
    setJustLearnt(false);
  }, [name?.number]);

  function handleLearnt() {
    if (!mastered) {
      // First-time learning: lock the celebration label until the
      // parent swaps in the next name (which resets justLearnt).
      setJustLearnt(true);
    }
    onLearnt();
  }

  useEffect(() => {
    if (!name) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [name]);

  if (!name || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Learn the name ${name.roman}`}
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
        className="relative w-full max-w-md rounded-3xl p-5 sm:p-7 pt-7 text-center"
        style={{
          background: "white",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        {/* Sticker-style X — sits at the top-right corner half outside
            the rounded frame, matching every other modal in the app. */}
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            zIndex: 30,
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

        {/* Coloured top strip matching the stage theme */}
        <div
          className="absolute top-0 left-0 right-0 h-2 rounded-t-3xl"
          style={{ background: stage.gradient }}
          aria-hidden
        />

        <div
          className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3"
          style={{ background: `${stage.color}15`, color: stage.color }}
        >
                    <span>Name #{name.number}</span>
        </div>

        {/* Big Arabic name — Amiri */}
        <div
          className="font-arabic font-bold mb-3"
          style={{
            color: stage.color,
            fontSize: "clamp(2.5rem, 8vh, 3.75rem)",
            lineHeight: 1.5,
            display: "inline-block",
            paddingTop: "0.5rem",
            paddingBottom: "0.25rem",
            overflow: "visible",
          }}
        >
          {name.arabic}
        </div>

        {/* Roman pronunciation */}
        <div className="text-base sm:text-lg font-black text-[#3D3548] mb-3">
          {name.roman}
        </div>

        {mastered && (
          <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3">
            <Check size={10} /> Mastered
          </div>
        )}

        {/* Urdu meaning */}
        <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-3">
          <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
            اردو معنی
          </div>
          <div
            className="font-urdu text-base sm:text-lg text-[#3D3548]"
            style={{ lineHeight: 1.9, direction: "rtl" }}
          >
            {name.urduMeaning}
          </div>
        </div>

        {/* English meaning */}
        <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-4">
          <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
            ENGLISH
          </div>
          <div className="text-sm sm:text-base font-bold text-[#3D3548]">
            {name.englishMeaning}
          </div>
        </div>

        {/* CTA — three visual states:
              1. Not mastered → "I learnt this!" in the stage colour.
              2. Just-learnt (transient 500ms) → green "Learnt!"
                 celebration; prevents the "Next name" flash during
                 the auto-advance window.
              3. Already mastered (modal opened on a green tile) →
                 pink "Next name" to navigate forward. */}
        <button
          onClick={handleLearnt}
          disabled={justLearnt}
          className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all"
          style={{
            background: justLearnt
              ? "#16A34A"
              : mastered
                ? "#E96479"
                : stage.color,
          }}
        >
          {justLearnt ? (
            <>
              <Check size={16} /> Learnt!
            </>
          ) : mastered ? (
            <>
              <ArrowRight size={16} /> Next name
            </>
          ) : (
            <>
              <Check size={16} /> I learnt this!
            </>
          )}
        </button>
      </div>
    </div>,
    document.body,
  );
}

/* ─── Stage-done celebration ───────────────────────────────────── */

function StageDoneModal({
  stage,
  onContinue,
  isLastStage,
}: {
  stage: AsmaStage;
  onContinue: () => void;
  isLastStage: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        className="relative w-full max-w-md rounded-3xl text-center p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <div className="flex flex-col items-center gap-2">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood="celebrating" size={104} />
          </div>
          <h2
            className="font-urdu font-black text-[#3D3548] mt-1"
            style={{ fontSize: "clamp(1.75rem, 5vh, 2.5rem)", lineHeight: 1.7 }}
          >
            ماشاء اللّٰہ
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You finished {stage.titleEnglish} of the 99 Names!
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
            ))}
          </div>
          {/* Column-stacked buttons + shared pink section-escape — same
              pattern as the rest of the app's done modals. */}
          <div className="flex flex-col gap-2 mt-5 w-full">
            {!isLastStage ? (
              <button
                onClick={onContinue}
                className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
                style={{ background: stage.color }}
              >
                <ArrowRight size={16} /> Continue to next set
              </button>
            ) : (
              <button
                onClick={onContinue}
                className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
                style={{ background: stage.color }}
              >
                <Sparkles size={16} /> See final celebration
              </button>
            )}
            <Link
              href="/child/learn/islamic"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <Home size={16} /> Back to Islamic Studies
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ─── Final all-99 celebration ─────────────────────────────────── */

function AllDoneModal({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.85)",
        zIndex: 9400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl text-center p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(255,217,61,0.18) 100%)",
          boxShadow: "0 28px 70px -14px rgba(15, 118, 110, 0.55)",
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

        <div className="flex flex-col items-center gap-2">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood="celebrating" size={120} />
          </div>
          <h2
            className="font-urdu font-black text-[#3D3548] mt-1"
            style={{ fontSize: "clamp(2rem, 6vh, 3rem)", lineHeight: 1.7 }}
          >
            ماشاء اللّٰہ
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070] max-w-xs">
            You learnt all 99 Beautiful Names of Allah. Say them often — Allah
            promised great reward to those who memorise them.
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3, 4, 5].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={26} />
            ))}
          </div>
          <div className="flex flex-col gap-2 mt-5 w-full">
            <button
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={16} /> Review the names
            </button>
            <Link
              href="/child/learn/islamic"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <Home size={16} /> Back to Islamic Studies
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
