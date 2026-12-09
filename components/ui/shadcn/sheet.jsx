"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export function SheetContent({ className, side = "right", children, ...props }) {
  const sideClasses =
    side === "left"
      ? "inset-y-0 left-0 border-r slide-in-from-left rounded-r-2xl"
      : "inset-y-0 right-0 border-l slide-in-from-right rounded-l-2xl";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 animate-in fade-in duration-150" />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 h-full w-full max-w-lg border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xl flex flex-col overflow-y-auto outline-none animate-in duration-200",
          sideClasses,
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label="Close sheet"
        >
          <X className="h-4 w-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({ className, ...props }) {
  return <div className={cn("flex flex-col gap-1 pb-3 border-b border-[var(--border-subtle)]/75", className)} {...props} />;
}

export function SheetTitle({ className, ...props }) {
  return <DialogPrimitive.Title className={cn("text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]", className)} {...props} />;
}

export function SheetDescription({ className, ...props }) {
  return <DialogPrimitive.Description className={cn("text-xs sm:text-sm text-[var(--text-muted)]", className)} {...props} />;
}

export function SheetFooter({ className, ...props }) {
  return <div className={cn("mt-auto pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2", className)} {...props} />;
}
