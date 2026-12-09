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
      "bg-[#18181B] hover:bg-[#27272A] text-white dark:bg-[#F4F4F5] dark:hover:bg-white dark:text-[#18181B] shadow-2xs focus-visible:ring-[#2563EB]/40 border border-transparent",
    secondary:
      "bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus-visible:ring-[#2563EB]/30",
    ghost:
      "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:ring-[#2563EB]/30 border border-transparent",
    danger:
      "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-2xs focus-visible:ring-red-500/50 border border-transparent",
    warning:
      "bg-[#D97706] hover:bg-[#B45309] text-white shadow-2xs focus-visible:ring-amber-500/50 border border-transparent",
  };

  const sizeStyles = {
    sm: "text-xs px-3 py-1.5 rounded-lg gap-1.5",
    md: "text-sm px-3.5 py-2 rounded-lg gap-2",
    lg: "text-base px-4.5 py-2.5 rounded-xl gap-2.5",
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
