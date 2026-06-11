/**
 * Language-purity validator for LLM-generated content.
 *
 * Llama (and most multilingual LLMs) will happily leak Devanagari
 * characters or Hindi-transliterated words ("yaar", "achha", "bhai")
 * into English/Urdu output for Pakistani-family kids' content. The
 * prompts ask for "strictly Urdu/Arabic script" but the models drift
 * — especially under high temperature, with short prompts, or when
 * topic vocabulary leans Hindi-cultural.
 *
 * This module catches two kinds of leakage:
 *
 *   1. **Script mixing** — the wrong Unicode block appearing in the
 *      output. We can detect this with regex against character
 *      ranges. Cheap and reliable.
 *
 *   2. **Hinglish vocabulary** (Latin script, non-English words). The
 *      character regex can't see this — "achha hai yaar" is all Latin.
 *      We catch it with a tight blocklist of the most common Hinglish
 *      tokens. The list is short on purpose: false positives are
 *      worse than the occasional miss.
 */

const DEVANAGARI_RE = /[ऀ-ॿ\u{A8E0}-\u{A8FF}]/u;
const ARABIC_RE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/u;

/** Latin letter A-Z / a-z. */
const LATIN_LETTER_RE = /[A-Za-z]/;

/**
 * Hinglish vocabulary blocklist. Curated tight — only words that are
 * VERY unlikely to appear in standard English children's content AND
 * would not collide with real English words.
 *
 * Previous version blocked "the", "main", "hum", "are", "tha", "thi"
 * which are all legitimate English (or near-collisions of common
 * English) — every poem failed the validator because "the" is the
 * most-used word in English. False positives like that make the
 * feature worse than no validation at all; we now only block tokens
 * that have effectively zero English-children-content reason to
 * appear.
 *
 * Case-insensitive word-boundary match. Proper nouns ("Bhai" as a
 * character name) lower-case-collide with the blocklist — acceptable
 * trade for a kid-content app where the LLM shouldn't be naming
 * characters "Bhai" in an English poem anyway.
 */
const HINGLISH_BLOCKLIST = [
  // Discourse particles — unambiguous Hindi/Urdu
  "yaar", "yar", "yaaron",
  "achha", "acha", "accha", "achi",
  "thik", "theek",
  "bhai", "bhaiya", "bhayya",
  // Family-relation Hindi/Urdu words. These ARE valid Pakistani-family
  // vocabulary but if the kid generated an *English* poem they
  // shouldn't appear — the Urdu poem is the right place for them.
  "didi", "dadi", "nani", "dada", "nana",
  "ammi", "ammiji", "abbu", "abu",
  "bhabhi", "khala", "chacha", "chachi", "phuppo", "mamoo", "mama",
  // Discourse / question particles
  "matlab", "matlabi",
  "kya", "kyun", "kyon", "kaise", "kaisa", "kahan", "kahaan", "kab",
  // Pronouns / verbs that are pure Hindi/Urdu (no English collision)
  "tum", "mein", "tumhara", "tumhari", "humara", "hamari", "mera", "meri",
  "hain", "hoon", "hota", "hoti", "karna", "karta", "karti", "kiya",
  "nahi", "nahin", "haan",
  // Quantifiers
  "bahut", "thoda", "zara", "kuch",
  // Imperatives
  "chalo", "chalein", "chalega",
  // Interjections — kept "arre"/"arrey" but DROPPED "are" (English verb).
  "arre", "arrey",
  // Honorifics — kept the longer ones, dropped bare "ji" (too short / risky).
  "saab", "sahab", "saheb", "sahaba",
  // Greetings / sentiments
  "shukriya", "dhanyavad",
  "namaste", "namaskar",
  "pyaar", "pyar", "mohabbat",
  // Food words that should be in Urdu form on Urdu poems
  "roti", "paratha", "biryani", "subzi", "sabzi", "chai",
  "samosa", "samosay", "halwa", "kheer", "lassi", "pakora", "pakoray",
  // Common ad-hoc tokens
  "jaldi", "abhi", "phir", "ab",
];

const HINGLISH_RE = new RegExp(
  `\\b(${HINGLISH_BLOCKLIST.join("|")})\\b`,
  "i",
);

export type LanguageMode = "english" | "urdu";

export interface PurityResult {
  ok: boolean;
  /** Reason code, for prompt-retry handling. */
  reason?:
    | "devanagari_in_english"
    | "devanagari_in_urdu"
    | "arabic_in_english"
    | "latin_in_urdu"
    | "hinglish_in_english";
  /** First matching substring — useful for logging. */
  sample?: string;
}

/**
 * Validate that `text` contains only characters/vocab consistent with
 * `language`. Returns ok=true on pass; on fail returns a reason code
 * the caller can feed into a retry prompt.
 */
export function validateLanguagePurity(
  text: string,
  language: LanguageMode,
): PurityResult {
  if (!text || typeof text !== "string") return { ok: true };

  if (language === "english") {
    // Any Devanagari char → Hindi leaked in.
    const dv = text.match(DEVANAGARI_RE);
    if (dv) return { ok: false, reason: "devanagari_in_english", sample: dv[0] };
    // Any Arabic/Urdu char → wrong language.
    const ar = text.match(ARABIC_RE);
    if (ar) return { ok: false, reason: "arabic_in_english", sample: ar[0] };
    // Hinglish vocabulary.
    const hg = text.match(HINGLISH_RE);
    if (hg) return { ok: false, reason: "hinglish_in_english", sample: hg[0] };
    return { ok: true };
  }

  // Urdu.
  const dv = text.match(DEVANAGARI_RE);
  if (dv) return { ok: false, reason: "devanagari_in_urdu", sample: dv[0] };
  // We allow Latin digits and punctuation in Urdu (footnotes, dates).
  // But significant Latin word-content is a leak. Trigger when 4+
  // consecutive Latin letters appear — short codes ("PK", "AM") OK,
  // but "story" / "hello" / etc. trips the alarm.
  const latinRun = text.match(/[A-Za-z]{4,}/);
  if (latinRun) return { ok: false, reason: "latin_in_urdu", sample: latinRun[0] };

  return { ok: true };
}

/** True if the text has ANY Devanagari at all. Used in the strict-retry prompt. */
export function hasDevanagari(text: string): boolean {
  return DEVANAGARI_RE.test(text);
}

/** True if the text has ANY Arabic/Urdu script at all. */
export function hasArabicScript(text: string): boolean {
  return ARABIC_RE.test(text);
}

/** True if the text contains 4+ consecutive Latin letters (a real word). */
export function hasLatinWord(text: string): boolean {
  return LATIN_LETTER_RE.test(text) && /[A-Za-z]{4,}/.test(text);
}
