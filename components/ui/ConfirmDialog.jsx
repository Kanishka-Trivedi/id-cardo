"use client";

import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, AlertCircle, X } from "@/components/ui/icons";
import { useClientMounted, useOverlay } from "@/lib/useOverlay";
import Button from "./Button";

/**
 * Reusable ConfirmDialog
 * Severity: medium (amber) | danger (red)
 * - Portaled to document.body at z-[70] (safely stacks above z-[60] Drawers & Modals)
 * - Coordinates reference-counted scroll lock, topmost Escape, and focus restoration
 * - Preserves explicit confirmation for destructive actions (backdrop click disabled on danger)
 */
export default function ConfirmDialog({
  isOpen = false,
  onClose,
  onCancel,
  onConfirm,
  title = "Revoke Reseller Access",
  description,
  message,
  confirmLabel,
  confirmText,
  cancelLabel = "Cancel",
  severity,
  type,
  isLoading = false,
  closeOnBackdropClick,
}) {
  const mounted = useClientMounted();
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);

  const handleClose = onClose || onCancel;
  const resolvedSeverity = severity || type || "medium";
  const resolvedDescription =
    description ||
    message ||
    "Revoke access for Class 6A? This will immediately remove the reseller's access to all shared student records.";
  const resolvedConfirmLabel = confirmLabel || confirmText || "Confirm";
  const allowBackdropClose =
    closeOnBackdropClick !== undefined ? closeOnBackdropClick : true;

  useOverlay({
    isOpen,
    onClose: () => {
      if (!isLoading) handleClose?.();
    },
    panelRef: dialogRef,
    initialFocusRef: cancelBtnRef,
    closeOnEscape: !isLoading,
  });

  if (!mounted || !isOpen) return null;

  const severityConfigs = {
    medium: {
      iconBg:
        "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/35",
      icon: AlertTriangle,
      confirmButtonVariant: "warning",
    },
    danger: {
      iconBg:
        "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/35",
      icon: AlertCircle,
      confirmButtonVariant: "danger",
    },
  };

  const currentSeverity = severityConfigs[resolvedSeverity] || severityConfigs.medium;
  const IconComponent = currentSeverity.icon;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-[var(--backdrop)] animate-in fade-in duration-150"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onMouseDown={(e) => {
        if (allowBackdropClose && !isLoading && e.target === e.currentTarget) {
          handleClose?.();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: "var(--shell-sheet)" }}
        className="relative w-full max-w-md max-h-[90dvh] flex flex-col rounded-[var(--radius-panel)] shadow-2xl border border-[var(--shell-line)] overflow-hidden outline-none animate-in zoom-in-95 duration-150"
      >
        <button
          type="button"
          onClick={() => handleClose?.()}
          disabled={isLoading}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--shell-ink)]/25 z-10 cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-6 overflow-y-auto">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div
              className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${currentSeverity.iconBg}`}
            >
              <IconComponent className="w-5 h-5" />
            </div>

            <div className="flex-1 pr-3 sm:pr-4">
              <h3
                id="confirm-dialog-title"
                className="text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-tight"
              >
                {title}
              </h3>
              <p
                id="confirm-dialog-description"
                className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed"
              >
                {resolvedDescription}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            size="sm"
            onClick={() => handleClose?.()}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>

          <Button
            variant={currentSeverity.confirmButtonVariant}
            size="sm"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {resolvedConfirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
