/**
 * v6.7 — compact star-count formatter.
 *
 * Caps every rendered balance at 3 chars + an optional "k" suffix so
 * the HUD chips (inline + floating) never grow wide enough to shove
 * neighbouring header chrome around.
 *
 *   0..999      → "0" .. "999"            (raw, no suffix)
 *   1000..9999  → "1.2k"                  (one decimal)
 *   10000+      → "12k"                   (no decimal, rounded)
 *   100000+     → "120k"
 *   1000000+    → "1m"                    (Pakistani parents who farm
 *                                          the streak gift will love
 *                                          us if this ever fires)
 *
 * Pair with `min-width: 2.25rem` on the consuming span so 1-digit
 * counts pad the same width as 3-digit counts — the chip is then a
 * fixed pill instead of a slippery one.
 */

export function formatStars(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "0";
  if (n < 1000) return String(Math.floor(n));
  if (n < 10_000) return `${(n / 1000).toFixed(1)}k`;
  if (n < 1_000_000) return `${Math.floor(n / 1000)}k`;
  return `${Math.floor(n / 1_000_000)}m`;
}
