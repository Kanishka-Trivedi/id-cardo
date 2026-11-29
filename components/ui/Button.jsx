"use client";

import React from "react";
import { Loader2 } from "lucide-react";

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
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]";

  const variantStyles = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-xs focus-visible:ring-blue-500 focus-visible:ring-offset-white border border-transparent",
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs focus-visible:ring-slate-400 focus-visible:ring-offset-white",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400 border border-transparent",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-xs focus-visible:ring-red-500 focus-visible:ring-offset-white border border-transparent",
    warning: "bg-amber-600 hover:bg-amber-700 text-white shadow-xs focus-visible:ring-amber-500 focus-visible:ring-offset-white border border-transparent",
  };

  const sizeStyles = {
    sm: "text-xs px-2.5 py-1.5 rounded-lg gap-1.5",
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
