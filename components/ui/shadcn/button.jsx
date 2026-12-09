"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs sm:text-sm font-medium leading-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35 active:translate-y-[0.5px]",
  {
    variants: {
      variant: {
        default: "bg-[#18181B] text-white hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:text-[#18181B] dark:hover:bg-white shadow-2xs",
        primary: "bg-[#18181B] text-white hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:text-[#18181B] dark:hover:bg-white shadow-2xs",
        destructive: "bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-2xs",
        outline: "border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] shadow-2xs",
        secondary: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]",
        ghost: "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]",
        link: "text-[#111827] hover:text-[#2563EB] dark:text-[#F0F0ED] dark:hover:text-[#60A5FA] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 rounded-lg",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-5 text-sm",
        icon: "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
