"use client";

import React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export function Progress({ className, indicatorClassName, value = 0, ...props }) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-[var(--bg-secondary)]",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 bg-[#18181B] dark:bg-[#F4F4F5] transition-transform duration-300 ease-[var(--ease-standard)]",
          indicatorClassName
        )}
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export function Separator({ className, orientation = "horizontal", decorative = true, ...props }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-[var(--border-subtle)]",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-xl bg-[var(--bg-secondary)]", className)}
      {...props}
    />
  );
}

const alertVariants = cva(
  "relative w-full rounded-xl border p-3.5 text-xs sm:text-sm flex items-start gap-3",
  {
    variants: {
      variant: {
        default: "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]",
        info: "bg-[var(--bg-workspace)] border-[var(--border-subtle)] text-[var(--text-primary)]",
        success: "bg-[var(--bg-card)] border-emerald-300/70 text-[var(--text-primary)] dark:border-emerald-500/35",
        warning: "bg-[var(--bg-card)] border-amber-300/80 text-[var(--text-primary)] dark:border-amber-500/35",
        destructive: "bg-red-50/70 border-red-200 text-red-900 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Alert({ className, variant, ...props }) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }) {
  return (
    <h5
      data-slot="alert-title"
      className={cn("font-semibold leading-tight tracking-tight mb-0.5", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }) {
  return (
    <div
      data-slot="alert-description"
      className={cn("text-xs opacity-90 leading-relaxed", className)}
      {...props}
    />
  );
}
