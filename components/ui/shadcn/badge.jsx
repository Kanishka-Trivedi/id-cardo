import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-slate-900 bg-slate-900 text-white",
        secondary: "border-[#DFD2C1] bg-[#F3ECE1] text-slate-800",
        outline: "border-[#DFD2C1] bg-white text-slate-700",
        success: "border-emerald-200 bg-emerald-50 text-emerald-800",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
        destructive: "border-rose-200 bg-rose-50 text-rose-800",
        info: "border-blue-200 bg-blue-50 text-blue-800",
        violet: "border-violet-200 bg-violet-50 text-violet-800",
        cyan: "border-cyan-200 bg-cyan-50 text-cyan-800",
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
