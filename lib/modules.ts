/**
 * Learning module catalog — the single source of truth for which
 * `/child/learn/*` module is Free vs Pro.
 *
 * Design principle (see freeVSpro.md §2): every category has a free
 * sample so a family can prove the app works in their language and
 * culture. Depth is Pro.
 *
 * Slugs mirror the folder structure under app/child/learn/. When you
 * add a new learning route, add its entry here in the same commit —
 * otherwise `isModuleUnlocked()` treats the slug as unknown and denies
 * access.
 *
 * Category root pages (e.g. `learn/math`) are intentionally kept free
 * so that the module grid itself is browsable — each locked module
 * card shows an <UpgradeLock> badge, which is the primary upgrade
 * driver.
 */

export type ModuleTier = "free" | "pro";

export type ModuleCategory =
  | "english"
  | "urdu"
  | "math"
  | "islamic"
  | "pakistan"
  | "science"
  | "general"; // catalog roots, misc games, drawing, vocab

export interface ModuleMeta {
  tier: ModuleTier;
  category: ModuleCategory;
  /** Human-readable title shown in UpgradeLock overlays. */
  title: string;
}

/**
 * Mapping from `/child/learn/<slug>` to tier metadata.
 * NOT a Record<AllSlugs, …> because it's easier to keep in sync as new
 * routes land; runtime lookups treat missing entries as "unknown, deny".
 */
