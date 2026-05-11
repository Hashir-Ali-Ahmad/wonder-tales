/**
 * v2 vocabulary registry — single import point for all topic decks.
 *
 * Topic pages do `getTopic("animals")`; the Learning Hub iterates
 * `VOCAB_TOPICS` to render tiles. Adding a new topic = ship its data
 * file + add it to the array below. No DB migration, no schema work.
 */

import { ANIMALS } from "./animals";
import { FRUITS } from "./fruits";
import { VEGETABLES } from "./vegetables";
import { BODY } from "./body";
import { COLORS } from "./colors";
import { SHAPES } from "./shapes";
import { FAMILY } from "./family";
import type { VocabTopic, VocabTopicId } from "./types";

export const VOCAB_TOPICS: VocabTopic[] = [
  ANIMALS,
  FRUITS,
  VEGETABLES,
  COLORS,
  SHAPES,
  BODY,
  FAMILY,
];

const BY_ID: Record<string, VocabTopic> = Object.fromEntries(
  VOCAB_TOPICS.map((t) => [t.id, t]),
);

export function getTopic(id: string): VocabTopic | null {
  return BY_ID[id] ?? null;
}

/** All vocab item ids across all topics — used by progress lookups. */
export function allVocabIds(): string[] {
  return VOCAB_TOPICS.flatMap((t) => t.items.map((i) => `vocab:${t.id}:${i.id}`));
}

/** Build the canonical learningHistory itemId for a vocab item. */
export function vocabItemKey(topicId: VocabTopicId, itemId: string): string {
  return `vocab:${topicId}:${itemId}`;
}

export type { VocabTopic, VocabItem, VocabTopicId } from "./types";
