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
        "relative h-2 w-full overflow-hidden rounded-full bg-[#E9DFCF]",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 bg-[#8A5A2B] transition-all duration-300",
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
        "shrink-0 bg-[#D9CDB8]",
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
      className={cn("animate-pulse rounded-xl bg-[#E9DFCF]/80", className)}
      {...props}
    />
  );
}

const alertVariants = cva(
  "relative w-full rounded-xl border p-4 text-xs sm:text-sm flex items-start gap-3",
  {
    variants: {
      variant: {
        default: "bg-[#FBF8F3] border-[#D9CDB8] text-[#2B2118]",
        info: "bg-[#E9DFCF]/70 border-[#D9CDB8] text-[#2B2118]",
        success: "bg-[#E9DFCF]/70 border-[#D9CDB8] text-[#2B2118]",
        warning: "bg-[#E9DFCF] border-[#B5651D]/40 text-[#2B2118]",
        destructive: "bg-[#F5E4E1] border-[#E0C2BC] text-[#A84A3A]",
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
