"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs sm:text-[13px] font-medium leading-none transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--shell-ink)]/35 active:translate-y-[0.5px]",
  {
    variants: {
      variant: {
        default: "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 shadow-2xs",
        primary: "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 shadow-2xs",
        destructive: "bg-[var(--destructive)] text-white hover:opacity-90 shadow-2xs",
        outline: "border border-[var(--shell-line)] bg-[var(--shell-sheet)] hover:bg-[var(--shell-tint)] text-[var(--foreground)] shadow-2xs",
        secondary: "bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--shell-line)] hover:bg-[var(--accent)]",
        ghost: "text-[var(--muted-foreground)] hover:bg-[var(--shell-tint)] hover:text-[var(--foreground)]",
        link: "text-[var(--foreground)] hover:text-[var(--shell-ink)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 rounded-full",
        sm: "h-8 rounded-full px-3.5 text-xs",
        lg: "h-10 rounded-full px-5 text-sm",
        icon: "h-9 w-9 rounded-full",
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
