"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, X, CornerDownLeft } from "lucide-react";

/**
 * Pagination — the single pager used across the whole app.
 *
 * Why `‹ 3/47 ›` instead of numbered buttons:
 *   Numbered pagers (`‹ 1 2 3 … 100 ›`) grow with the dataset. At 100+
 *   pages they either overflow the container or degrade into an
 *   ellipsis soup that's hard to aim at on touch. A fixed-width
 *   `page/total` control costs the same pixels at 2 pages or 2,000, and
 *   the tap target for "jump somewhere specific" is the counter itself.
 *
 * Clicking the counter opens a centred modal to type an exact page.
 *
 * Two modes, so both server- and client-rendered lists can share it:
 *   • URL mode (default) — writes `?page=N`, preserving other params.
 *     For server components that read `searchParams`.
 *   • Callback mode — pass `onChange` and it never touches the URL.
 *     For client pages holding page in local state.
 */

interface Props {
  /** 1-based current page. */
  page: number;
  /** Total page count. Renders nothing when < 2 unless `alwaysShow`. */
  totalPages: number;
  /** Total item count — enables the "Showing 1–8 of 63" summary. */
  total?: number;
  /** Items per page. Required alongside `total` for the summary. */
  pageSize?: number;
  /** Client mode: called instead of navigating. */
  onChange?: (page: number) => void;
  /** URL mode: query param to write. Default "page". */
  pageParam?: string;
  /** Noun for the summary line, e.g. "customers". Default "items". */
  itemLabel?: string;
  /** Render even when there's only one page (keeps layout stable). */
  alwaysShow?: boolean;
  className?: string;
}

export default function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onChange,
  pageParam = "page",
  itemLabel = "items",
  alwaysShow = false,
  className = "",
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [jumpOpen, setJumpOpen] = useState(false);

  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);

  if (safeTotal < 2 && !alwaysShow) {
    // Still show the summary when we have counts — "Showing 1–3 of 3"
    // is useful even without navigation.
    if (total == null || pageSize == null) return null;
  }

  function goTo(next: number) {
    const target = Math.min(Math.max(1, next), safeTotal);
    if (target === safePage) return;
    if (onChange) {
      onChange(target);
      return;
    }
    const sp = new URLSearchParams(searchParams?.toString() ?? "");
    if (target > 1) sp.set(pageParam, String(target));
    else sp.delete(pageParam);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const from = pageSize ? (safePage - 1) * pageSize + 1 : null;
  const to =
    pageSize && total != null
      ? Math.min(safePage * pageSize, total)
      : null;

  return (
    <>
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
      >
        {total != null && from != null && to != null ? (
          <p className="text-[11px] font-bold text-white/60">
            Showing <span className="text-white/85">{from}–{to}</span> of{" "}
            <span className="text-white/85">{total}</span> {itemLabel}
          </p>
        ) : (
          <span />
        )}

        {safeTotal > 1 ? (
          <nav
            className="flex items-center gap-1.5"
            aria-label="Pagination"
          >
            <ArrowBtn
              onClick={() => goTo(safePage - 1)}
              disabled={safePage <= 1}
              label="Previous page"
            >
              <ChevronLeft size={15} />
            </ArrowBtn>

            {/* The counter IS the jump control. */}
            <button
              type="button"
              onClick={() => setJumpOpen(true)}
              aria-label={`Page ${safePage} of ${safeTotal}. Click to jump to a page.`}
              title="Jump to page"
              className="min-w-16 px-3 h-9 inline-flex items-center justify-center rounded-lg bg-white/10 border border-white/20 text-white text-xs font-black tabular-nums hover:bg-white/20 hover:border-[#FFD93D]/50 active:scale-95 transition-all"
            >
              {safePage} / {safeTotal}
            </button>

            <ArrowBtn
              onClick={() => goTo(safePage + 1)}
              disabled={safePage >= safeTotal}
              label="Next page"
            >
              <ChevronRight size={15} />
            </ArrowBtn>
          </nav>
        ) : null}
      </div>

      {jumpOpen ? (
        <JumpModal
          page={safePage}
          totalPages={safeTotal}
          onClose={() => setJumpOpen(false)}
          onJump={(p) => {
            setJumpOpen(false);
            goTo(p);
          }}
        />
      ) : null}
    </>
  );
}

/* --------------------------- Arrow button --------------------------- */

