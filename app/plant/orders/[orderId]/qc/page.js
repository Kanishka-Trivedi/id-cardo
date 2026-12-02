"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Box,
  Layers,
  FileCheck,
  User,
  Plus,
} from "lucide-react";

function QualityControlContent() {
  const params = useParams();
  const router = useRouter();
  const { workflowState, advanceOrderStage } = useWorkflow();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [goodCount, setGoodCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [defectReason, setDefectReason] = useState("Lamination Micro-Bubble");
  const [inspectorNotes, setInspectorNotes] = useState("Visual lamination inspection passed. 100% chip contactless coupling verified.");
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await manufacturerService.getOrderById(orderId);
      setOrder(data);
      setGoodCount(data.totalQuantity);
    } catch (err) {
      const wfOrd = (workflowState?.orders || []).find((o) => o.id === orderId);
      if (wfOrd) {
        setOrder({
          id: wfOrd.id,
          batchId: wfOrd.batchId,
          batchName: wfOrd.orderName,
          schoolName: wfOrd.schoolName,
          totalQuantity: wfOrd.studentCount || 1,
        });
        setGoodCount(wfOrd.studentCount || 1);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQC = async (e) => {
    e.preventDefault();
    try {
      await manufacturerService.submitQC(orderId, {
        goodCount: Number(goodCount),
        rejectedCount: Number(rejectedCount),
        defectReason: rejectedCount > 0 ? defectReason : "None",
      }).catch(() => null);
      advanceOrderStage(
        orderId,
        "packaged_dispatched",
        "Okhla Manufacturing Plant",
        `QC certified (${goodCount} passed, ${rejectedCount} rejected); ready for class-wise packing & dispatch`
      );
      setActionSuccess(`QC Certified! Order ${orderId} moved to Packaging & Dispatch.`);
      setTimeout(() => {
        router.push(`/plant/orders/${orderId}/dispatch`);
      }, 1200);
    } catch (err) {
      alert("Error submitting QC: " + err.message);
    }
  };

  if (loading) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Loading Quality Control...">
          <div className="p-8 text-center text-xs text-slate-400">Loading QC checklist...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Production order not found.</p>
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Queue</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title={`Quality Inspection: ${order.id}`}
        subtitle={`${order.schoolName} • Batch ${order.batchId} (${order.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/qc"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All QC Runs</span>
            </Link>
          </div>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Quality Standard Policy Banner */}
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-950 leading-relaxed">
            <span className="font-semibold">ISO/IEC 7810 ID-1 Quality Standard:</span> Every manufactured batch undergoes 100% optical character recognition (OCR) and RFID field coupling inspection before packaging. Any defective card logged here triggers immediate automated priority remake on the designated press line.
          </div>
        </div>

        {/* QC Logging Form Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-2xl mx-auto space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Floor Quality Inspection Log
              </h3>
              <p className="text-[11px] text-slate-500">Record good units and tag reject classifications</p>
            </div>
            <StatusChip status="in_review" label="Inspection in Progress" />
          </div>

          <form onSubmit={handleSubmitQC} className="space-y-4 text-xs">
            {/* Quantity Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Good Quality Passed Count:
                </label>
                <input
                  type="number"
                  value={goodCount}
                  onChange={(e) => setGoodCount(Number(e.target.value) || 0)}
                  max={order.totalQuantity}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono font-bold text-emerald-800 text-sm focus:ring-1 focus:ring-emerald-500"
                  required
                />
                <span className="text-[10px] text-slate-400">Total batch volume: {order.totalQuantity} cards</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Defective / Rejected Count:
                </label>
                <input
                  type="number"
                  value={rejectedCount}
                  onChange={(e) => setRejectedCount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono font-bold text-rose-700 text-sm focus:ring-1 focus:ring-rose-500"
                  required
                />
                <span className="text-[10px] text-slate-400">Triggers free instant remake</span>
              </div>
            </div>

            {/* Defect Tagging if rejected count > 0 */}
            {rejectedCount > 0 && (
              <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl space-y-2">
                <label className="block font-semibold text-rose-900">
                  Primary Defect Reason:
                </label>
                <select
                  value={defectReason}
                  onChange={(e) => setDefectReason(e.target.value)}
                  className="w-full bg-white border border-rose-300 rounded-lg p-2 text-xs focus:ring-1 focus:ring-rose-500"
                >
                  <option value="Lamination Micro-Bubble">Lamination Micro-Bubble / Foil Crease</option>
                  <option value="Color Ribbon Misalignment">Color Ribbon Misalignment / Banding Streak</option>
                  <option value="RFID Chip Antenna Defect">RFID MIFARE Chip Inactive / Weak Coupling</option>
                  <option value="Corner Die-Cut Burring">Edge Burring / Uneven Die-Cut Trim</option>
                  <option value="Surface Scratch">Packaging Transport Scratch</option>
                </select>
              </div>
            )}

            {/* Inspector Notes */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Quality Inspector Sign-off Notes:
              </label>
              <textarea
                rows={3}
                value={inspectorNotes}
                onChange={(e) => setInspectorNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Quality Summary */}
            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-slate-600 border border-slate-200">
              <div className="flex justify-between">
                <span>Inspector:</span>
                <span className="font-semibold text-slate-800">Anil Verma (ID Cardo Plant QA Lead)</span>
              </div>
              <div className="flex justify-between">
                <span>Pass Rate:</span>
                <span className="font-bold text-emerald-700 font-mono">
                  {order.totalQuantity > 0
                    ? Math.round((goodCount / order.totalQuantity) * 100)
                    : 100}%
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Link
                href="/plant/queue"
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Certify Quality & Send to Packing</span>
              </button>
            </div>
          </form>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function QualityControlPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-slate-400">Loading QC workspace...</div>
        </div>
      }
    >
      <QualityControlContent />
    </React.Suspense>
  );
}
