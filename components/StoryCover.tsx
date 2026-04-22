"use client";

import { useState } from "react";
import StoryCardArt from "./StoryCardArt";

/**
 * Story reader cover — themed SVG pattern that renders instantly,
 * with optional AI image that fades in on top when (and if) it loads.
 * Never shows a broken-image icon.
 */
interface Props {
  theme?: string;
  imageUrl?: string;
  title: string;
  className?: string;
}

export default function StoryCover({ theme, imageUrl, title, className = "" }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Themed SVG pattern — always visible */}
      <StoryCardArt theme={theme} />

      {/* AI image overlay — fades in on success, stays hidden on failure */}
      {imageUrl && !failed && (
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
