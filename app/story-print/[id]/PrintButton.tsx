"use client";

export default function PrintButton() {
  return (
    <button
      onClick={(e) => {
        // Blur the button before firing print() so the click-focus
        // doesn't bleed into the printed snapshot. Otherwise focus
        // can transfer to the global skip-to-content link (the next
        // focusable element after the toolbar), which then renders
        // visibly in the saved PDF.
        (e.currentTarget as HTMLButtonElement).blur();
        setTimeout(() => window.print(), 0);
      }}
      style={{
        padding: "8px 16px",
        borderRadius: "8px",
        background: "#D9536C",
        border: "none",
        color: "white",
        fontWeight: 800,
        cursor: "pointer",
      }}
    >
      Save as PDF
    </button>
  );
}