function ArrowBtn({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-9 h-9 inline-flex items-center justify-center rounded-lg transition-all bg-white/10 border border-white/20 text-white/85 hover:bg-white/20 hover:text-white active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/10"
    >
      {children}
    </button>
  );
}

/* ------------------------- Stepper button ------------------------- */

/**
 * The ‹ / › buttons living inside the jump field. Deliberately
 * `tabIndex={-1}` — Tab should move from the input straight to the
 * submit button, not detour through two controls the arrow keys
 * already cover.
 */
function StepBtn({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      tabIndex={-1}
      className="w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-lg bg-white/10 text-white/80 hover:bg-white/20 hover:text-white active:scale-90 transition-all disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-white/10"
    >
      {children}
    </button>
  );
}

/* --------------------------- Jump modal --------------------------- */

/**
 * Centred "go to page" dialog.
 *
 * Handles the full set of dialog expectations rather than just
 * rendering a box: ESC closes, backdrop click closes, focus moves to
 * the input on open and is restored to the trigger on close, body
 * scroll is locked, and Enter submits.
 */
function JumpModal({
  page,
  totalPages,
  onClose,
  onJump,
}: {
  page: number;
  totalPages: number;
  onClose: () => void;
  onJump: (page: number) => void;
}) {
  const [value, setValue] = useState(String(page));
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);

  useEffect(() => {
    restoreFocusRef.current = document.activeElement;
    inputRef.current?.focus();
    inputRef.current?.select();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (restoreFocusRef.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);

  const parsed = Number(value);
  const valid =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= totalPages;

  // What the steppers move relative to. Falls back to the current page
  // when the field is empty or mid-typing, so ‹ / › always do something
  // sensible rather than jumping to NaN.
  const anchor = valid ? parsed : page;

  function step(delta: number) {
    setValue(String(Math.min(Math.max(1, anchor + delta), totalPages)));
    inputRef.current?.focus();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (valid) onJump(parsed);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jump-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default"
      />

      <div
        className="relative w-full max-w-xs rounded-3xl border border-white/12 shadow-2xl p-5 animate-[wtJumpIn_160ms_ease-out]"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #4A3D6A 0%, #3D3548 100%)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-white/10 border border-white/15 text-white/80 hover:bg-white/20 hover:text-white active:scale-95 flex items-center justify-center transition-all"
        >
          <X size={15} />
        </button>

        <p
          id="jump-modal-title"
          className="text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1"
        >
          Jump to page
        </p>
        <p className="text-sm font-bold text-white/75 mb-4">
          Enter a page between 1 and {totalPages}.
        </p>

        <form onSubmit={submit} className="space-y-3">
          <div className="flex items-center gap-2">
            {/* Stepper field. The native number spinner is suppressed —
                its arrows are ~10px tall, mouse-only, and don't match
                anything else in the UI. These replace it with the same
                ‹ › affordance used by the pager itself. */}
            <div className="flex-1 min-w-0 flex items-center gap-1 bg-white/10 border border-white/20 rounded-xl p-1.5 focus-within:border-[#FFD93D] focus-within:bg-white/15 transition-all">
              <StepBtn
                onClick={() => step(-1)}
                disabled={anchor <= 1}
                label="Previous page"
              >
                <ChevronLeft size={16} />
              </StepBtn>

              <input
                ref={inputRef}
                type="number"
                inputMode="numeric"
                min={1}
                max={totalPages}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-label="Page number"
                aria-invalid={!valid}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none p-0 text-white text-lg font-black tabular-nums text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />

              <StepBtn
                onClick={() => step(1)}
                disabled={anchor >= totalPages}
                label="Next page"
              >
                <ChevronRight size={16} />
              </StepBtn>
            </div>

            <span className="text-white/50 font-black text-sm shrink-0">
              / {totalPages}
            </span>
          </div>

          {!valid && value.trim() !== "" ? (
            <p className="text-[11px] font-bold text-[#F5A5B4]" role="alert">
              Enter a whole number from 1 to {totalPages}.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!valid}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-4 py-2.5 rounded-xl font-black text-sm active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CornerDownLeft size={14} />
            Go to page
          </button>
        </form>

        <style jsx>{`
          @keyframes wtJumpIn {
            from {
              opacity: 0;
              transform: translateY(8px) scale(0.97);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
        `}</style>
      </div>
    </div>
  );
}
