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
} from "@/components/ui/icons";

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
        {/* FILTER BAR */}
        <div className="inline-flex items-center gap-1 mb-4 bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)] rounded-lg text-xs">
          {[
            { id: "all", label: "All Proposals" },
            { id: "pending_school_approval", label: "Pending School Approval" },
            { id: "approved_by_school", label: "Approved by School" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* PROPOSALS TABLE */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Proposals ({filtered.length})
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Sent to Institutional Sign-Off Queues
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {filtered.map((item) => {
              const isApproved = item.status === "approved_by_school";

              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-[var(--bg-workspace)] transition-colors space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-primary)]">
                        {item.studentName}
                      </span>
                      <span className="tabular-nums text-[10px] px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded">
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
                    <span className="text-[var(--text-muted)] text-[11px]">
                      Proposed on {item.proposedAt}
                    </span>
                  </div>

                  <div className="text-[var(--text-secondary)] text-[11px]">
                    School: <strong className="text-[var(--text-primary)]">{item.schoolName}</strong> • Attribute:{" "}
                    <span className="tabular-nums font-bold text-[var(--text-primary)] bg-[var(--bg-secondary)] px-1.5 py-0.5 rounded">
                      {item.field}
                    </span>
                  </div>

                  {/* VALUE COMPARISON */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[var(--bg-workspace)] rounded-lg border border-[var(--border-subtle)]">
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-semibold block">
                        Original School Record
                      </span>
                      <span className="tabular-nums text-[var(--text-secondary)]">
                        {item.originalValue}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-emerald-700 uppercase font-semibold block">
                        Proposed Corrected Value
                      </span>
                      <span className="tabular-nums font-bold text-emerald-800">
                        {item.proposedValue}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-[var(--text-muted)] italic bg-[var(--bg-workspace)] px-2.5 py-2 rounded-lg">
                    &quot;{item.reason}&quot;
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="p-8 text-center text-[var(--text-muted)]">
                No correction proposals found under this filter.
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
