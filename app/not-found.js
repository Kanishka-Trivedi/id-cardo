"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Home, Search, ShieldAlert, Building2, Store, Factory, GraduationCap } from "lucide-react";

export default function NotFound() {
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
          <span>Return Home</span>
        </Link>
      </header>

      <main className="max-w-xl mx-auto w-full py-12 text-center space-y-6">
        <div className="text-7xl font-black text-[#8A5A2B] tracking-widest font-mono">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#2B2118]">Route or Resource Not Found</h1>
          <p className="text-xs text-[#7A6A58] leading-relaxed max-w-md mx-auto">
            The requested application endpoint does not exist or access has been restricted by platform role perimeters.
          </p>
        </div>

        {/* Dashboard Quick Jumps */}
        <div className="p-5 bg-[#FBF8F3] border border-[#D9CDB8] rounded-2xl text-left space-y-3 shadow-xs">
          <div className="text-xs font-semibold text-[#7A6A58] uppercase tracking-wider">
            Jump Directly to an Operational Dashboard:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <Link
              href="/admin"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#8A5A2B]" />
              <span>Platform Admin</span>
            </Link>
            <Link
              href="/school"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#8A5A2B]" />
              <span>School Admin</span>
            </Link>
            <Link
              href="/teacher"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#B5651D]" />
              <span>Teacher Mobile</span>
            </Link>
            <Link
              href="/reseller"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#B5651D]" />
              <span>Reseller Partner</span>
            </Link>
            <Link
              href="/plant"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-[#4E6E58]" />
              <span>Plant Operator</span>
            </Link>
            <Link
              href="/"
              className="p-2.5 bg-[#E9DFCF]/70 hover:bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center gap-2 text-[#2B2118] transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[#7A6A58]" />
              <span>Portal Sign-In</span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-[#7A6A58] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Platform Router
      </footer>
    </div>
  );
}
