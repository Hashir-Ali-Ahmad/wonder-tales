"use client";

import { useSearchParams } from "next/navigation";

/**
 * Tiny client island — just reads `?ref=` and renders it. Extracted so
 * the parent /thanks page can be a server component (useSearchParams
 * needs a Suspense boundary + client context in the app router).
 */
export default function ThanksReference() {
  const params = useSearchParams();
  const ref = params?.get("ref") ?? "";
  if (!ref) {
    return (
      <p className="text-xs font-mono text-[#3D3548]/40">
        (reference unavailable — check your confirmation email)
      </p>
    );
  }
  return (
    <p
      className="text-sm font-mono text-[#3D3548] break-all select-all"
      aria-label="Reference number"
    >
      {ref}
    </p>
  );
}
