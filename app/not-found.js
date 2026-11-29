"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Home, Search, ShieldAlert, Building2, Store, Factory, GraduationCap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6">
      <header className="max-w-4xl mx-auto w-full pt-4 flex items-center justify-between border-b border-slate-800 pb-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-white font-bold flex items-center justify-center text-sm">
            IC
          </div>
          <span className="font-extrabold text-white text-base">ID Cardo</span>
        </Link>
        <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return Home</span>
        </Link>
      </header>

      <main className="max-w-xl mx-auto w-full py-12 text-center space-y-6">
        <div className="text-7xl font-black text-amber-500 tracking-widest font-mono">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">Route or Resource Not Found</h1>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
            The requested application endpoint does not exist or access has been restricted by platform role perimeters.
          </p>
        </div>

        {/* Dashboard Quick Jumps */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl text-left space-y-3">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Jump Directly to an Operational Dashboard:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <Link
              href="/admin"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-violet-400" />
              <span>Platform Admin</span>
            </Link>
            <Link
              href="/school"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              <span>School Admin</span>
            </Link>
            <Link
              href="/teacher"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>Teacher Mobile</span>
            </Link>
            <Link
              href="/reseller"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Reseller Partner</span>
            </Link>
            <Link
              href="/plant"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Plant Operator</span>
            </Link>
            <Link
              href="/"
              className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl flex items-center gap-2 text-slate-200 transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-slate-400" />
              <span>Portal Sign-In</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-600 pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Platform Router
      </footer>
    </div>
  );
}
