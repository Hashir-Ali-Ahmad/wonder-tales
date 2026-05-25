"use client";

import { useState } from "react";
import Image from "next/image";
import { getBookCoverUrl } from "@/lib/thumbnails";
import { cleanArabic } from "@/lib/clean-arabic";

interface BookForCover {
  _id?: string;
  title: string;
  topic?: string;
  language?: string;
  coverImgUrl?: string;
}

interface Props {
  book: BookForCover;
  topicEmoji?: string;
}

/**
 * Per-topic gradient palettes. Used by the placeholder fallback so a
 * book without a cached cover still gets a recognisable, branded card
 * instead of a blank rectangle. Colours come from the WonderTales
 * cream-coral palette so the placeholders blend with the rest of the
 * grid even when most books have real covers.
 */
const TOPIC_GRADIENT: Record<string, string> = {
  animals: "linear-gradient(135deg, #FFB347 0%, #FF7A8C 100%)",
  science: "linear-gradient(135deg, #6BCB77 0%, #4D96FF 100%)",
  adventure: "linear-gradient(135deg, #FFD93D 0%, #FF7A8C 100%)",
  moral: "linear-gradient(135deg, #FF7A8C 0%, #B84158 100%)",
  islamic: "linear-gradient(135deg, #6BCB77 0%, #4D96FF 100%)",
  nature: "linear-gradient(135deg, #95E1D3 0%, #6BCB77 100%)",
  default: "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
};

/**
 * Renders a book cover with a graceful fallback chain:
 *   1. Cached cover from MongoDB (data: URL or admin-pasted CDN link)
 *   2. Live Pollinations.AI URL (kept so freshly-created books render
 *      *something* before the background backfill finishes)
 *   3. Topic-themed gradient + emoji + first word of the title — used
 *      when the network fetch fails or Pollinations has filtered the
 *      prompt (a real and frequent failure for Islamic / Urdu books).
 *
 * Without (3) we'd be back to the blank-card UX the user reported.
 */
export default function BookCover({ book, topicEmoji = "📖" }: Props) {
  const [errored, setErrored] = useState(false);
  const url = getBookCoverUrl(book);
  const showPlaceholder = errored || !url;

  const displayTitle =
    book.language === "urdu" ? cleanArabic(book.title) : book.title;

  if (showPlaceholder) {
    return (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-4"
        style={{
          background:
            TOPIC_GRADIENT[book.topic || "default"] || TOPIC_GRADIENT.default,
        }}
        aria-label={displayTitle}
      >
        <div className="text-6xl drop-shadow-md mb-2" aria-hidden>
          {topicEmoji}
        </div>
        <div
          className={`text-lg font-black text-white drop-shadow-md ${
            book.language === "urdu" ? "font-urdu" : "line-clamp-2"
          }`}
          dir={book.language === "urdu" ? "rtl" : "ltr"}
        >
          {displayTitle}
        </div>
      </div>
    );
  }

  return (
    <Image
      src={url}
      alt={displayTitle}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      className="object-cover group-hover:scale-105 transition-transform duration-700"
      // data: URLs (our cached covers) and Pollinations URLs both bypass
      // Next's optimiser cleanly with `unoptimized` — the optimiser
      // would either reject data: URLs outright or queue Pollinations
      // through a slow proxy that occasionally times out.
      unoptimized
      onError={() => setErrored(true)}
    />
  );
}
