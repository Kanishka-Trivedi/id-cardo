"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Home, Lock } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full pt-4 flex items-center justify-between border-b border-slate-800 pb-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-600 text-white font-bold flex items-center justify-center text-sm">
            IC
          </div>
          <span className="font-extrabold text-white text-base">ID Cardo</span>
        </Link>
        <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Sign In</span>
        </Link>
      </header>

      <main className="max-w-md mx-auto w-full py-12 text-center space-y-6">
        <div className="w-16 h-16 bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-bold text-rose-400 uppercase tracking-widest">
            HTTP 403 • ACCESS RESTRICTED
          </div>
          <h1 className="text-xl font-bold text-white">Security Perimeter Enforcement</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your current authenticated session lacks permission to view or manipulate this resource. Under DPDP Act 2023 regulations, raw institutional records, billing manifests, and pre-press streams are segregated by operational role.
          </p>
        </div>

        <div className="pt-4 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors"
          >
            Switch Role Session
          </Link>
          <Link
            href="/admin"
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-colors"
          >
            Platform Dashboard
          </Link>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-600 pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Role-Based Access Control
      </footer>
    </div>
  );
}
