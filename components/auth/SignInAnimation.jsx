"use client";

import React, { useEffect, useState } from "react";
import { DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";

const LOTTIE_SRC = "/animations/drifting-grid-background.lottie";
const LOCAL_WASM_URL = "/wasm/dotlottie-player.wasm";

if (typeof window !== "undefined") {
  setWasmUrl(LOCAL_WASM_URL);
}

export default function SignInAnimation({ className = "" }) {
  const [dotLottie, setDotLottie] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!dotLottie) return undefined;

    const handleLoad = () => {
      setIsLoaded(true);
      if (prefersReducedMotion || document.visibilityState !== "visible") {
        dotLottie.pause();
      } else {
        dotLottie.play();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !prefersReducedMotion) {
        dotLottie.play();
      } else {
        dotLottie.pause();
      }
    };

    dotLottie.addEventListener("load", handleLoad);
    document.addEventListener("visibilitychange", handleVisibility);

    if (dotLottie.isLoaded) {
      handleLoad();
    }

    return () => {
      dotLottie.removeEventListener("load", handleLoad);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [dotLottie, prefersReducedMotion]);

  return (
    <div
      data-signin-animation-panel
      className={`relative overflow-hidden rounded-[28px] border border-[var(--border-subtle)] select-none ${className}`}
      style={{ backgroundColor: "#FFF5EC" }}
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        <DotLottieReact
          src={LOTTIE_SRC}
          loop
          autoplay={!prefersReducedMotion}
          layout={{ fit: "cover", align: [0.5, 0.5] }}
          dotLottieRefCallback={setDotLottie}
          className="w-full h-full block"
        />
      </div>
    </div>
  );
}
