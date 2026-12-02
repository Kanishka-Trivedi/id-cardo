"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export function SheetContent({ className, side = "right", children, ...props }) {
  const sideClasses =
    side === "left"
      ? "inset-y-0 left-0 border-r"
      : "inset-y-0 right-0 border-l";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs" />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 h-full w-full max-w-lg border-[#DFD2C1] bg-[#FAF6F0] p-6 shadow-2xl flex flex-col overflow-y-auto outline-none",
          sideClasses,
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-[#EBE2D5] hover:text-slate-900 cursor-pointer"
          aria-label="Close sheet"
        >
          <X className="h-4 w-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({ className, ...props }) {
  return <div className={cn("flex flex-col gap-1.5 pb-4 border-b border-[#EDE3D6]", className)} {...props} />;
}

export function SheetTitle({ className, ...props }) {
  return <DialogPrimitive.Title className={cn("text-base sm:text-lg font-bold text-slate-950", className)} {...props} />;
}

export function SheetDescription({ className, ...props }) {
  return <DialogPrimitive.Description className={cn("text-xs sm:text-sm text-slate-600", className)} {...props} />;
}

export function SheetFooter({ className, ...props }) {
  return <div className={cn("mt-auto pt-4 border-t border-[#EDE3D6] flex items-center justify-end gap-2", className)} {...props} />;
}
