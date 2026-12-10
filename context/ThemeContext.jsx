"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export const THEME_STORAGE_KEY = "id_cardo_theme_preference";
export const VALID_THEMES = ["light", "dark"];

const ThemeContext = createContext({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
});

function normalizeTheme(pref) {
  return pref === "dark" ? "dark" : "light";
}

function applyThemeToDocument(pref) {
  const resolved = normalizeTheme(pref);
  if (typeof document === "undefined") return resolved;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved !== "dark");
  root.dataset.theme = resolved;
  root.dataset.themePreference = resolved;
  root.style.colorScheme = resolved;
  return resolved;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");
  const [resolvedTheme, setResolvedTheme] = useState("light");

  // Hydrate initial saved preference cleanly after mount
  useEffect(() => {
    let initial = "light";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && VALID_THEMES.includes(saved)) {
        initial = saved;
      } else if (saved === "system") {
        window.localStorage.setItem(THEME_STORAGE_KEY, "light");
      }
    } catch {}
    setThemeState(initial);
    setResolvedTheme(applyThemeToDocument(initial));
  }, []);

  // Apply theme changes & sync across browser tabs
  useEffect(() => {
    setResolvedTheme(applyThemeToDocument(theme));

    const handleStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        const next = normalizeTheme(e.newValue);
        setThemeState(next);
        setResolvedTheme(applyThemeToDocument(next));
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (!VALID_THEMES.includes(nextTheme)) return;
    setThemeState(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}
    setResolvedTheme(applyThemeToDocument(nextTheme));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
