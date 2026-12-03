"use client";

import React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { Toaster as SonnerToaster, toast } from "sonner";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({ className, sideOffset = 6, ...props }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          "z-50 overflow-hidden rounded-lg bg-[#2B2118] px-3 py-1.5 text-[11px] font-medium text-[#FBF8F3] shadow-md",
          className
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({ className, align = "center", sideOffset = 6, ...props }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 rounded-2xl border border-[#D9CDB8] bg-[#FBF8F3] p-4 text-[#2B2118] shadow-xl outline-none",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

export function Avatar({ className, ...props }) {
  return (
    <AvatarPrimitive.Root
      className={cn("relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    />
  );
}

export function AvatarFallback({ className, ...props }) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex h-full w-full items-center justify-center rounded-full bg-[#2B2118] text-xs font-bold text-[#FBF8F3]",
        className
      )}
      {...props}
    />
  );
}

export function Breadcrumb({ ...props }) {
  return <nav aria-label="breadcrumb" {...props} />;
}

export function BreadcrumbList({ className, ...props }) {
  return (
    <ol className={cn("flex flex-wrap items-center gap-1.5 text-xs text-[#7A6A58]", className)} {...props} />
  );
}

export function BreadcrumbItem({ className, ...props }) {
  return <li className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, ...props }) {
  return (
    <li role="presentation" aria-hidden="true" className={cn("text-slate-400", className)} {...props}>
      <ChevronRight className="h-3.5 w-3.5" />
    </li>
  );
}

export function Toaster(props) {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      toastOptions={{
        className: "rounded-xl border border-[#DFD2C1] font-sans",
      }}
      {...props}
    />
  );
}

export { toast };
