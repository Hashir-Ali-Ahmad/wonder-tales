/**
 * Thumbnail generators for books and cartoons.
 * - Books: Pollinations.AI illustration prompts (free, no API key)
 * - Cartoons: YouTube's maxresdefault thumbnail from video ID
 */

export function getBookCoverUrl(book: {
  title: string;
  topic?: string;
  language?: string;
  coverImgUrl?: string;
}): string {
  // If admin uploaded a cover, use it.
  if (book.coverImgUrl) return book.coverImgUrl;

  // Generate via Pollinations.AI based on title + topic.
  const stylePrompt = book.language === "urdu"
    ? `children's book cover illustration, ${book.topic || "story"}, bright colors, cute, no text`
    : `children's book cover illustration, ${book.title}, ${book.topic || ""}, bright watercolor, cute, safe for kids, no text, whimsical`;

  const prompt = encodeURIComponent(stylePrompt.trim());
  // Deterministic seed from title so the same book always gets the same cover.
  const seed = hashString(book.title);
  return `https://image.pollinations.ai/prompt/${prompt}?width=400&height=400&nologo=true&seed=${seed}`;
}

/**
 * Extract YouTube video ID from various URL formats.
 */
export function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];
  for (const p of patterns) {
    const match = url.match(p);
    if (match) return match[1];
  }
  return null;
}

/**
 * YouTube CDN thumbnail for a cartoon's video URL.
 * Falls back to a Pollinations-generated image for non-YouTube URLs.
 */
export function getCartoonThumbnailUrl(cartoon: {
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  category?: string;
}): string {
  if (cartoon.thumbnailUrl) return cartoon.thumbnailUrl;

  const ytId = getYouTubeId(cartoon.videoUrl);
  if (ytId) {
    // maxresdefault first, falls back to hqdefault if not available.
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }

  // Non-YouTube: generate via Pollinations.
  const prompt = encodeURIComponent(
    `cartoon thumbnail, ${cartoon.category || "educational"}, ${cartoon.title}, bright colors, kids show style, no text`
  );
  const seed = hashString(cartoon.title);
  return `https://image.pollinations.ai/prompt/${prompt}?width=400&height=225&nologo=true&seed=${seed}`;
}

/**
 * Simple deterministic string hash for Pollinations seed.
 */
function hashString(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 1000000;
}
