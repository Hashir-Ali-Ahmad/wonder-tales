"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown, Check } from "lucide-react";

export interface ThemedSelectOption<T extends string = string> {
  value: T;
  label: string;
  /** Optional emoji or icon shown before the label. */
  prefix?: ReactNode;
  /** Hint text shown below the label inside the dropdown row. */
  hint?: string;
  /** Disabled options are visible but not selectable. */
  disabled?: boolean;
}

interface Props<T extends string = string> {
  value: T;
  onChange: (v: T) => void;
  options: ThemedSelectOption<T>[];
  placeholder?: string;
  /** Visual scale — `admin` uses the tighter slate look used in admin pages. */
  variant?: "default" | "admin";
  /** Extra class applied to the trigger button. */
  className?: string;
  /** Disables the entire control. */
  disabled?: boolean;
  /** Accessible label, shown to screen readers when no surrounding <label> exists. */
  ariaLabel?: string;
}

/**
 * Themed select replacement that fully replaces the native `<select>`.
 * Trigger looks identical to `.wt-select` / `.wt-admin-select`, but the
 * options list is a real custom panel that picks up the dark slate
 * theme + golden yellow active state — so admin + parent surfaces no
 * longer leak the OS native dropdown chrome (white-on-blue, etc.).
 *
 *   • Click outside / ESC / option select all close the panel.
 *   • Keyboard nav: ↑/↓ move, Home/End jump, Enter / Space select.
 *   • Body scroll keeps working — the panel is positioned absolutely
 *     and constrained to a max-height with internal scroll.
 */
