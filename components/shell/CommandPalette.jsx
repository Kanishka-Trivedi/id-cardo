"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, CornerDownLeft, Shield, Building2, GraduationCap, Store, Factory } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { ROLE_DEFINITIONS } from "@/config/navigation";

export default function CommandPalette() {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, currentRole, switchRole } = useRole();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isCommandPaletteOpen]);

  // Build searchable items
  const allNavItems = [];

  // Add items from current role first
  const currentRoleConfig = ROLE_DEFINITIONS[currentRole];
  if (currentRoleConfig) {
    currentRoleConfig.sections.forEach((section) => {
      section.items.forEach((item) => {
        allNavItems.push({
          type: "navigation",
          role: currentRole,
          category: section.title,
          label: item.label,
          path: item.path,
          badge: currentRoleConfig.name,
        });
      });
    });
  }

  // Add role switching quick actions
  Object.keys(ROLE_DEFINITIONS).forEach((roleKey) => {
    const r = ROLE_DEFINITIONS[roleKey];
    allNavItems.push({
      type: "role_switch",
      role: roleKey,
      category: "Switch Dashboard Role",
      label: `Switch to ${r.name} Dashboard`,
      path: `/${roleKey}`,
      badge: "Role",
    });
  });

  // Filter items
  const filteredItems = query.trim() === ""
    ? allNavItems.slice(0, 8)
    : allNavItems.filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 10);

  // Keyboard navigation
  useEffect(() => {
    if (!isCommandPaletteOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsCommandPaletteOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
        e.preventDefault();
        handleSelect(filteredItems[selectedIndex]);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, filteredItems, selectedIndex]);

  const handleSelect = (item) => {
    setIsCommandPaletteOpen(false);
    if (item.type === "role_switch") {
      switchRole(item.role);
    } else {
      router.push(item.path);
    }
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-20 p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCommandPaletteOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Global Search and Command Palette"
    >
      <div className="w-full max-w-xl max-h-[85vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 sm:py-3.5 border-b border-slate-200 bg-white shrink-0">
          <Search className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-slate-400 shrink-0 mr-2.5 sm:mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search pages or workflows... (e.g. 'orders', 'form')"
            className="flex-1 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-100">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching pages or actions found for "{query}"
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`${item.path}-${idx}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                    isSelected ? "bg-blue-50 text-blue-900 font-medium" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 mr-2">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider w-20 sm:w-24 shrink-0 truncate">
                      {item.category}
                    </span>
                    <span className="font-medium text-xs sm:text-sm text-slate-900 truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <span className="text-[10px] font-mono px-1.5 sm:px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                      {item.badge}
                    </span>
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-blue-600" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Palette Footer */}
        <div className="px-4 py-2 sm:py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <div className="hidden sm:flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono">↑↓</kbd> navigate</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono">↵</kbd> select</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-mono">esc</kbd> close</span>
          </div>
          <span className="font-mono text-[10px] sm:text-[11px] text-slate-500">ID Cardo Command Palette</span>
        </div>
      </div>
    </div>
  );
}
