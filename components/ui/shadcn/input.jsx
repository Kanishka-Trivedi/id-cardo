"use client";

import React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full rounded-xl border border-[#D9CDB8] bg-[#FBF8F3] px-3 py-1.5 text-xs sm:text-sm text-[#2B2118] placeholder:text-[#7A6A58]/70 shadow-2xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B]/35 focus-visible:border-[#8A5A2B] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "text-xs font-semibold text-[#2B2118] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[84px] w-full rounded-xl border border-[#D9CDB8] bg-[#FBF8F3] px-3 py-2 text-xs sm:text-sm text-[#2B2118] placeholder:text-[#7A6A58]/70 shadow-2xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B]/35 focus-visible:border-[#8A5A2B] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
