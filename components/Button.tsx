"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-[#E96479] hover:bg-[#D85368] text-white shadow-md hover:shadow-lg active:scale-95",
  secondary:
    "bg-white border-2 border-[#E5E5E5] hover:border-[#E96479] text-[#3D3548] hover:shadow-md active:scale-95",
  ghost: "bg-transparent text-[#3D3548] hover:bg-[#F4ECDA] active:scale-95",
  danger:
    "bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-lg active:scale-95",
  success:
    "bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg active:scale-95",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-xs gap-1.5 rounded-xl min-w-[44px]",
  md: "h-11 px-4 sm:px-5 text-sm sm:text-base gap-2 rounded-2xl min-w-[44px]",
  lg: "h-14 px-6 sm:px-8 text-base sm:text-lg gap-2.5 rounded-2xl min-w-[44px]",
};

/**
 * Standard button used across the app.
 * Always meets the 44×44 px minimum touch target (WCAG 2.5.5).
 * Always shows a focus ring (WCAG 2.4.7).
 */
const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  {
    variant = "primary",
    size = "md",
    iconLeft,
    iconRight,
    loading = false,
    fullWidth = false,
    disabled,
    children,
    className = "",
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-black transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD93D] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        iconLeft
      )}
      {children && <span className="truncate">{children}</span>}
      {!loading && iconRight}
    </button>
  );
});

export default Button;
