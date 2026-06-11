/**
 * Locale-aware date/time formatting helpers.
 *
 * `toLocaleDateString()` with no args uses the runtime's default
 * locale — which on a Node.js server defaults to "en-US" (M/D/YYYY).
 * Parents in Pakistan expect DD/MM/YYYY and the discrepancy between
 * server-rendered + client-rendered dates also causes hydration
 * mismatch warnings. Pinning to a single locale fixes both.
 *
 * "en-GB" is the closest match to Pakistani convention (DD/MM/YYYY,
 * 24-hour optional, no comma weirdness) without dragging in a heavy
 * Intl polyfill. The full Pakistani locale "en-PK" is also valid on
 * modern V8 / browser runtimes but isn't universally supported; we
 * fall back to "en-GB" as a defensive choice.
 */

const FALLBACK_LOCALE = "en-GB";

function safeLocale(preferred?: string): string {
  if (!preferred) return FALLBACK_LOCALE;
  try {
    // Probe — Intl will throw on an unrecognised locale.
    new Intl.DateTimeFormat(preferred);
    return preferred;
  } catch {
    return FALLBACK_LOCALE;
  }
}

/** "25/05/2026" — short date for tables, lists, metadata. */
export function formatShortDate(
  input: string | number | Date | undefined | null,
  locale?: string,
): string {
  if (!input) return "—";
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(safeLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** "25 May 2026" — readable date for headings, single-item screens. */
export function formatLongDate(
  input: string | number | Date | undefined | null,
  locale?: string,
): string {
  if (!input) return "—";
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(safeLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "25 May 2026, 14:30" — date + time for activity feeds, logs. */
export function formatDateTime(
  input: string | number | Date | undefined | null,
  locale?: string,
): string {
  if (!input) return "—";
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString(safeLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
