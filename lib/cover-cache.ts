/**
 * Server-side book-cover cache.
 *
 * Why this exists: previously every page view called Pollinations.AI from
 * the browser via next/image. That was slow (5–30s on first generation),
 * unreliable (the free service rejects some prompts and times out at
 * peak load), and leaked book titles to a third-party CDN on every
 * view. About a third of our books were rendering as blank cards.
 *
 * What this does:
 *   1. Fetches a generated cover from Pollinations server-side once.
 *   2. Encodes the result as a base64 data: URL and persists it on the
 *      book document. Subsequent reads serve straight from MongoDB.
 *   3. Exposes a fire-and-forget `ensureCoverFor(bookId)` so callers
 *      (admin POST, child library GET) can lazily backfill without
 *      blocking their own response.
 *
 * Storage cost: a 400×400 Pollinations JPG is ~30–80 KB; we accept
 * doc growth of ~50 KB per book in exchange for predictable rendering.
 */

import Book from "@/models/Book";

interface BookForCover {
  title: string;
  topic?: string;
  language?: string;
}

const POLLINATIONS_TIMEOUT_MS = 30_000;
// Anything smaller than this is almost certainly an HTML error page
// rather than a real image — Pollinations sometimes returns ~400 byte
// JSON when its safety filter rejects a prompt.
const MIN_VALID_BYTES = 1500;

function buildPrompt(book: BookForCover): string {
  return book.language === "urdu"
    ? `children's book cover illustration, ${book.topic || "story"}, bright colors, cute, no text`
    : `children's book cover illustration, ${book.title}, ${book.topic || ""}, bright watercolor, cute, safe for kids, no text, whimsical`;
}

function hashString(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 1000000;
}

export function buildPollinationsUrl(book: BookForCover): string {
  const prompt = encodeURIComponent(buildPrompt(book).trim());
  const seed = hashString(book.title);
  return `https://image.pollinations.ai/prompt/${prompt}?width=400&height=400&nologo=true&seed=${seed}`;
}

/**
 * Fetches a generated cover from Pollinations and returns a data: URL
 * ready to store in `coverImgUrl`. Returns null on timeout, network
 * error, suspicious response size, or any non-2xx — caller treats
 * null as "try again later" and leaves the book without a cover so
 * the UI fallback (gradient + emoji) renders instead.
 */
export async function fetchAndEncodeCover(
  book: BookForCover,
): Promise<string | null> {
  const url = buildPollinationsUrl(book);
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    POLLINATIONS_TIMEOUT_MS,
  );
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < MIN_VALID_BYTES) return null;
    const mime = res.headers.get("content-type") || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    const base64 = Buffer.from(buf).toString("base64");
    return `data:${mime};base64,${base64}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Best-effort backfill of one book's cover. No-op if the book already
 * has one (idempotent). Designed to be called fire-and-forget — never
 * throws, returns void.
 */
export async function ensureCoverFor(bookId: string): Promise<void> {
  try {
    const book = (await Book.findById(bookId)
      .select("title topic language coverImgUrl")
      .lean()) as {
      title?: string;
      topic?: string;
      language?: string;
      coverImgUrl?: string;
    } | null;
    if (!book || !book.title || book.coverImgUrl) return;
    const dataUrl = await fetchAndEncodeCover({
      title: book.title,
      topic: book.topic,
      language: book.language,
    });
    if (!dataUrl) return;
    // Conditional update — only set if still missing. Prevents a slow
    // generation from clobbering a cover that landed via a parallel
    // request (e.g. admin manually pasted one).
    await Book.updateOne(
      { _id: bookId, $or: [{ coverImgUrl: null }, { coverImgUrl: "" }, { coverImgUrl: { $exists: false } }] },
      { $set: { coverImgUrl: dataUrl } },
    );
  } catch {
    // Best-effort — never let a stuck Pollinations call surface to
    // the response of an unrelated request.
  }
}
