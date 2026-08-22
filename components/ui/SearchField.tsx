import { Search } from "lucide-react";

/**
 * SearchField — the single search input used across admin and parent.
 *
 * Built as a flex row, NOT an absolutely-positioned icon over a
 * left-padded input. The older pattern relied on `absolute left-3` and
 * `pl-9` staying in agreement; when the padding didn't take, the
 * magnifier rendered straight through the placeholder ("Se⊙rch name…").
 * With the icon occupying real layout space, overlap is structurally
 * impossible at any font size or zoom level.
 *
 * Deliberately hook-free and without "use client", so the same file
 * serves both callers:
 *   • Server pages (`<form method="get">`) pass `defaultValue` + `name`
 *     and stay fully server-rendered — no JS shipped.
 *   • Client pages pass `value` + `onChange` and it renders as a
 *     controlled input inside their existing bundle.
 *
 * `type="search"` is intentional: it gives keyboard users Escape-to-clear
 * and gives mobile browsers a "search" return key. The WebKit clear
 * button is suppressed because it renders as a grey ✕ that is nearly
 * invisible on these dark surfaces and sits outside the padding box.
 */
export default function SearchField({
  value,
  onChange,
  defaultValue,
  name = "q",
  placeholder,
  label,
  size = "md",
  className = "",
}: {
  /** Controlled mode — pair with `onChange`. */
  value?: string;
  onChange?: (value: string) => void;
  /** Uncontrolled/form mode — pair with `name`. */
  defaultValue?: string;
  name?: string;
  placeholder: string;
  /** Accessible name. Required — a placeholder is not a label. */
  label: string;
  /**
   * "sm" for dense filter bars (fixed width), "md" for toolbars.
   * "md" does not set its own width — pass `flex-1` or `w-full` via
   * `className` so the caller's layout stays in charge.
   */
  size?: "sm" | "md";
  className?: string;
}) {
  const controlled = onChange !== undefined;

  const shell =
    size === "sm"
      ? "gap-2 rounded-lg px-2.5 py-1.5"
      : "gap-2.5 rounded-xl px-3.5 py-2.5";

  const field =
    size === "sm"
      ? "text-[11px] font-bold w-44 sm:w-52"
      : "text-sm font-semibold w-full";

  return (
    <div
      className={`flex items-center bg-white/6 border-2 border-white/12 focus-within:border-[#FFD93D] focus-within:bg-white/10 focus-within:shadow-[0_0_0_3px_rgba(255,217,61,0.22)] hover:border-white/22 transition-colors ${shell} ${className}`}
    >
      <Search
        size={size === "sm" ? 13 : 16}
        className="text-white/55 shrink-0"
        aria-hidden
      />
      <input
        type="search"
        name={controlled ? undefined : name}
        value={controlled ? value : undefined}
        defaultValue={controlled ? undefined : defaultValue}
        onChange={controlled ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        aria-label={label}
        className={`bg-transparent border-0 outline-none p-0 min-w-0 text-white placeholder:text-white/50 [&::-webkit-search-cancel-button]:appearance-none ${field}`}
      />
    </div>
  );
}
