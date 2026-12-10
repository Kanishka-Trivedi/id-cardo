"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useClientMounted, useOverlay } from "@/lib/useOverlay";
import ConfirmDialog from "./ConfirmDialog";

const DRAWER_SIZES = {
  sm: "sm:max-w-[420px]",
  md: "sm:max-w-[500px]",
  lg: "sm:max-w-[560px]",
  xl: "sm:max-w-[640px]",
};

/**
 * Reusable Right-Side Detail Drawer.
 * - Portaled to document.body at z-[60] so backdrop covers Sidebar, TopBar, and Main Content.
 * - Supports Close button, outside backdrop click, Escape key, focus trap, and scroll lock.
 * - Protects unsaved changes via ConfirmDialog when isDirty={true}.
 */
export default function Drawer({
  isOpen = false,
  onClose,
  title,
  subtitle,
  headerExtra,
  footer,
  children,
  size = "md",
  closeOnBackdropClick = true,
  closeOnEscape = true,
  isDirty = false,
  unsavedTitle = "Discard unsaved changes?",
  unsavedDescription = "You have unsaved changes in this panel. Closing now will discard your edits.",
  ariaLabel,
  ariaLabelledBy,
  className = "",
  zIndexClass = "z-[60]",
}) {
  const mounted = useClientMounted();
  const panelRef = useRef(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) setConfirmDiscardOpen(false);
  }, [isOpen]);

  const requestClose = useCallback(() => {
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onClose?.();
  }, [isDirty, onClose]);

  useOverlay({
    isOpen: isOpen && !confirmDiscardOpen,
    onClose: requestClose,
    panelRef,
    closeOnEscape,
  });

  if (!mounted || !isOpen) return null;

  const sizeClass = DRAWER_SIZES[size] || DRAWER_SIZES.md;

  return (
    <>
      {createPortal(
        <div
          className={cn(
            "fixed inset-0 flex justify-end overflow-hidden bg-[var(--backdrop)] p-2 sm:p-3 animate-in fade-in duration-150",
            zIndexClass
          )}
          role="dialog"
          aria-modal="true"
          aria-label={
            !ariaLabelledBy
              ? ariaLabel || (typeof title === "string" ? title : "Detail drawer")
              : undefined
          }
          aria-labelledby={ariaLabelledBy}
          onMouseDown={(e) => {
            if (closeOnBackdropClick && e.target === e.currentTarget) {
              requestClose();
            }
          }}
        >
          <div
            ref={panelRef}
            tabIndex={-1}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: "var(--shell-sheet)" }}
            className={cn(
              "relative h-full max-h-full w-full text-[var(--foreground)] border border-[var(--shell-line)] rounded-[var(--radius-panel)] shadow-2xl flex flex-col overflow-hidden outline-none animate-in slide-in-from-right duration-200",
              sizeClass,
              className
            )}
          >
            {(title || subtitle || headerExtra) && (
              <DrawerHeader
                title={title}
                subtitle={subtitle}
                onClose={requestClose}
              >
                {headerExtra}
              </DrawerHeader>
            )}

            {children}

            {footer && <DrawerFooter>{footer}</DrawerFooter>}
          </div>
        </div>,
        document.body
      )}

      <ConfirmDialog
        isOpen={confirmDiscardOpen}
        onClose={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onClose?.();
        }}
        title={unsavedTitle}
        description={unsavedDescription}
        cancelLabel="Keep Editing"
        confirmLabel="Discard Changes"
        severity="danger"
      />
    </>
  );
}

export function DrawerHeader({
  title,
  subtitle,
  onClose,
  children,
  className = "",
}) {
  return (
    <div
      className={cn(
        "px-5 sm:px-6 pt-5 pb-4 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] shrink-0",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          {title && (
            <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] tracking-tight leading-snug truncate">
              {title}
            </h2>
          )}
          {subtitle && (
            <div className="text-xs text-[var(--text-muted)]">{subtitle}</div>
          )}
          {children}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function DrawerBody({ children, className = "" }) {
  return (
    <div
      className={cn(
        "flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-5 sm:px-6 py-5 text-xs space-y-5",
        className
      )}
    >
      {children}
    </div>
  );
}

export function DrawerFooter({ children, className = "" }) {
  return (
    <div
      className={cn(
        "px-5 sm:px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-end gap-2.5 shrink-0",
        className
      )}
    >
      {children}
    </div>
  );
}

Drawer.Header = DrawerHeader;
Drawer.Body = DrawerBody;
Drawer.Footer = DrawerFooter;
