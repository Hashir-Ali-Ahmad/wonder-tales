"use client";

import { useEffect } from "react";

/**
 * Global error boundary — the last line of defence. Renders only when
 * the root layout itself crashes (rare). Must include its own
 * `<html>` and `<body>` because the root layout did not mount.
 *
 * Most errors are caught by the closer boundaries:
 *   - app/child/error.tsx   — child portal pages
 *   - app/child/learn/error.tsx — learning modules (added v6.7)
 *
 * Reach here only when those parent layouts themselves throw. Keep
 * the markup minimal so it works even if Tailwind / fonts failed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
      console.error("[GlobalError]", error);
    }
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          background: "#FFFDD0",
          color: "#3D3548",
          fontFamily: "system-ui, -apple-system, sans-serif",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <div style={{ fontSize: "5rem", marginBottom: "1rem" }}>🪄</div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 900, marginBottom: "0.5rem" }}>
            Oh no — the magic stopped!
          </h1>
          <p style={{ fontSize: "1rem", color: "#707070", marginBottom: "1.5rem" }}>
            Something unexpected happened. Tap the button to try again.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#FFD93D",
              color: "#3D3548",
              border: 0,
              padding: "0.85rem 2rem",
              borderRadius: 999,
              fontWeight: 900,
              fontSize: "1rem",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
