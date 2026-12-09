"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle, AlertCircle, X } from "@/components/ui/icons";
import Button from "./Button";

/**
 * Reusable ConfirmDialog
 * Severity: medium (amber) | danger (red)
 * Features complete keyboard accessibility & focus management:
 * - Focus is trapped within dialog during open state
 * - Initial focus targets the Cancel button (safest action)
 * - Restores focus to previous active element upon close
 * - Listens for Escape key to close
 */
export default function ConfirmDialog({
  isOpen = false,
  onClose,
  onConfirm,
  title = "Revoke Reseller Access",
  description = "Revoke access for Class 6A? This will immediately remove the reseller's access to all shared student records.",
  confirmLabel = "Revoke Access",
  cancelLabel = "Cancel",
  severity = "medium", // 'medium' (warning/amber) | 'danger' (red)
  isLoading = false,
}) {
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const previousActiveElementRef = useRef(null);

  // Store active element before opening and restore after closing
  useEffect(() => {
    if (isOpen) {
      previousActiveElementRef.current = document.activeElement;
      const prevOverflow = document.body.style.overflow;
      // Focus cancel button on open
      const timer = setTimeout(() => {
        cancelBtnRef.current?.focus();
      }, 50);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = prevOverflow;
        if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === "function") {
          previousActiveElementRef.current.focus();
        }
      };
    }
  }, [isOpen]);

  // Trap focus & handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoading) {
        event.preventDefault();
        onClose?.();
        return;
      }

      if (event.key === "Tab") {
        const dialogNode = dialogRef.current;
        if (!dialogNode) return;

        const focusableElements = dialogNode.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const severityConfigs = {
    medium: {
      iconBg: "bg-amber-50 text-amber-600 border border-amber-200",
      icon: AlertTriangle,
      confirmButtonVariant: "warning",
    },
    danger: {
      iconBg: "bg-rose-50 text-rose-600 border border-rose-200",
      icon: AlertCircle,
      confirmButtonVariant: "danger",
    },
  };

  const currentSeverity = severityConfigs[severity] || severityConfigs.medium;
  const IconComponent = currentSeverity.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 animate-in fade-in duration-150"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onClose?.();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-[var(--bg-card)] rounded-2xl shadow-xl border border-[var(--border-subtle)] overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 z-10 cursor-pointer"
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
                id="dialog-title"
                className="text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-tight"
              >
                {title}
              </h3>
              <p
                id="dialog-description"
                className="mt-1.5 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed"
              >
                {description}
              </p>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-[var(--bg-workspace)]/60 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5 shrink-0">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>

          <Button
            variant={currentSeverity.confirmButtonVariant}
            size="md"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
