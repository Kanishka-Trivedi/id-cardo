"use client";

import React, { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { ShieldCheck, History, ArrowRight, Shield, Globe, Lock, Package, CheckCircle2 } from "lucide-react";
import { RECENT_AUDIT_LOGS } from "@/data/mockAdminData";
import Link from "next/link";

export default function RecentAuditStream({
  logs = RECENT_AUDIT_LOGS,
  zoneName = "All India",
}) {
  const [filterType, setFilterType] = useState("all");

  const filteredLogs = filterType === "all"
    ? logs
    : logs.filter((l) => l.type === filterType);

  const typeColorMap = {
    governance: "bg-violet-100 text-violet-800 border-violet-200",
    network: "bg-blue-100 text-blue-800 border-blue-200",
    privacy: "bg-indigo-100 text-indigo-800 border-indigo-200",
    production: "bg-amber-100 text-amber-800 border-amber-200",
    fulfilment: "bg-emerald-100 text-emerald-800 border-emerald-200",
    security: "bg-slate-100 text-slate-800 border-slate-200",
  };

  return (
    <Card>
      <Card.Header>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Card.Title>Tamper-Evident Platform Audit Stream (§10 / §13)</Card.Title>
              <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                Immutable Ledger
              </span>
            </div>
            <Card.Description>
              Continuous event stream logging all tenant state mutations, verification outcomes, sharing grants, and security challenges.
            </Card.Description>
          </div>

          <Link href="/admin/audit">
            <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Full Audit Ledger
            </Button>
          </Link>
        </div>
      </Card.Header>

      <Card.Body className="p-0">
        {/* Category Filter Pills */}
        <div className="px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto text-xs">
          <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mr-1">Filter:</span>
          {["all", "governance", "network", "privacy", "production", "fulfilment"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-md capitalize transition-colors font-medium cursor-pointer ${
                filterType === t
                  ? "bg-slate-900 text-white font-semibold"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Audit Log Entries */}
        <div className="divide-y divide-slate-100 overflow-x-auto text-xs">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5 font-mono text-[11px] font-bold">
                  {log.id.slice(4)}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-900 text-xs sm:text-sm">{log.actor}</span>
                    <span className="font-mono text-[11px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.2 rounded">
                      {log.event}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full border uppercase ${typeColorMap[log.type]}`}>
                      {log.type}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed max-w-3xl">
                    {log.details}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center font-mono text-[11px] text-slate-400">
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </Card.Body>

      <Card.Footer>
        <span className="text-xs text-slate-500">
          CERT-In & DPDP Requirement (§11): All platform and child data mutation logs are stored in India and retained for ≥ 180 days with tamper-evident hashes.
        </span>
      </Card.Footer>
    </Card>
  );
}
