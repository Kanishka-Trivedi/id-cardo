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
      ? "inset-y-0 left-0 border-r slide-in-from-left sm:rounded-r-2xl"
      : "inset-y-0 right-0 border-l slide-in-from-right sm:rounded-l-2xl";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/45 animate-in fade-in duration-150" />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-[60] h-dvh max-h-dvh w-full sm:max-w-[540px] border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] p-6 shadow-2xl flex flex-col overflow-hidden outline-none animate-in duration-200",
          sideClasses,
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
          aria-label="Close sheet"
        >
          <X className="h-4 w-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({ className, ...props }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 pb-3.5 border-b border-[var(--border-subtle)] shrink-0",
        className
      )}
      {...props}
    />
  );
}

export function SheetTitle({ className, ...props }) {
  return (
    <DialogPrimitive.Title
      className={cn(
        "text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] pr-8",
        className
      )}
      {...props}
    />
  );
}

export function SheetDescription({ className, ...props }) {
  return (
    <DialogPrimitive.Description
      className={cn("text-xs sm:text-sm text-[var(--text-muted)]", className)}
      {...props}
    />
  );
}

export function SheetFooter({ className, ...props }) {
  return (
    <div
      className={cn(
        "mt-auto pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-end gap-2 shrink-0",
        className
      )}
      {...props}
    />
  );
}
