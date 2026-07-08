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
          background:
            "radial-gradient(60% 50% at 20% 15%, #FFF3B0 0%, transparent 60%)," +
            "radial-gradient(50% 45% at 85% 90%, #FFB2C0 0%, transparent 60%)," +
            "#FFFDD0",
          color: "#3D3548",
          fontFamily:
            "'Baloo 2', system-ui, -apple-system, 'Segoe UI', sans-serif",
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1.25rem",
        }}
      >
        <div
          style={{
            textAlign: "center",
            maxWidth: 520,
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(14px) saturate(140%)",
            border: "2px solid #FFD93D",
            borderRadius: 32,
            padding: "2.25rem 1.75rem",
            boxShadow:
              "0 30px 60px -20px rgba(45, 39, 64, 0.35), 0 8px 16px -4px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
          }}
        >
          {/* Owl-in-a-halo — pure CSS so it survives even if img/font
              loading is broken (the whole point of global-error). */}
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              background: "#FFFDE7",
              border: "3px solid #FFD93D",
              boxShadow: "0 8px 20px -6px rgba(255, 217, 61, 0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "3.25rem",
              margin: "0 auto 1rem",
              lineHeight: 1,
            }}
          >
            🪄
          </div>

          <p
            style={{
              display: "inline-block",
              background: "rgba(233, 100, 121, 0.15)",
              color: "#D9536C",
              border: "1px solid rgba(233, 100, 121, 0.35)",
              padding: "4px 14px",
              borderRadius: 999,
              fontSize: "0.7rem",
              fontWeight: 900,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              margin: "0 0 0.75rem",
            }}
          >
            ✨ A tiny hiccup
          </p>
          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 900,
              lineHeight: 1.15,
              color: "#3D3548",
              margin: 0,
            }}
          >
            Oh no — the magic stopped!
          </h1>
          <p
            style={{
              fontSize: "1rem",
              color: "#707070",
              margin: "0.85rem auto 1.5rem",
              maxWidth: 380,
              fontWeight: 600,
              lineHeight: 1.55,
            }}
          >
            Something unexpected went sideways. Tap below and Wonder will
            rewind the spell — nothing you did.
          </p>

          <div
            style={{
              display: "flex",
              gap: "0.6rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={reset}
              style={{
                background:
                  "linear-gradient(135deg, #FFD93D 0%, #FFC107 100%)",
                color: "#3D3548",
                border: 0,
                padding: "0.85rem 1.75rem",
                borderRadius: 18,
                fontWeight: 900,
                fontSize: "0.95rem",
                cursor: "pointer",
                boxShadow: "0 12px 24px -8px rgba(255, 217, 61, 0.55)",
              }}
            >
              ↻ Try again
            </button>
            <a
              href="/"
              style={{
                background: "#3D3548",
                color: "#FFF",
                textDecoration: "none",
                padding: "0.85rem 1.75rem",
                borderRadius: 18,
                fontWeight: 900,
                fontSize: "0.95rem",
                display: "inline-block",
                boxShadow: "0 8px 20px -6px rgba(0, 0, 0, 0.25)",
              }}
            >
              Home
            </a>
          </div>

          {error?.digest ? (
            <p
              style={{
                marginTop: "1.25rem",
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#A0A0A0",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              Ref · {error.digest}
            </p>
          ) : null}
        </div>
      </body>
    </html>
  );
}
