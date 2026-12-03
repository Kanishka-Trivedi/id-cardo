import React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-2xl border border-[#D9CDB8] bg-[#FBF8F3] text-[#2B2118] shadow-xs",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 p-5 sm:p-6 border-b border-[#D9CDB8]/80", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-base sm:text-lg font-bold tracking-tight text-[#2B2118]", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-xs sm:text-sm text-[#7A6A58] leading-relaxed", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }) {
  return (
    <div data-slot="card-content" className={cn("p-5 sm:p-6", className)} {...props} />
  );
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center justify-between gap-3 px-5 py-4 sm:px-6 border-t border-[#D9CDB8]/80 bg-[#E9DFCF]/60 rounded-b-2xl",
        className
      )}
      {...props}
    />
  );
}
