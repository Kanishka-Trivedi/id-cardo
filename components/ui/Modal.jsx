"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useClientMounted, useOverlay } from "@/lib/useOverlay";
import ConfirmDialog from "./ConfirmDialog";

const MODAL_SIZES = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-xl",
  xl: "max-w-2xl",
};

/**
 * Reusable Centered Modal Dialog.
 * - Portaled to document.body at z-[60] so backdrop covers Sidebar, TopBar, and Main Content.
 * - Supports Close button, outside backdrop click (configurable), Escape key, focus trap, and scroll lock.
 * - Protects unsaved changes via ConfirmDialog when isDirty={true}.
 */
export default function Modal({
  isOpen = false,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  closeOnBackdropClick = true,
  closeOnEscape = true,
  isDirty = false,
  unsavedTitle = "Discard unsaved changes?",
  unsavedDescription = "You have unsaved entries in this dialog. Closing now will discard them.",
  ariaLabel,
  ariaLabelledBy,
  role = "dialog",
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

  const sizeClass = MODAL_SIZES[size] || MODAL_SIZES.md;

  return (
    <>
      {createPortal(
        <div
          className={cn(
            "fixed inset-0 flex items-center justify-center p-3 sm:p-4 bg-black/45 overflow-y-auto animate-in fade-in duration-150",
            zIndexClass
          )}
          role={role}
          aria-modal="true"
          aria-label={
            !ariaLabelledBy
              ? ariaLabel || (typeof title === "string" ? title : "Modal dialog")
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
            className={cn(
              "relative w-full max-h-[90dvh] bg-[var(--bg-card)] text-[var(--text-primary)] rounded-2xl border border-[var(--border-subtle)] shadow-2xl flex flex-col overflow-hidden outline-none animate-in zoom-in-95 duration-200 my-auto",
              sizeClass,
              className
            )}
          >
            {(title || subtitle) && (
              <ModalHeader title={title} subtitle={subtitle} onClose={requestClose} />
            )}

            {children}

            {footer && <ModalFooter>{footer}</ModalFooter>}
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

export function ModalHeader({ title, subtitle, onClose, children, className = "" }) {
  return (
    <div
      className={cn(
        "px-5 sm:px-6 pt-4 pb-3.5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3 shrink-0 bg-[var(--bg-card)]",
        className
      )}
    >
      <div className="space-y-0.5 min-w-0 flex-1">
        {title && (
          <h3 className="text-[15px] sm:text-base font-semibold text-[var(--text-primary)] tracking-tight leading-snug">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{subtitle}</p>
        )}
        {children}
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function ModalBody({ children, className = "" }) {
  return (
    <div
      className={cn(
        "flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-5 sm:px-6 py-4 text-xs sm:text-sm space-y-4",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ModalFooter({ children, className = "" }) {
  return (
    <div
      className={cn(
        "px-5 sm:px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-end gap-2 shrink-0",
        className
      )}
    >
      {children}
    </div>
  );
}

Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;
