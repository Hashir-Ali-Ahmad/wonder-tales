/**
 * Urdu / Eastern-Arabic numeral helpers.
 *
 * Pakistani Urdu uses the Eastern-Arabic digit set (۰۱۲۳۴۵۶۷۸۹) — these are
 * the digits a kid sees on a printed Urdu Qaida, an Islamabad shop sign,
 * or the price tag in their grandma's bazaar. Mixing Western digits into
 * an otherwise Urdu page (e.g. "صفحہ 3 از 7") feels half-translated and
 * breaks the immersion the §0 cultural-identity pillar asks for.
 *
 * Helpers:
 *   - URDU_DIGITS         — the ten code-points, indexed 0-9
 *   - toUrduNumerals(s)   — translate every Western digit in `s` to its
 *                           Urdu counterpart, leaving every other character
 *                           untouched (handy for "Page X of Y"-style
 *                           strings where the surrounding word is already
 *                           Urdu).
 *   - urduNumber(n)       — shortcut for a numeric value.
 *
 * Intentionally tiny — no Intl.NumberFormat, no locale plumbing. The kid
 * pages need plain rendered glyphs, and Intl support for the `ur-PK-u-nu-arabext`
 * locale is patchy across Android WebView versions we ship to.
 */

export const URDU_DIGITS = [
  "۰",
  "۱",
  "۲",
  "۳",
  "۴",
  "۵",
  "۶",
  "۷",
  "۸",
  "۹",
] as const;

const WESTERN_DIGIT_RE = /[0-9]/g;

export function toUrduNumerals(input: string | number): string {
  return String(input).replace(WESTERN_DIGIT_RE, (d) => URDU_DIGITS[Number(d)]);
}

export function urduNumber(n: number): string {
  return toUrduNumerals(n);
}
