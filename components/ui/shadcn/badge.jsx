import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-[#2B2118] bg-[#2B2118] text-[#FBF8F3]",
        secondary: "border-[#D9CDB8] bg-[#E9DFCF] text-[#2B2118]",
        outline: "border-[#D9CDB8] bg-[#FBF8F3] text-[#7A6A58]",
        success: "border-[#D9CDB8] bg-[#E9DFCF] text-[#4E6E58]",
        warning: "border-[#D9CDB8] bg-[#E9DFCF] text-[#B5651D]",
        destructive: "border-[#E0C2BC] bg-[#F5E4E1] text-[#A84A3A]",
        info: "border-[#D9CDB8] bg-[#E9DFCF] text-[#8A5A2B]",
        violet: "border-[#D9CDB8] bg-[#E9DFCF] text-[#8A5A2B]",
        cyan: "border-[#D9CDB8] bg-[#E9DFCF] text-[#8A5A2B]",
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
