import type { VocabTopic } from "./types";

/**
 * Family (gharana) per §3.2.
 *
 * Calls out the Urdu kinship terms English doesn't have — chacha
 * (paternal uncle), mamu (maternal uncle), phupho (paternal aunt),
 * khala (maternal aunt) — because these are the words a Pakistani kid
 * uses every day and which generic "Family Vocabulary" decks miss.
 *
 * Each card carries an extra `ur.sentence` field with the relationship
 * explanation in Urdu script — e.g. "khala" → "ammi ki behn"
 * (mother's sister). FlashCardDeck shows an extra اردو button that
 * speaks this via the Urdu TTS proxy so the kid hears the relationship
 * in their parents' language. This is the cultural anchor that makes
 * the Family deck feel like it belongs to a Pakistani household.
 */
export const FAMILY: VocabTopic = {
  id: "family",
  title: "Family",
  desc: "Mama, Papa, chacha, khala!",
  icon: "👨‍👩‍👧‍👦",
  gradient: "linear-gradient(135deg, #14B8A6 0%, #5EEAD4 50%, #A7F3D0 100%)",
  solid: "#0F766E",
  items: [
    // Urdu sentences are intentionally written WITHOUT shadda/tashdid
    // (ّ) — the Google Translate Urdu TTS voice over-pronounces doubled
    // consonants when shadda is present, producing an unnatural "AB-bu"
    // or "AM-mi" stutter. Colloquial Pakistani Urdu drops shaddas in
    // everyday writing anyway, so this matches how a parent would type
    // these words. The doubling is preserved acoustically by the
    // engine's own knowledge of these common kinship terms.
    {
      id: "mother",
      en: "Mother",
      emoji: "👩",
      color: "#DB2777",
      sentence: "I love my mother.",
      ur: { word: "ماں", sentence: "امی جان" },
    },
    {
      id: "father",
      en: "Father",
      emoji: "👨",
      color: "#1D4ED8",
      sentence: "My father reads stories to me.",
      ur: { word: "باپ", sentence: "ابو جان" },
    },
    {
      id: "brother",
      en: "Brother",
      emoji: "👦",
      color: "#0E7490",
      sentence: "My brother plays with me.",
      ur: { word: "بھائی", sentence: "بھائی جان" },
    },
    {
      id: "sister",
      en: "Sister",
      emoji: "👧",
      color: "#DB2777",
      sentence: "My sister shares her toys.",
      ur: { word: "بہن", sentence: "بہن" },
    },
    {
      id: "baby",
      en: "Baby",
      emoji: "👶",
      color: "#EA580C",
      sentence: "The baby sleeps in a cradle.",
      // "ننھا بچہ" (nanha bacha) is the natural phrase but Google
      // Translate's Urdu TTS mangles the do-chashmi he (ھ) — it came
      // out as "nancha bacha" / "nanhu bacha". "پیارا بچہ" (pyaara
      // bacha = lovely baby) means the same in everyday Pakistani
      // Urdu and uses only letters the engine pronounces cleanly.
      ur: { word: "بچہ", sentence: "پیارا بچہ" },
    },
    {
      id: "grandma",
      en: "Grandma",
      emoji: "👵",
      color: "#7C3AED",
      sentence: "Grandma tells the best stories.",
      ur: { word: "دادی یا نانی", sentence: "امی کی امی، یا ابو کی امی" },
    },
    {
      id: "grandpa",
      en: "Grandpa",
      emoji: "👴",
      color: "#475569",
      sentence: "Grandpa walks with a stick.",
      ur: { word: "دادا یا نانا", sentence: "امی کے ابو، یا ابو کے ابو" },
    },
    {
      id: "chacha",
      en: "Chacha",
      emoji: "🧔",
      color: "#1D4ED8",
      sentence: "Chacha is my father's brother.",
      ur: { word: "چچا", sentence: "ابو کا بھائی" },
    },
    {
      id: "mamu",
      en: "Mamu",
      emoji: "🧑",
      color: "#0E7490",
      sentence: "Mamu is my mother's brother.",
      ur: { word: "ماموں", sentence: "امی کا بھائی" },
    },
    {
      id: "khala",
      en: "Khala",
      emoji: "👩‍🦰",
      color: "#DB2777",
      sentence: "Khala is my mother's sister.",
      ur: { word: "خالہ", sentence: "امی کی بہن" },
    },
    {
      id: "phupho",
      en: "Phupho",
      emoji: "👩‍🦱",
      color: "#A21CAF",
      sentence: "Phupho is my father's sister.",
      ur: { word: "پھوپھو", sentence: "ابو کی بہن" },
    },
  ],
};