export default function ThemedSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder,
  variant = "default",
  className = "",
  disabled = false,
  ariaLabel,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value),
    ),
  );
  // Fixed-position popup coords so the list escapes any parent's
  // `overflow: hidden` clip (e.g. wt-card uses overflow-hidden).
  const [popupPos, setPopupPos] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value);

  // Outside-click + ESC close
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      const t = e.target as Node | null;
      if (!t) return;
      if (wrapRef.current?.contains(t)) return;
      // The list is portaled to the document via position: fixed, so it
      // lives outside wrapRef. Include it in the "inside" check.
      if (listRef.current?.contains(t)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Scroll highlight into view as the user keyboards through options
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    if (!list) return;
    const node = list.querySelector<HTMLElement>(
      `[data-index="${highlight}"]`,
    );
    if (node) {
      node.scrollIntoView({ block: "nearest" });
    }
  }, [highlight, open]);

  // Reset highlight to current value whenever the panel opens
  useEffect(() => {
    if (!open) return;
    const idx = options.findIndex((o) => o.value === value);
    setHighlight(idx >= 0 ? idx : 0);
  }, [open, options, value]);

  // Compute fixed-position coords so the popup escapes parent overflow.
  useEffect(() => {
    if (!open) return;
    function place() {
      const t = triggerRef.current;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const gap = 8;
      const margin = 8;
      const spaceBelow = window.innerHeight - r.bottom - margin;
      const spaceAbove = r.top - margin;
      // Prefer below; flip above if there's clearly more room there.
      const dropDown = spaceBelow >= 200 || spaceBelow >= spaceAbove;
      const maxHeight = Math.max(
        160,
        Math.min(320, dropDown ? spaceBelow - gap : spaceAbove - gap),
      );
      const top = dropDown ? r.bottom + gap : r.top - gap - maxHeight;
      let left = r.left;
      const width = r.width;
      if (left + width > window.innerWidth - margin) {
        left = window.innerWidth - width - margin;
      }
      if (left < margin) left = margin;
      setPopupPos({ top, left, width, maxHeight });
    }
    place();
    // Close on any outer scroll — matches native <select> behavior and
    // is what users expect when the picker is anchored to a trigger
    // that itself moves with the page. A scroll inside the popup's own
    // options list is allowed (checked via target-contains). Resize
    // also closes, since re-positioning during a resize gesture reads
    // as the popup "jumping around".
    function onOuterScroll(e: Event) {
      if (listRef.current && listRef.current.contains(e.target as Node)) {
        return; // scroll inside the popup's option list — keep open
      }
      setOpen(false);
    }
    function onResize() {
      setOpen(false);
    }
    window.addEventListener("resize", onResize);
    // `passive: true` promises we won't preventDefault so the browser
    // can keep the scroll on the compositor thread — otherwise Lenis
    // (parent portal) sees a blocked scroll frame every time the
    // picker is open. `capture: true` lets us see scroll events on
    // inner containers, which is what the "close if scrolled outside
    // the popup" behaviour relies on.
    window.addEventListener("scroll", onOuterScroll, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onOuterScroll, {
        capture: true,
      } as EventListenerOptions);
    };
  }, [open]);

  function commit(idx: number) {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onTriggerKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((o) => !o);
    }
  }

  function onListKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(options.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlight(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlight(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commit(highlight);
    }
  }

  const triggerBase =
    variant === "admin" ? "wt-admin-select" : "wt-select";

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        className={`${triggerBase} flex items-center text-left ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        style={{
          // Override the default right padding so the icon space is
          // controlled by the wrapper instead of the background-image
          // chevron the CSS class draws.
          backgroundImage: "none",
          paddingRight: "2.5rem",
        }}
      >
        <span className="flex-1 min-w-0 truncate flex items-center gap-2">
          {selected?.prefix}
          {selected ? (
            <span className="truncate">{selected.label}</span>
          ) : (
            <span className="text-white/45 font-medium">
              {placeholder || "Select…"}
            </span>
          )}
        </span>
        <ChevronDown
          size={14}
          className={`absolute right-3 top-1/2 -translate-y-1/2 text-[#FFD93D] pointer-events-none transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {open && popupPos && (
        <div
          id={listId}
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${listId}-opt-${highlight}`}
          onKeyDown={onListKey}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="overflow-y-auto overscroll-contain wt-admin-scrollbar rounded-xl shadow-2xl outline-none"
          style={{
            position: "fixed",
            top: popupPos.top,
            left: popupPos.left,
            width: popupPos.width,
            maxHeight: popupPos.maxHeight,
            zIndex: 100,
            backgroundColor: "rgba(45, 39, 64, 0.96)",
            backdropFilter: "blur(16px) saturate(150%)",
            WebkitBackdropFilter: "blur(16px) saturate(150%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <ul className="py-1.5">
            {options.map((opt, i) => {
              const isSelected = opt.value === value;
              const isHighlighted = i === highlight;
              return (
                <li key={String(opt.value)}>
                  <button
                    type="button"
                    role="option"
                    id={`${listId}-opt-${i}`}
                    aria-selected={isSelected}
                    data-index={i}
                    disabled={opt.disabled}
                    onMouseEnter={() => setHighlight(i)}
                    onClick={() => commit(i)}
                    className={`group w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm font-bold transition-colors ${
                      opt.disabled
                        ? "opacity-40 cursor-not-allowed"
                        : "cursor-pointer"
                    } ${
                      isHighlighted && !opt.disabled
                        ? "bg-[#FFD93D]/15 text-white"
                        : "text-white/85 hover:bg-white/5"
                    }`}
                  >
                    {opt.prefix && (
                      <span className="shrink-0 inline-flex items-center justify-center text-base">
                        {opt.prefix}
                      </span>
                    )}
                    <span className="flex-1 min-w-0">
                      <span
                        className={`block truncate ${isSelected ? "text-[#FFD93D]" : ""}`}
                      >
                        {opt.label}
                      </span>
                      {opt.hint && (
                        <span className="block text-[10px] font-bold text-white/50 truncate uppercase tracking-wider">
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check
                        size={14}
                        className="shrink-0 text-[#FFD93D]"
                        aria-hidden
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
