/**
 * Strip Arabic/Urdu diacritical marks and honorific symbols from text
 * before it is shown to a child reader. We do not edit the seed/source
 * content — parents/teachers may have entered them for accuracy — but
 * the small marks above words like "Allah" render as ambiguous specks
 * on the cream backgrounds, hurting legibility for early Urdu readers.
 *
 * Ranges stripped (all are combining marks or ligature presentation forms,
 * never base letters of Urdu words — so removing them leaves the word
 * itself intact, just without its decorative diacritics):
 *   - U+0610–U+061A : Arabic honorific signs
 *   - U+064B–U+065F : Tashkeel (fatha, kasra, damma, shadda, sukun…)
 *   - U+0670        : Superscript alef (dagger alef on "اللّٰہ")
 *   - U+06D6–U+06ED : Quranic annotation marks
 *   - U+FDF0–U+FDFF : Arabic ligature presentation forms (ﷺ ﷻ ﷲ …)
 *
 * Built via `new RegExp(...)` with explicit codepoints because writing
 * RTL character classes inline trips up editors and code review tools.
 */
const RANGES: Array<[number, number]> = [
  [0x0610, 0x061a],
  [0x064b, 0x065f],
  [0x0670, 0x0670],
  [0x06d6, 0x06ed],
  [0xfdf0, 0xfdff],
];

const STRIP_RE = new RegExp(
  "[" +
    RANGES.map(
      ([start, end]) =>
        "\\u" + start.toString(16).padStart(4, "0") +
        "-\\u" + end.toString(16).padStart(4, "0")
    ).join("") +
  "]",
  "g"
);

export function cleanArabic(text: string | undefined | null): string {
  if (!text) return "";
  return text.replace(STRIP_RE, "").replace(/\s{2,}/g, " ").trim();
}
