"use client";

import React from "react";
import Link from "next/link";
import { Wrench, CheckCircle2, Clock, ShieldCheck, ArrowLeft, Phone, Mail } from "@/components/ui/icons";

export default function MaintenancePage() {
  const subsystems = [
    { name: "Public QR Card Verification Ledger", status: "operational", uptime: "100%" },
    { name: "Parent Consent DPDP Portal", status: "operational", uptime: "99.99%" },
    { name: "NCR Industrial Print Dispatch Engine", status: "operational", uptime: "99.95%" },
    { name: "Classroom Camera Sync (IndexedDB)", status: "operational", uptime: "100%" },
    { name: "Database Maintenance Window (Planned: 02:00 AM IST)", status: "scheduled", uptime: "Standard" },
  ];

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

      <main className="max-w-2xl mx-auto w-full py-12 space-y-6">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">System Health & Telemetry</h1>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            Real-time status of ID Cardo core infrastructure, hardware printing clusters, and statutory compliance relays.
          </p>
        </div>

        {/* Subsystems Status Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">Subsystem Health</span>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>All Primary Systems Normal</span>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {subsystems.map((sub, idx) => (
              <div key={idx} className="p-3.5 flex items-center justify-between hover:bg-[var(--bg-hover)] transition-colors">
                <div className="space-y-0.5">
                  <div className="font-semibold text-[var(--text-primary)]">{sub.name}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">30-day SLA: {sub.uptime}</div>
                </div>

                <div>
                  {sub.status === "operational" ? (
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-full">
                      OPERATIONAL
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-full">
                      SCHEDULED
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Ops Contact */}
        <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl text-center space-y-1 text-xs text-[var(--text-muted)]">
          <div>Technical Operations Center: <strong className="text-[var(--text-primary)]">ops@idcardo.internal</strong></div>
          <div>Emergency Support Line: <strong className="text-[var(--text-primary)]">+91 11 4900 1200 (24x7 Plant NOC)</strong></div>
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Service Telemetry
      </footer>
    </div>
  );
}
