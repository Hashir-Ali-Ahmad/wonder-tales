"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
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
