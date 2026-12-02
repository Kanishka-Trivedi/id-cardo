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
        "relative h-2 w-full overflow-hidden rounded-full bg-[#EBE2D5]",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 bg-slate-900 transition-all duration-300",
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
        "shrink-0 bg-[#E6DACB]",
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
      className={cn("animate-pulse rounded-xl bg-[#EBE2D5]/80", className)}
      {...props}
    />
  );
}

const alertVariants = cva(
  "relative w-full rounded-xl border p-4 text-xs sm:text-sm flex items-start gap-3",
  {
    variants: {
      variant: {
        default: "bg-[#FAF6F0] border-[#DFD2C1] text-slate-900",
        info: "bg-blue-50/90 border-blue-200 text-blue-950",
        success: "bg-emerald-50/90 border-emerald-200 text-emerald-950",
        warning: "bg-amber-50/90 border-amber-200 text-amber-950",
        destructive: "bg-rose-50/90 border-rose-200 text-rose-950",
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
      className={cn("font-bold leading-tight tracking-tight mb-0.5", className)}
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
