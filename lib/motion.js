"use client";

import { useEffect, useState } from "react";

/**
 * Centralized ID Cardo motion tokens and reusable animation presets.
 * All CSS keyframes rely strictly on GPU-composited transform and opacity.
 */
export const MOTION_CLASSES = {
  overlay: "animate-in fade-in duration-150",
  dialog: "animate-in fade-in zoom-in-95 duration-200",
  drawerRight: "animate-in fade-in slide-in-from-right duration-200",
  drawerLeft: "animate-in fade-in slide-in-from-left duration-200",
  popover: "animate-in fade-in zoom-in-95 duration-150",
  pageEnter: "id-page-enter",
  stepEnter: "id-step-enter",
};

export function useReducedMotionPreference() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return reduced;
}