export const MODULES: Record<string, ModuleMeta> = {
  // ---------- Category roots + misc general (always free) ----------
  "learn":                   { tier: "free", category: "general", title: "Learning Area" },
  "learn/case-match":        { tier: "free", category: "general", title: "Case Match" },
  "learn/colors-shapes":     { tier: "free", category: "general", title: "Colors & Shapes" },
  "learn/confusables":       { tier: "free", category: "general", title: "Confusables" },
  "learn/free-draw":         { tier: "free", category: "general", title: "Free Draw" },
  "learn/numbers":           { tier: "free", category: "general", title: "Numbers 1-100" },
  "learn/phonics":           { tier: "free", category: "general", title: "Phonics" },
  "learn/trace-test":        { tier: "free", category: "general", title: "Tracing Practice" },
  "learn/vocab":             { tier: "free", category: "general", title: "Vocabulary" },

  // ---------- English + Urdu alphabets (free) ----------
  "learn/alphabets/english": { tier: "free", category: "english", title: "English Alphabets" },
  "learn/alphabets/urdu":    { tier: "free", category: "urdu",    title: "Urdu Alphabets" },

  // ---------- Reading English ----------
  "learn/reading":                    { tier: "free", category: "english", title: "Reading" },
  "learn/reading/english":            { tier: "free", category: "english", title: "English Reading" },
  "learn/reading/english/sight":      { tier: "free", category: "english", title: "Sight Words" },
  "learn/reading/english/blend":      { tier: "free", category: "english", title: "Blending" },
  "learn/reading/english/builder":    { tier: "pro",  category: "english", title: "Word Builder" },
  "learn/reading/english/families":   { tier: "pro",  category: "english", title: "Word Families" },
  "learn/reading/english/sentence":   { tier: "pro",  category: "english", title: "Sentence Practice" },
  "learn/reading/english/stories":    { tier: "pro",  category: "english", title: "Reading Stories" },
  "learn/reading/english/blanks":     { tier: "pro",  category: "english", title: "Fill in the Blanks" },

  // ---------- Reading Urdu ----------
  "learn/reading/urdu":            { tier: "free", category: "urdu", title: "Urdu Reading" },
  "learn/reading/urdu/sight":      { tier: "free", category: "urdu", title: "Urdu Sight Words" },
  "learn/reading/urdu/blend":      { tier: "free", category: "urdu", title: "Urdu Blending" },
  "learn/reading/urdu/builder":    { tier: "pro",  category: "urdu", title: "Urdu Word Builder" },
  "learn/reading/urdu/families":   { tier: "pro",  category: "urdu", title: "Urdu Word Families" },
  "learn/reading/urdu/sentence":   { tier: "pro",  category: "urdu", title: "Urdu Sentence Practice" },
  "learn/reading/urdu/stories":    { tier: "pro",  category: "urdu", title: "Urdu Reading Stories" },
  "learn/reading/urdu/blanks":     { tier: "pro",  category: "urdu", title: "Urdu Fill in the Blanks" },

  // ---------- Math ----------
  "learn/math":                { tier: "free", category: "math", title: "Math" },
  "learn/math/count":          { tier: "free", category: "math", title: "Counting" },
  "learn/math/add":            { tier: "free", category: "math", title: "Addition" },
  "learn/math/subtract":       { tier: "free", category: "math", title: "Subtraction" },
  "learn/math/compare":        { tier: "free", category: "math", title: "Compare" },
  "learn/math/clock":          { tier: "pro",  category: "math", title: "Clock & Time" },
  "learn/math/fractions":      { tier: "pro",  category: "math", title: "Fractions" },
  "learn/math/money":          { tier: "pro",  category: "math", title: "Money" },
  "learn/math/number-line":    { tier: "pro",  category: "math", title: "Number Line" },
  "learn/math/pahaday":        { tier: "pro",  category: "math", title: "Pahaday (Times Tables)" },
  "learn/math/place-value":    { tier: "pro",  category: "math", title: "Place Value" },
  "learn/math/skip-count":     { tier: "pro",  category: "math", title: "Skip Counting" },
  "learn/math/urdu-counting":  { tier: "pro",  category: "math", title: "Urdu Counting" },
  "learn/math/even-odd":       { tier: "pro",  category: "math", title: "Even & Odd" },

  // ---------- Islamic ----------
  "learn/islamic":                       { tier: "free", category: "islamic", title: "Islamic Studies" },
  "learn/islamic/kalimas":               { tier: "free", category: "islamic", title: "Kalimas" },
  "learn/islamic/duas":                  { tier: "free", category: "islamic", title: "Daily Duas" },
  "learn/islamic/iman-arkan":            { tier: "free", category: "islamic", title: "Iman ke Arkan" },
  "learn/islamic/prophets":              { tier: "pro",  category: "islamic", title: "Prophets" },
  "learn/islamic/salah":                 { tier: "pro",  category: "islamic", title: "Salah" },
  "learn/islamic/tajweed":               { tier: "pro",  category: "islamic", title: "Tajweed" },
  "learn/islamic/wudu":                  { tier: "pro",  category: "islamic", title: "Wudu" },
  "learn/islamic/halal-haram":           { tier: "pro",  category: "islamic", title: "Halal & Haram" },
  "learn/islamic/hadith":                { tier: "pro",  category: "islamic", title: "Hadith" },
  "learn/islamic/asma-ul-husna":         { tier: "pro",  category: "islamic", title: "Asma-ul-Husna" },
  "learn/islamic/akhlaq-adab":           { tier: "pro",  category: "islamic", title: "Akhlaq & Adab" },
  "learn/islamic/namaz-recitations":     { tier: "pro",  category: "islamic", title: "Namaz Recitations" },
  "learn/islamic/qaida":                 { tier: "pro",  category: "islamic", title: "Qaida" },
  "learn/islamic/foundations":           { tier: "pro",  category: "islamic", title: "Foundations" },
  "learn/islamic/surahs":                { tier: "pro",  category: "islamic", title: "Surahs" },

  // ---------- Pakistan ----------
  "learn/pakistan":                { tier: "free", category: "pakistan", title: "Pakistan Studies" },
  "learn/pakistan/flag":           { tier: "free", category: "pakistan", title: "The Flag" },
  "learn/pakistan/symbols":        { tier: "free", category: "pakistan", title: "National Symbols" },
  "learn/pakistan/heroes":         { tier: "pro",  category: "pakistan", title: "National Heroes" },
  "learn/pakistan/provinces":      { tier: "pro",  category: "pakistan", title: "Provinces" },
  "learn/pakistan/cities":         { tier: "pro",  category: "pakistan", title: "Cities" },
  "learn/pakistan/currency":       { tier: "pro",  category: "pakistan", title: "Currency" },
  "learn/pakistan/independence":   { tier: "pro",  category: "pakistan", title: "Independence" },
  "learn/pakistan/naghmay":        { tier: "pro",  category: "pakistan", title: "Naghmay" },

  // ---------- Science ----------
  "learn/science":          { tier: "free", category: "science", title: "Science" },
  "learn/science/animals":  { tier: "free", category: "science", title: "Animals" },
  "learn/science/body":     { tier: "free", category: "science", title: "The Human Body" },
  "learn/science/plants":   { tier: "pro",  category: "science", title: "Plants" },
  "learn/science/senses":   { tier: "pro",  category: "science", title: "The Five Senses" },
  "learn/science/solar":    { tier: "pro",  category: "science", title: "The Solar System" },
  "learn/science/weather":  { tier: "pro",  category: "science", title: "Weather" },
};

/**
 * Look up module tier metadata. Returns null for unknown slugs — the
 * caller decides whether "unknown" means free (route doesn't need
 * gating) or deny (route is gated by default).
 */
export function getModuleMeta(slug: string): ModuleMeta | null {
  return MODULES[slug] ?? null;
}

/** Normalize a Next.js pathname into a catalog slug. */
export function pathToModuleSlug(pathname: string): string {
  // Strip leading /child/ and trailing slashes.
  return pathname.replace(/^\/child\//, "").replace(/\/+$/, "");
}
