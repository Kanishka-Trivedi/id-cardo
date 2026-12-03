"use client";

import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs sm:text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B]/40",
  {
    variants: {
      variant: {
        default: "bg-[#2B2118] text-[#FBF8F3] hover:bg-[#8A5A2B] shadow-xs",
        primary: "bg-[#8A5A2B] text-[#FBF8F3] hover:bg-[#B5651D] shadow-xs",
        destructive: "bg-[#A84A3A] text-[#FBF8F3] hover:bg-[#8E3C2E] shadow-xs",
        outline: "border border-[#D9CDB8] bg-[#FBF8F3] hover:bg-[#E9DFCF] text-[#2B2118] shadow-2xs",
        secondary: "bg-[#E9DFCF] text-[#2B2118] border border-[#D9CDB8] hover:bg-[#DFD2BD]",
        ghost: "text-[#7A6A58] hover:bg-[#E9DFCF]/80 hover:text-[#2B2118]",
        link: "text-[#8A5A2B] hover:text-[#B5651D] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-xl px-5 text-sm",
        icon: "h-9 w-9",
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
