"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Printer,
  FileCheck,
  Building2,
  Send,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Hash,
} from "lucide-react";

export default function ResellerBatchesPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      const data = await resellerService.getBatches();
      setBatches(data);
    } catch (err) {
      console.error("Failed to load batches:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitToSchool = async (batchId) => {
    try {
      await resellerService.submitBatchProof(batchId);
      setActionSuccess(`Batch ${batchId} proof submitted to School Admin for digital sign-off.`);
      loadBatches();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert("Failed to submit proof: " + err.message);
    }
  };

  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      b.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.schoolName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "draft":
        return <StatusChip status="draft" label="Draft Batch" />;
      case "proof_generated":
        return <StatusChip status="pending" label="Proof Generated" />;
      case "pending_school_approval":
        return <StatusChip status="in_review" label="Pending School Sign-Off" />;
      case "proof_approved":
        return <StatusChip status="approved" label="Approved by School" />;
      case "sent_to_plant":
        return <StatusChip status="active" label="Sent to Plant" />;
      default:
        return <StatusChip status="neutral" label={status} />;
    }
  };

  return (
    <AppShell currentRole="reseller">
      <PageContainer
        title="Card Batch Operations"
        subtitle="Manage end-to-end identity card generation batches, watermarked proof approvals, and plant print dispatches"
        actions={
          <Link
            href="/reseller/batches/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Generate New Batch</span>
          </Link>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Operational Overview Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-medium text-slate-500">Total Batches</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{batches.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Across assigned schools</div>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-medium text-amber-700">Awaiting School Sign-Off</div>
            <div className="text-xl font-bold text-amber-800 mt-1">
              {batches.filter((b) => b.status === "pending_school_approval" || b.status === "proof_generated").length}
            </div>
            <div className="text-[10px] text-amber-600 mt-0.5">Watermarked digital proofs</div>
          </div>
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="text-[11px] font-medium text-emerald-700">Approved & Ready</div>
            <div className="text-xl font-bold text-emerald-800 mt-1">
              {batches.filter((b) => b.status === "proof_approved").length}
            </div>
            <div className="text-[10px] text-emerald-600 mt-0.5">Ready for plant order</div>
          </div>
          <div className="p-4 bg-[#FBF8F3] border border-[#D9CDB8] rounded-xl shadow-sm">
            <div className="text-[11px] font-medium text-[#8A5A2B]">Sent to Plant Hub</div>
            <div className="text-xl font-bold text-[#2B2118] mt-1">
              {batches.filter((b) => b.status === "sent_to_plant").length}
            </div>
            <div className="text-[10px] text-[#7A6A58] mt-0.5">Active print queue</div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by batch name, ID or school..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="all">All Statuses</option>
              <option value="proof_generated">Proof Generated</option>
              <option value="pending_school_approval">Pending School Approval</option>
              <option value="proof_approved">Proof Approved</option>
              <option value="sent_to_plant">Sent to Plant</option>
            </select>
          </div>
        </div>

        {/* Batches Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading card batches...</div>
          ) : filteredBatches.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Layers className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No matching card batches found.</p>
              <Link
                href="/reseller/batches/new"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100"
              >
                <Plus className="w-3.5 h-3.5" />
                Launch 10-Step Batch Generator
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Batch Identity</th>
                    <th className="py-3 px-4">Assigned School</th>
                    <th className="py-3 px-4">Template & Cards</th>
                    <th className="py-3 px-4">Cryptographic Hash</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredBatches.map((batch) => (
                    <tr key={batch.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/reseller/batches/${batch.id}`}
                          className="font-semibold text-slate-900 hover:text-amber-600 transition-colors block"
                        >
                          {batch.batchName}
                        </Link>
                        <span className="font-mono text-[10px] text-slate-400">{batch.id}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 font-medium">{batch.schoolName}</div>
                        <div className="text-[10px] text-slate-400">Gen: {batch.generatedAt}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-700">{batch.templateName}</div>
                        <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                          {batch.cardCount} Cards
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-200 max-w-[190px] truncate">
                          <Hash className="w-2.5 h-2.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{batch.hashDigest}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {getStatusBadge(batch.status)}
                        {batch.schoolApprovedAt && (
                          <div className="text-[9px] text-emerald-700 mt-1">
                            Approved: {batch.schoolApprovedAt}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/reseller/batches/${batch.id}/proof`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors"
                            title="Inspect Watermarked Proof"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Proof</span>
                          </Link>

                          {batch.status === "proof_generated" && (
                            <button
                              onClick={() => handleSubmitToSchool(batch.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700 transition-colors shadow-sm"
                              title="Submit for School Principal Approval"
                            >
                              <Send className="w-3 h-3" />
                              <span>Submit</span>
                            </button>
                          )}

                          <Link
                            href={`/reseller/batches/${batch.id}`}
                            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                            title="Batch Details"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Decision D2 / Print-Ready File Policy Notice */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-800">Direct-to-Plant Pipeline (Decision D2):</span> Resellers review and download watermarked digital proofs marked <em>"DIGITAL PROOF - NOT FOR ISSUE"</em>. Once the School Admin approves the batch, raw un-watermarked high-resolution 300 DPI production files are automatically dispatched directly to the certified manufacturing plant to prevent counterfeiting.
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
