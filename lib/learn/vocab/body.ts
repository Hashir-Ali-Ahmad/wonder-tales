import type { VocabTopic } from "./types";

/**
 * Body parts (jism) — sir, aankh, haath, paon per §3.2.
 *
 * Emoji choice notes: face parts get the dedicated face-feature emoji
 * where one exists; arms/legs use the limb emojis. Hand and foot are
 * intentionally the back-of-hand and footprint variants because the
 * pointing-hand variants read as gestures, not anatomy.
 */
export const BODY: VocabTopic = {
  id: "body",
  title: "Body Parts",
  desc: "Eyes, ears, hands, feet!",
  icon: "👁️",
  gradient: "linear-gradient(135deg, #EC4899 0%, #F472B6 50%, #FB7185 100%)",
  solid: "#DB2777",
  items: [
    {
      id: "head",
      en: "Head",
      emoji: "👨",
      color: "#92400E",
      sentence: "I nod my head yes.",
    },
    {
      id: "eye",
      en: "Eye",
      emoji: "👁️",
      color: "#1D4ED8",
      sentence: "I see with my eyes.",
    },
    {
      id: "ear",
      en: "Ear",
      emoji: "👂",
      color: "#92400E",
      sentence: "I hear with my ears.",
    },
    {
      id: "nose",
      en: "Nose",
      emoji: "👃",
      color: "#A16207",
      sentence: "I smell with my nose.",
    },
    {
      id: "mouth",
      en: "Mouth",
      emoji: "👄",
      color: "#DC2626",
      sentence: "I eat with my mouth.",
    },
    {
      id: "tooth",
      en: "Tooth",
      emoji: "🦷",
      color: "#0E7490",
      sentence: "I brush my teeth every day.",
    },
    {
      id: "hand",
      en: "Hand",
      emoji: "✋",
      color: "#A16207",
      sentence: "I clap with my hands.",
    },
    {
      id: "foot",
      en: "Foot",
      emoji: "🦶",
      color: "#92400E",
      sentence: "I run with my feet.",
    },
    {
      id: "hair",
      en: "Hair",
      emoji: "💇",
      color: "#1F2937",
      sentence: "I comb my hair.",
    },
    {
      id: "tongue",
      en: "Tongue",
      emoji: "👅",
      color: "#DB2777",
      sentence: "I taste with my tongue.",
    },
  ],
};
