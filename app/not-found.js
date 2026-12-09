"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Home, Search, ShieldAlert, Building2, Store, Factory, GraduationCap } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full pt-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white font-bold flex items-center justify-center text-sm">
            IC
          </div>
          <span className="font-semibold text-[var(--text-primary)] text-base tracking-tight">ID Cardo</span>
        </Link>
        <Link href="/" className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return Home</span>
        </Link>
      </header>

      <main className="max-w-xl mx-auto w-full py-12 text-center space-y-6">
        <div className="text-6xl font-bold text-[var(--text-primary)] tracking-tight tabular-nums">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">Route or Resource Not Found</h1>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-md mx-auto">
            The requested application endpoint does not exist or access has been restricted by platform role perimeters.
          </p>
        </div>

        {/* Dashboard Quick Jumps */}
        <div className="p-5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl text-left space-y-3 shadow-xs">
          <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
            Jump Directly to an Operational Dashboard:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <Link
              href="/admin"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B]" />
              <span>Platform Admin</span>
            </Link>
            <Link
              href="/school"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B]" />
              <span>School Admin</span>
            </Link>
            <Link
              href="/teacher"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Teacher Mobile</span>
            </Link>
            <Link
              href="/reseller"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Reseller Partner</span>
            </Link>
            <Link
              href="/plant"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>Plant Operator</span>
            </Link>
            <Link
              href="/"
              className="p-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-[var(--text-primary)] transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Portal Sign-In</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Platform Router
      </footer>
    </div>
  );
}
