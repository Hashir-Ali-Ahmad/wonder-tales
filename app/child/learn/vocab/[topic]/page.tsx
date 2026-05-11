"use client";

import { useRef, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { BookOpen, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import FlashCardDeck from "@/components/learn/FlashCardDeck";
import VocabMatchGame from "@/components/learn/VocabMatchGame";
import { getTopic, vocabItemKey } from "@/lib/learn/vocab";
import type { VocabItem } from "@/lib/learn/vocab/types";

type Stage = "flashcards" | "matching";

/**
 * Vocabulary topic page — §3.2 in profeature.md.
 *
 * Flow:
 *   1. flashcards stage  — kid scrolls through all items, hears each
 *      word + sentence. When they finish, the "Play Match Game" CTA
 *      fires onFinish → swap stage to "matching".
 *   2. matching stage    — 8-question round (or all items if topic has
 *      < 8). Each first-attempt-correct answer POSTs to
 *      /api/child/progress with type=`vocab_<topic>`, itemId=`<id>`.
 *      The existing endpoint dedupes per-day, pushes to learningHistory,
 *      runs the badge engine. Zero new server code.
 *
 * Design choice: the page handles stage transitions, but FlashCardDeck
 * and VocabMatchGame don't know about each other — they only know
 * what to do on finish. Keeps either reusable for future modes
 * (spelling, sentence-completion in v3).
 */
export default function VocabTopicPage() {
  const params = useParams<{ topic: string }>();
  const maybeTopic = getTopic(params.topic);
  const [stage, setStage] = useState<Stage>("flashcards");
  // Track which item ids we've already POSTed for this session so a
  // kid replaying immediately doesn't re-fire the same network calls
  // (the API would dedupe them anyway, but this saves the round trip).
  const postedRef = useRef<Set<string>>(new Set());

  if (!maybeTopic) notFound();
  // Narrowing through notFound() (returns never) doesn't propagate into
  // the inner closures TS analyses below, so we re-bind to a non-null
  // const here. Same outcome, cleaner inference.
  const topic = maybeTopic;

  function logProgress(item: VocabItem, correct: boolean) {
    if (!correct) return; // Only log first-try correct — same rule as phonics.
    const key = vocabItemKey(topic.id, item.id);
    if (postedRef.current.has(key)) return;
    postedRef.current.add(key);
    fetch("/api/child/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        xp: 5,
        type: `vocab_${topic.id}`,
        itemId: key,
      }),
    }).catch(() => {});
  }

  return (
    // 100vh layout — no internal scroll. Matches the free-draw page
    // pattern: outer is h-full overflow-hidden flex column, header +
    // tabs are flex-shrink-0, content stretches into flex-1 and the
    // FlashCardDeck / VocabMatchGame both opt into max-h-full scaling.
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-4 md:p-6 flex flex-col gap-2 sm:gap-3">
      <div className="flex-shrink-0 max-w-3xl w-full mx-auto">
        <PageHeader
          backHref="/child/learn"
          title={topic.title}
          subtitle={
            stage === "flashcards"
              ? "Tap Listen, then go through each word"
              : "Match the word to its picture!"
          }
          icon={<span className="text-2xl sm:text-3xl">{topic.icon}</span>}
        />
      </div>

      {/* Stage tabs — tappable so a kid can re-enter flashcards
          mid-match if they want to review. Lose round progress on the
          swap, that's fine — the round is bite-sized. */}
      <div className="flex-shrink-0 flex justify-center sm:justify-start max-w-3xl w-full mx-auto">
        <div className="inline-flex items-center gap-1 bg-[#F4ECDA]/70 p-1 rounded-2xl border border-[#F4ECDA] backdrop-blur-sm">
          {(
            [
              { key: "flashcards" as const, label: "1. Learn", icon: BookOpen },
              { key: "matching" as const, label: "2. Match", icon: Sparkles },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const isActive = stage === key;
            return (
              <button
                key={key}
                onClick={() => setStage(key)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm tracking-wide transition-all ${
                  isActive
                    ? "bg-white text-[#3D3548] shadow-sm"
                    : "text-[#707070] hover:bg-white/60"
                }`}
                aria-pressed={isActive}
              >
                <Icon size={14} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 max-w-3xl w-full mx-auto flex items-center justify-center overflow-hidden">
        {stage === "flashcards" ? (
          <FlashCardDeck
            items={topic.items}
            themeColor={topic.solid}
            onFinish={() => setStage("matching")}
          />
        ) : (
          <VocabMatchGame
            items={topic.items}
            themeColor={topic.solid}
            onAnswer={logProgress}
          />
        )}
      </div>
    </div>
  );
}
