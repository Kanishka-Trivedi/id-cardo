"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Home, Lock } from "@/components/ui/icons";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full pt-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white font-bold flex items-center justify-center text-sm">
            IC
          </div>
          <span className="font-semibold text-[var(--text-primary)] text-base tracking-tight">ID Cardo</span>
        </Link>
        <Link href="/signin" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Sign In</span>
        </Link>
      </header>

      <main className="max-w-md mx-auto w-full py-12 text-center space-y-6 bg-[var(--bg-card)] p-8 rounded-2xl border border-[var(--border-subtle)] shadow-sm my-8">
        <div className="w-14 h-14 bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30 rounded-2xl flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-red-700 dark:text-red-400 uppercase tracking-wider tabular-nums">
            HTTP 403 • ACCESS RESTRICTED
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">Security Perimeter Enforcement</h1>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Your current authenticated session lacks permission to view or manipulate this resource. Under DPDP Act 2023 regulations, raw institutional records, billing manifests, and pre-press streams are segregated by operational role.
          </p>
        </div>

        <div className="pt-4 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-semibold rounded-xl text-xs transition-colors border border-[var(--border-subtle)]"
          >
            Switch Role Session
          </Link>
          <Link
            href="/admin"
            className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold rounded-xl text-xs shadow-sm transition-colors"
          >
            Platform Dashboard
          </Link>
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Role-Based Access Control
      </footer>
    </div>
  );
}
