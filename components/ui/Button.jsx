"use client";

import React from "react";
import { Loader2 } from "@/components/ui/icons";

/**
 * Reusable ID Cardo Button component
 * Variants: primary | secondary | ghost | danger | warning
 * Sizes: sm | md | lg
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  type = "button",
  onClick,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium leading-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:translate-y-[0.5px]";

  const variantStyles = {
    primary:
      "bg-[var(--primary)] hover:opacity-90 text-[var(--primary-foreground)] shadow-2xs focus-visible:ring-[var(--shell-ink)]/35 border border-transparent",
    secondary:
      "bg-[var(--shell-sheet)] hover:bg-[var(--shell-tint)] text-[var(--foreground)] border border-[var(--shell-line)] focus-visible:ring-[var(--shell-ink)]/30",
    ghost:
      "text-[var(--muted-foreground)] hover:bg-[var(--shell-tint)] hover:text-[var(--foreground)] focus-visible:ring-[var(--shell-ink)]/30 border border-transparent",
    danger:
      "bg-[var(--destructive)] hover:opacity-90 text-white shadow-2xs focus-visible:ring-red-500/50 border border-transparent",
    warning:
      "bg-[var(--warning)] hover:opacity-90 text-white shadow-2xs focus-visible:ring-amber-500/50 border border-transparent",
  };

  const sizeStyles = {
    sm: "text-xs px-3.5 py-1.5 rounded-full gap-1.5",
    md: "text-[13px] px-4 py-2 rounded-full gap-2",
    lg: "text-sm px-5 py-2.5 rounded-full gap-2",
  };

  const currentVariant = variantStyles[variant] || variantStyles.primary;
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${currentVariant} ${currentSize} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : leftIcon ? (
        <span className="shrink-0">{leftIcon}</span>
      ) : null}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
