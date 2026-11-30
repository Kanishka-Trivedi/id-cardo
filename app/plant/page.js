"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  Factory,
  Inbox,
  CheckSquare,
  ShieldCheck,
  Box,
  Truck,
  PlayCircle,
  Search,
  Filter,
  ArrowRight,
  AlertTriangle,
  Clock,
  Printer,
  Hash,
  Eye,
  MessageSquare,
  Sparkles,
  Layers,
  Cpu,
} from "lucide-react";

export default function PlantDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orderList, prodStats] = await Promise.all([
        manufacturerService.getOrders(),
        manufacturerService.getProductionStats(),
      ]);
      setOrders(orderList);
      setStats(prodStats);
    } catch (err) {
      console.error("Failed to load plant telemetry:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.resellerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === "all" || o.stage === stageFilter;
    const matchesPriority = priorityFilter === "all" || o.priority === priorityFilter;
    return matchesSearch && matchesStage && matchesPriority;
  });

  const getStageBadge = (stage) => {
    switch (stage) {
      case "incoming":
        return <StatusChip status="pending" label="Incoming Order" />;
      case "prepress_review":
        return <StatusChip status="in_review" label="Pre-press Review" />;
      case "clarification":
        return <StatusChip status="rejected" label="Clarification Hold" />;
      case "accepted_queued":
        return <StatusChip status="active" label="Accepted & Queued" />;
      case "printing":
        return <StatusChip status="active" label="Printing on Floor" />;
      case "qc_pending":
        return <StatusChip status="in_review" label="QC Pending" />;
      case "packing_ready":
        return <StatusChip status="pending" label="Ready for Packing" />;
      case "dispatched":
        return <StatusChip status="approved" label="Dispatched (Air)" />;
      case "delivered":
        return <StatusChip status="approved" label="Delivered" />;
      default:
        return <StatusChip status="neutral" label={stage} />;
    }
  };

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title="Manufacturing Floor Operations"
        subtitle="ID Cardo Central Print Facility (NCR-NOIDA-01) • Pre-press validation, industrial press queue, and QC packaging"
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>Production Queue</span>
            </Link>
            <Link
              href="/plant/reports"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Plant Telemetry</span>
            </Link>
          </div>
        }
      >
        {/* Plant Facility Banner */}
        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
              <Factory className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-wide">NCR Central Print Facility</span>
                <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  FACILITY: NCR-NOIDA-01
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Lead: Anil Verma • 4 Industrial Dye-Sub Press Lines • Peak: 25,000 Cards/Day
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase font-medium">Daily Floor Load</div>
              <div className="font-bold text-emerald-400 text-sm mt-0.5">
                {stats?.utilizationPercent || 74}% Active
              </div>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase font-medium">First-Pass Yield</div>
              <div className="font-bold text-emerald-300 text-sm mt-0.5">
                {stats?.firstPassYield || "99.4%"}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Production KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Incoming & Pre-press</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{stats?.incomingCount ?? 2} Orders</div>
            <div className="text-[10px] text-blue-600 mt-0.5 flex items-center gap-1 font-medium">
              <CheckSquare className="w-3 h-3" />
              <span>Awaiting 300 DPI Preflight</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-700 uppercase">Printing Floor</div>
            <div className="text-xl font-bold text-emerald-800 mt-1">{stats?.queuedCount ?? 2} Orders</div>
            <div className="text-[10px] text-emerald-600 mt-0.5 flex items-center gap-1 font-medium">
              <PlayCircle className="w-3 h-3" />
              <span>Lines #1, #2 Running</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-amber-700 uppercase">QC & Packaging</div>
            <div className="text-xl font-bold text-amber-800 mt-1">{stats?.qcPendingCount ?? 2} Orders</div>
            <div className="text-[10px] text-amber-600 mt-0.5 flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3 h-3" />
              <span>Yield & Barcode Scan</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-semibold text-indigo-700 uppercase">Dispatched (BlueDart)</div>
            <div className="text-xl font-bold text-indigo-800 mt-1">{stats?.dispatchedCount ?? 2} Orders</div>
            <div className="text-[10px] text-indigo-600 mt-0.5 flex items-center gap-1 font-medium">
              <Truck className="w-3 h-3" />
              <span>Express Air Manifest</span>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Order ID, School, Batch, or Reseller..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Stages</option>
              <option value="incoming">Incoming</option>
              <option value="prepress_review">Pre-press Review</option>
              <option value="clarification">Clarification Hold</option>
              <option value="accepted_queued">Queued</option>
              <option value="printing">Printing</option>
              <option value="qc_pending">QC Pending</option>
              <option value="packing_ready">Ready for Packing</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="standard">Standard</option>
            </select>
          </div>
        </div>

        {/* Incoming Manufacturing Orders Table (P-01) */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Inbox className="w-4 h-4 text-emerald-600" />
              <span>Incoming Approved Production Orders ({filteredOrders.length})</span>
            </div>
            <span className="text-[11px] text-slate-500">
              Only Principal-approved batches released to plant queue
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading incoming orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">No matching production orders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Order ID & Priority</th>
                    <th className="py-3 px-4">Institution & Batch</th>
                    <th className="py-3 px-4">Card Specifications</th>
                    <th className="py-3 px-4">Quantity</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/plant/jobs/${ord.id}`}
                            className="font-bold text-slate-900 hover:text-emerald-600 transition-colors font-mono"
                          >
                            {ord.id}
                          </Link>
                          {ord.priority === "urgent" && (
                            <span className="text-[9px] uppercase font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                              Urgent
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                          Recv: {ord.receivedAt}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{ord.schoolName}</div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[220px]">
                          {ord.batchName} ({ord.batchId})
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Reseller: {ord.resellerName}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-700">{ord.cardType}</div>
                        <div className="text-[10px] text-emerald-700">
                          Template: {ord.templateName}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
                          {ord.totalQuantity} Cards
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {getStageBadge(ord.stage)}
                        {ord.assignedLine && (
                          <div className="text-[10px] text-slate-500 mt-1">
                            {ord.assignedLine}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* Conditional action buttons depending on stage */}
                          {ord.stage === "clarification" ? (
                            <Link
                              href={`/plant/orders/${ord.id}/clarification`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>Clarify</span>
                            </Link>
                          ) : ord.stage === "incoming" || ord.stage === "prepress_review" ? (
                            <Link
                              href={`/plant/orders/${ord.id}/prepress`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 rounded-md hover:bg-emerald-700 shadow-sm"
                            >
                              <CheckSquare className="w-3 h-3" />
                              <span>Pre-press</span>
                            </Link>
                          ) : ord.stage === "qc_pending" ? (
                            <Link
                              href={`/plant/orders/${ord.id}/qc`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100"
                            >
                              <ShieldCheck className="w-3 h-3" />
                              <span>QC Check</span>
                            </Link>
                          ) : ord.stage === "packing_ready" ? (
                            <Link
                              href={`/plant/orders/${ord.id}/packing`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100"
                            >
                              <Box className="w-3 h-3" />
                              <span>Pack</span>
                            </Link>
                          ) : (
                            <Link
                              href={`/plant/jobs/${ord.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Inspect</span>
                            </Link>
                          )}
                        </div>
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
