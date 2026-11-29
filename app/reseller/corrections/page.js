"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  User,
  AlertCircle,
} from "lucide-react";

export default function ResellerCorrectionsPage() {
  const [corrections, setCorrections] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getProposedCorrections().then((data) => {
      setCorrections(data);
      setIsLoading(false);
    });
  }, []);

  const filtered = corrections.filter((c) => {
    if (statusFilter === "all") return true;
    return c.status === statusFilter;
  });

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Proposed Student Data Corrections"
        subtitle="Track corrections proposed to client schools during pre-press proofing. Overwrites require explicit school sign-off."
      >
        {/* STATUTORY INVARIANT BANNER */}
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong>Statutory Record Protection (§1.1):</strong> As an external
              printing partner, reseller proposals never silently mutate the
              school&apos;s authoritative student database. Changes must be
              authorized by School Admin or the assigned Class Teacher.
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="flex items-center gap-2 mb-4 bg-white p-2 border border-slate-200 rounded-lg text-xs">
          {[
            { id: "all", label: "All Proposals" },
            { id: "pending_school_approval", label: "Pending School Approval" },
            { id: "approved_by_school", label: "Approved by School" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors ${
                statusFilter === tab.id
                  ? "bg-amber-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* PROPOSALS TABLE */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Proposals ({filtered.length})
            </h3>
            <span className="text-xs text-slate-500">
              Sent to Institutional Sign-Off Queues
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {filtered.map((item) => {
              const isApproved = item.status === "approved_by_school";

              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-slate-50/60 transition-colors space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {item.studentName}
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {item.id}
                      </span>
                      <StatusChip
                        status={isApproved ? "approved" : "pending"}
                        label={
                          isApproved
                            ? "Approved by School"
                            : "Pending School Sign-Off"
                        }
                      />
                    </div>
                    <span className="text-slate-400 text-[11px]">
                      Proposed on {item.proposedAt}
                    </span>
                  </div>

                  <div className="text-slate-600 text-[11px]">
                    School: <strong className="text-slate-800">{item.schoolName}</strong> • Attribute:{" "}
                    <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                      {item.field}
                    </span>
                  </div>

                  {/* VALUE COMPARISON */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        Original School Record
                      </span>
                      <span className="font-mono text-slate-600">
                        {item.originalValue}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-emerald-700 uppercase font-semibold block">
                        Proposed Corrected Value
                      </span>
                      <span className="font-mono font-bold text-emerald-800">
                        {item.proposedValue}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 italic bg-amber-50/40 p-2 rounded">
                    &quot;{item.reason}&quot;
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="p-8 text-center text-slate-400">
                No correction proposals found under this filter.
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
