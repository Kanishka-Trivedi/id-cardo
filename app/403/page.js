"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Home, Lock } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-[#F6F1E9] text-[#2B2118] flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full pt-4 flex items-center justify-between border-b border-[#D9CDB8] pb-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#8A5A2B] text-[#FBF8F3] font-bold flex items-center justify-center text-sm">
            IC
          </div>
          <span className="font-extrabold text-[#2B2118] text-base">ID Cardo</span>
        </Link>
        <Link href="/" className="text-xs text-[#7A6A58] hover:text-[#2B2118] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Sign In</span>
        </Link>
      </header>

      <main className="max-w-md mx-auto w-full py-12 text-center space-y-6 bg-[#FBF8F3] p-8 rounded-3xl border border-[#D9CDB8] shadow-sm my-8">
        <div className="w-16 h-16 bg-[#F5E4E1] text-[#A84A3A] border border-[#E0C2BC] rounded-3xl flex items-center justify-center mx-auto shadow-sm">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-bold text-[#A84A3A] uppercase tracking-widest">
            HTTP 403 • ACCESS RESTRICTED
          </div>
          <h1 className="text-xl font-bold text-[#2B2118]">Security Perimeter Enforcement</h1>
          <p className="text-xs text-[#7A6A58] leading-relaxed">
            Your current authenticated session lacks permission to view or manipulate this resource. Under DPDP Act 2023 regulations, raw institutional records, billing manifests, and pre-press streams are segregated by operational role.
          </p>
        </div>

        <div className="pt-4 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 bg-[#E9DFCF] hover:bg-[#D9CDB8] text-[#2B2118] font-semibold rounded-xl text-xs transition-colors border border-[#D9CDB8]"
          >
            Switch Role Session
          </Link>
          <Link
            href="/admin"
            className="px-4 py-2 bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] font-semibold rounded-xl text-xs shadow-sm transition-colors"
          >
            Platform Dashboard
          </Link>
        </div>
      </main>

      <footer className="text-center text-xs text-[#7A6A58] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Role-Based Access Control
      </footer>
    </div>
  );
}
