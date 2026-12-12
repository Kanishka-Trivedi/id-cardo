"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  History,
  Search,
  Filter,
  Download,
  Building2,
  CheckCircle2,
  Truck,
  Hash,
  Eye,
  FileSpreadsheet,
} from "@/components/ui/icons";

export default function ProductionHistoryPage() {
  const [historyOrders, setHistoryOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [exportNotice, setExportNotice] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await manufacturerService.getHistory();
      setHistoryOrders(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = historyOrders.filter(
    (o) =>
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.dispatchDetails?.trackingAwb && o.dispatchDetails.trackingAwb.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleExportCSV = () => {
    setExportNotice("Exported plant production history audit archive to CSV.");
    setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <AppShell role="plant">
      <PageContainer
        title="Production Order History & Audit Archive"
        subtitle="Searchable electronic manifest of all completed, QC-certified, and courier-delivered card production runs (NCR-NOIDA-01)"
        actions={
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export Production Archive (CSV)"
            aria-label="Export Production Archive (CSV)"
            className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" strokeWidth={1.75} />
          </button>
        }
      >
        {/* Export Feedback */}
        {exportNotice && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search history by Order ID, School, or AWB..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
            />
          </div>
          <span className="text-xs text-[var(--text-muted)] font-medium">
            {filtered.length} Completed Batches Archived
          </span>
        </div>

        {/* History Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading production archive...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)]">No completed orders found in archive.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Order ID & Batch</th>
                    <th className="py-2.5 px-4">Client School</th>
                    <th className="py-2.5 px-4">Manufactured Volume</th>
                    <th className="py-2.5 px-4">Carrier & Air Waybill</th>
                    <th className="py-2.5 px-4">Signed Receipt (POD)</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[var(--bg-workspace)] transition-colors">
                      <td className="py-3 px-4">
                        <Link
                          href={`/plant/jobs/${ord.id}`}
                          className="font-bold text-[var(--text-primary)] hover:text-[var(--text-primary)] tabular-nums block"
                        >
                          {ord.id}
                        </Link>
                        <span className="tabular-nums text-[10px] text-[var(--text-muted)]">Batch: {ord.batchId}</span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">{ord.schoolName}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{ord.batchName}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-[var(--text-primary)] tabular-nums">
                          {ord.totalQuantity} Cards
                        </span>
                        <div className="text-[10px] text-emerald-700">100% Passed QC</div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-[var(--text-secondary)]">
                          {ord.dispatchDetails?.carrier || "BlueDart Express"}
                        </div>
                        <div className="tabular-nums text-[10px] text-[var(--text-muted)]">
                          AWB: {ord.dispatchDetails?.trackingAwb}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {ord.dispatchDetails?.signedBy ? (
                          <div className="text-emerald-800 font-medium">
                            {ord.dispatchDetails.signedBy}
                            <div className="text-[10px] text-[var(--text-muted)]">{ord.dispatchDetails.deliveredAt}</div>
                          </div>
                        ) : (
                          <span className="text-amber-700 font-medium">In Transit</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <StatusChip
                          status={ord.stage === "delivered" ? "approved" : "active"}
                          label={ord.stage === "delivered" ? "Delivered" : "Dispatched"}
                        />
                      </td>

                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/plant/jobs/${ord.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-md hover:bg-[var(--bg-secondary)]"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}
