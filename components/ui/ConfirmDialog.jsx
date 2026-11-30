"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle, AlertCircle, X } from "lucide-react";
import Button from "./Button";

/**
 * Reusable ConfirmDialog
 * Severity: medium (amber) | danger (red)
 * Features complete keyboard accessibility & focus management (§1):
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
      // Focus cancel button on open
      const timer = setTimeout(() => {
        cancelBtnRef.current?.focus();
      }, 50);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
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
      iconBg: "bg-amber-100 text-amber-600 ring-8 ring-amber-50",
      icon: AlertTriangle,
      confirmButtonVariant: "warning",
    },
    danger: {
      iconBg: "bg-red-100 text-red-600 ring-8 ring-red-50",
      icon: AlertCircle,
      confirmButtonVariant: "danger",
    },
  };

  const currentSeverity = severityConfigs[severity] || severityConfigs.medium;
  const IconComponent = currentSeverity.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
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
        className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 z-10"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <div className="flex items-start gap-3 sm:gap-4">
            <div
              className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl flex items-center justify-center ${currentSeverity.iconBg}`}
            >
              <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            </div>

            <div className="flex-1 pr-3 sm:pr-4">
              <h3
                id="dialog-title"
                className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight"
              >
                {title}
              </h3>
              <p
                id="dialog-description"
                className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed"
              >
                {description}
              </p>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-2.5 sm:gap-3 shrink-0">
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
