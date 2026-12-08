"use client";

import React, { useState } from "react";
import { ArrowUpDown, ChevronRight } from "@/components/ui/icons";

export default function ResellerListTable({
  resellers = [],
  onSelectReseller,
  onChangeStatus,
}) {
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedResellers = [...resellers].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === "capacity") {
      aVal = a.capacity || 0;
      bVal = b.capacity || 0;
    } else if (sortField === "assignedSchools") {
      aVal = a.assignedSchoolsCount || 0;
      bVal = b.assignedSchoolsCount || 0;
    } else {
      aVal = String(aVal || "").toLowerCase();
      bVal = String(bVal || "").toLowerCase();
    }

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <section className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs" aria-label="Reseller Partner Directory">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
              <th className="py-2.5 px-4 cursor-pointer hover:text-[var(--text-primary)]" onClick={() => handleSort("name")}>
                <span className="inline-flex items-center gap-1">
                  Reseller Partner
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-2.5 px-4">Territory & PINs</th>
              <th className="py-2.5 px-4 cursor-pointer hover:text-[var(--text-primary)]" onClick={() => handleSort("assignedSchools")}>
                <span className="inline-flex items-center gap-1">
                  Schools / Batches
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-2.5 px-4 cursor-pointer hover:text-[var(--text-primary)]" onClick={() => handleSort("capacity")}>
                <span className="inline-flex items-center gap-1">
                  Capacity
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-2.5 px-4 cursor-pointer hover:text-[var(--text-primary)]" onClick={() => handleSort("status")}>
                <span className="inline-flex items-center gap-1">
                  Status
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-subtle)]">
            {sortedResellers.map((reseller) => {
              const cap = reseller.capacity || 0;
              const capColor = cap > 85 ? "bg-red-600" : cap > 70 ? "bg-amber-500" : cap > 0 ? "bg-emerald-600" : "bg-[var(--bg-secondary)]";
              const dotClass =
                reseller.status === "active"
                  ? "bg-emerald-600"
                  : reseller.status === "pending" || reseller.status === "suspension_pending"
                  ? "bg-amber-500"
                  : "bg-red-600";
              const textClass =
                reseller.status === "active"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : reseller.status === "pending" || reseller.status === "suspension_pending"
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-red-700 dark:text-red-400";
              const statusText =
                reseller.status === "active"
                  ? "Active"
                  : reseller.status === "pending"
                  ? "Pending KYC"
                  : reseller.status === "suspension_pending"
                  ? "Suspension Requested"
                  : "Suspended";

              return (
                <tr
                  key={reseller.id}
                  className="hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                  onClick={() => onSelectReseller?.(reseller)}
                >
                  <td className="py-3 px-4">
                    <div className="font-medium text-[var(--text-primary)]">{reseller.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {reseller.id} · {reseller.owner}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="text-[var(--text-primary)] truncate max-w-[220px]">
                      {reseller.territory.description}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {reseller.primaryZone} · {reseller.territory.pins.length} PINs
                    </div>
                  </td>

                  <td className="py-3 px-4 tabular-nums">
                    <div className="font-medium text-[var(--text-primary)]">{reseller.assignedSchoolsCount} schools</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{reseller.activeOrdersCount} active batches</div>
                  </td>

                  <td className="py-3 px-4 min-w-[110px]">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-medium text-[var(--text-primary)] tabular-nums">{cap}%</span>
                      <span className="text-[var(--text-muted)]">{reseller.cardsDelivered}</span>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${capColor}`} style={{ width: `${Math.min(cap, 100)}%` }} />
                    </div>
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 font-medium ${textClass}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                      <span>{statusText}</span>
                    </span>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {reseller.kyc.dpaSigned ? "DPA Verified" : "DPA Flagged"}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-2">
                      {reseller.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus?.(reseller, "active")}
                          className="text-xs font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {reseller.status === "suspension_pending" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus?.(reseller, "review_suspension")}
                          className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          Review Request
                        </button>
                      )}
                      {reseller.status === "active" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus?.(reseller, "suspended")}
                          className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                        >
                          Suspend
                        </button>
                      )}
                      {reseller.status === "suspended" && (
                        <button
                          type="button"
                          onClick={() => onChangeStatus?.(reseller, "active")}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Reinstate
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectReseller?.(reseller)}
                        title={`Inspect ${reseller.name}`}
                        aria-label={`Inspect ${reseller.name}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
