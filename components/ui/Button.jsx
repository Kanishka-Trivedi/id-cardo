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
    primary: "bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] shadow-xs focus-visible:ring-[#8A5A2B] focus-visible:ring-offset-[#F6F1E9] border border-transparent",
    secondary: "bg-[#FBF8F3] hover:bg-[#E9DFCF] text-[#2B2118] border border-[#D9CDB8] shadow-xs focus-visible:ring-[#8A5A2B] focus-visible:ring-offset-[#F6F1E9]",
    ghost: "text-[#7A6A58] hover:bg-[#E9DFCF] hover:text-[#2B2118] focus-visible:ring-[#8A5A2B] border border-transparent",
    danger: "bg-[#A84A3A] hover:bg-[#8E3C2E] text-[#FBF8F3] shadow-xs focus-visible:ring-[#A84A3A] focus-visible:ring-offset-[#F6F1E9] border border-transparent",
    warning: "bg-[#B5651D] hover:bg-[#8A5A2B] text-[#FBF8F3] shadow-xs focus-visible:ring-[#B5651D] focus-visible:ring-offset-[#F6F1E9] border border-transparent",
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
