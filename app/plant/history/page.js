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
} from "lucide-react";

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
    <AppShell currentRole="plant">
      <PageContainer
        title="Production Order History & Audit Archive"
        subtitle="Searchable electronic manifest of all completed, QC-certified, and courier-delivered card production runs (NCR-NOIDA-01)"
        actions={
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Production Archive (CSV)</span>
          </button>
        }
      >
        {/* Export Feedback */}
        {exportNotice && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
          <div className="relative w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search history by Order ID, School, or AWB..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {filtered.length} Completed Batches Archived
          </span>
        </div>

        {/* History Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading production archive...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No completed orders found in archive.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Batch</th>
                    <th className="py-3 px-4">Client School</th>
                    <th className="py-3 px-4">Manufactured Volume</th>
                    <th className="py-3 px-4">Carrier & Air Waybill</th>
                    <th className="py-3 px-4">Signed Receipt (POD)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/plant/jobs/${ord.id}`}
                          className="font-bold text-slate-900 hover:text-emerald-600 font-mono block"
                        >
                          {ord.id}
                        </Link>
                        <span className="font-mono text-[10px] text-slate-400">Batch: {ord.batchId}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{ord.schoolName}</div>
                        <div className="text-[10px] text-slate-500">{ord.batchName}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 font-mono">
                          {ord.totalQuantity} Cards
                        </span>
                        <div className="text-[10px] text-emerald-700">100% Passed QC</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-700">
                          {ord.dispatchDetails?.carrier || "BlueDart Express"}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          AWB: {ord.dispatchDetails?.trackingAwb}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {ord.dispatchDetails?.signedBy ? (
                          <div className="text-emerald-800 font-medium">
                            {ord.dispatchDetails.signedBy}
                            <div className="text-[10px] text-slate-400">{ord.dispatchDetails.deliveredAt}</div>
                          </div>
                        ) : (
                          <span className="text-amber-700 font-medium">In Transit</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusChip
                          status={ord.stage === "delivered" ? "approved" : "active"}
                          label={ord.stage === "delivered" ? "Delivered" : "Dispatched"}
                        />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/plant/jobs/${ord.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100"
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
