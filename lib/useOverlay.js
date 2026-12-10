"use client";

import { useEffect, useId, useRef, useState } from "react";

// Module-level stack & scroll-lock ref count so stacked overlays
// (e.g. ConfirmDialog over Drawer) coordinate Escape and scroll-lock cleanly.
const overlayStack = [];
let scrollLockCount = 0;
let savedBodyOverflow = null;

function acquireScrollLock() {
  if (typeof document === "undefined") return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.setAttribute("data-overlay-scroll-lock", "true");
  }
  scrollLockCount += 1;
}

function releaseScrollLock() {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow || "";
    document.documentElement.removeAttribute("data-overlay-scroll-lock");
    savedBodyOverflow = null;
  }
}

export function useClientMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

/**
 * Shared overlay lifecycle hook:
 * - Reference-counted scroll lock (body + [data-page-scroll])
 * - Topmost-only Escape key dismissal
 * - Focus move-in on open, Tab trap, and focus restoration on close
 */
export function useOverlay({
  isOpen,
  onClose,
  panelRef,
  initialFocusRef,
  closeOnEscape = true,
  trapFocus = true,
}) {
  const overlayId = useId();
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Register on overlay stack & lock background scroll
  useEffect(() => {
    if (!isOpen) return undefined;

    overlayStack.push(overlayId);
    acquireScrollLock();

    return () => {
      const idx = overlayStack.lastIndexOf(overlayId);
      if (idx !== -1) overlayStack.splice(idx, 1);
      releaseScrollLock();
    };
  }, [isOpen, overlayId]);

  // Focus management: capture previous focus, focus inside overlay, restore on close
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return undefined;

    previousFocusRef.current = document.activeElement;

    const timer = window.setTimeout(() => {
      const target = initialFocusRef?.current;
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
        return;
      }
      const panel = panelRef?.current;
      if (!panel) return;
      const autoFocusEl = panel.querySelector("[data-autofocus]");
      if (autoFocusEl && typeof autoFocusEl.focus === "function") {
        autoFocusEl.focus({ preventScroll: true });
        return;
      }
      if (typeof panel.focus === "function") {
        panel.focus({ preventScroll: true });
      }
    }, 16);

    return () => {
      window.clearTimeout(timer);
      const prev = previousFocusRef.current;
      if (prev && typeof prev.focus === "function" && document.contains(prev)) {
        prev.focus({ preventScroll: true });
      }
    };
  }, [isOpen, initialFocusRef, panelRef]);

  // Topmost Escape & Focus Trap
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return undefined;

    const handleKeyDown = (event) => {
      const topId = overlayStack[overlayStack.length - 1];
      if (topId !== overlayId) return;

      if (event.key === "Escape" && closeOnEscape) {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (event.key === "Tab" && trapFocus) {
        const panel = panelRef?.current;
        if (!panel) return;
        const focusable = panel.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || document.activeElement === panel) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, overlayId, closeOnEscape, trapFocus, panelRef]);
}
