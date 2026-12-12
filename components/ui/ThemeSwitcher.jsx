"use client";

import React from "react";
import { Sun, Moon } from "@/components/ui/icons";
import { useTheme } from "@/context/ThemeContext";

const THEME_OPTIONS = [
  { key: "light", label: "Light", icon: Sun },
  { key: "dark", label: "Dark", icon: Moon },
];

export default function ThemeSwitcher({ variant = "dropdown", className = "" }) {
  const { theme, setTheme } = useTheme();

  if (variant === "settings") {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${className}`}>
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = theme === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setTheme(opt.key)}
              aria-pressed={isSelected}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs transition-[background-color,border-color,color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30 ${
                isSelected
                  ? "bg-[var(--bg-card)] border-[var(--text-primary)] text-[var(--text-primary)] font-semibold shadow-2xs"
                  : "bg-[var(--bg-workspace)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{opt.label}</span>
              </span>
              <span
                className={`w-2 h-2 rounded-full transition-colors ${
                  isSelected ? "bg-[#2563EB]" : "bg-transparent border border-[var(--border-subtle)]"
                }`}
              />
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === "compact") {
    const isDark = theme === "dark";
    const NextIcon = isDark ? Moon : Sun;
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--shell-tint)] transition-colors cursor-pointer shrink-0 ${className}`}
      >
        <NextIcon className="w-4 h-4" strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme selection"
      className={`inline-flex items-center p-0.5 rounded-full bg-[var(--shell-tint)] border border-[var(--shell-line)] gap-0.5 ${className}`}
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const isSelected = theme === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            title={opt.label}
            aria-label={opt.label}
            aria-pressed={isSelected}
            onClick={() => setTheme(opt.key)}
            className={`w-7 h-6 inline-flex items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--shell-ink)]/30 ${
              isSelected
                ? "bg-[var(--shell-sheet)] text-[var(--foreground)] shadow-2xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        );
      })}
    </div>
  );
}
