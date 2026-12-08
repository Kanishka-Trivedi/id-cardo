import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-[#E2E5EC] bg-[#F3F4F6] text-[#111827] dark:border-[#383C46] dark:bg-[#2C303A] dark:text-[#F0F0ED]",
        secondary: "border-[#E2E5EC] bg-[#EAECEF] text-[#374151] dark:border-[#383C46] dark:bg-[#2C303A] dark:text-[#B4B6BF]",
        outline: "border-[#E2E5EC] bg-transparent text-[#4B5563] dark:border-[#383C46] dark:text-[#B4B6BF]",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400",
        warning: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
        destructive: "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
        info: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
        violet: "border-[#E2E5EC] bg-[#F3F4F6] text-[#374151] dark:border-[#383C46] dark:bg-[#2C303A] dark:text-[#B4B6BF]",
        cyan: "border-[#E2E5EC] bg-[#F3F4F6] text-[#374151] dark:border-[#383C46] dark:bg-[#2C303A] dark:text-[#B4B6BF]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
