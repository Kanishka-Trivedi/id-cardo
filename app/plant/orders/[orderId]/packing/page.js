"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  Box,
  ArrowLeft,
  CheckCircle2,
  Scan,
  ShieldCheck,
  Building2,
  Lock,
  Layers,
  Truck,
} from "lucide-react";

function PackagingVerificationContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scannedClasses, setScannedClasses] = useState({});
  const [boxId, setBoxId] = useState("");
  const [sealId, setSealId] = useState("SEAL-90129");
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
      setBoxId(`BOX-${data.schoolId?.slice(-3) || "DEL"}-${orderId.slice(-3)}`);
    } catch (err) {
      console.error("Order not found:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleScanClass = (classGrade) => {
    setScannedClasses((prev) => ({
      ...prev,
      [classGrade]: true,
    }));
  };

  const handleScanAll = () => {
    if (!order?.classesBreakdown) return;
    const all = {};
    order.classesBreakdown.forEach((c) => {
      all[c.classGrade] = true;
    });
    setScannedClasses(all);
  };

  const allScanned =
    order?.classesBreakdown &&
    order.classesBreakdown.every((c) => scannedClasses[c.classGrade]);

  const handleSealBox = async (e) => {
    e.preventDefault();
    try {
      await manufacturerService.submitPacking(orderId, {
        boxId,
        tamperTapeId: sealId,
      });
      setActionSuccess(`Master Box ${boxId} sealed! Order ${orderId} is ready for carrier dispatch.`);
      setTimeout(() => {
        router.push(`/plant/orders/${orderId}/dispatch`);
      }, 1500);
    } catch (err) {
      alert("Error sealing box: " + err.message);
    }
  };

  if (loading) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Loading Packaging Station...">
          <div className="p-8 text-center text-xs text-slate-400">Loading packaging manifest...</div>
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
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Floor</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title={`Packaging & Sorting Verification: ${order.id}`}
        subtitle={`${order.schoolName} • Batch ${order.batchId} (${order.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/packing"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Packaging Jobs</span>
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

        {/* Packaging Protocol Alert */}
        <div className="p-4 bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-start gap-3">
          <Box className="w-5 h-5 text-[#8A5A2B] flex-shrink-0 mt-0.5" />
          <div className="text-xs text-[#2B2118] leading-relaxed">
            <span className="font-semibold">School & Cohort Packaging Protocol:</span> Cards must be grouped by class and section in sequential roll order inside protective inner sleeves. Scan the bundle barcode on each class sleeve to verify 100% itemization before applying the numbered tamper-evident seal tape.
          </div>
        </div>

        {/* Packaging Workflow Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Class Bundle Scanning Column */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Class Cohort Bundle Scan
                </h3>
                <p className="text-[11px] text-slate-500">Scan each class bundle barcode to verify master box inclusion</p>
              </div>
              <button
                type="button"
                onClick={handleScanAll}
                className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
              >
                Simulate Scan All
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {order.classesBreakdown?.map((cohort) => {
                const isScanned = scannedClasses[cohort.classGrade];
                return (
                  <div
                    key={cohort.classGrade}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      isScanned
                        ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                        : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                        isScanned ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                      }`}>
                        {isScanned ? <CheckCircle2 className="w-4 h-4" /> : <Scan className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <div className="font-bold">{cohort.classGrade} Bundle</div>
                        <div className="text-[10px] opacity-75">{cohort.count} Cards in Roll Sequence</div>
                      </div>
                    </div>

                    <div>
                      {isScanned ? (
                        <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          Scanned & Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleScanClass(cohort.classGrade)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 shadow-xs"
                        >
                          <Scan className="w-3 h-3" />
                          <span>Scan</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Master Box Sealing Form Column */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5 flex flex-col justify-between">
            <div className="space-y-4 text-xs">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Master Box Sealing & Labeling
                </h3>
                <p className="text-[11px] text-slate-500">Record tamper-evident security tape serial number</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Master Carton Box Identifier:
                </label>
                <input
                  type="text"
                  value={boxId}
                  onChange={(e) => setBoxId(e.target.value)}
                  className="w-full bg-[#F6F1E9] border border-[#D9CDB8] rounded-lg p-2.5 font-mono text-[#2B2118] font-bold focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/40"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[#2B2118] mb-1">
                  Tamper-Evident Security Seal Tape ID:
                </label>
                <input
                  type="text"
                  value={sealId}
                  onChange={(e) => setSealId(e.target.value)}
                  className="w-full bg-[#F6F1E9] border border-[#D9CDB8] rounded-lg p-2.5 font-mono text-[#2B2118] font-bold focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/40"
                  required
                />
                <span className="text-[10px] text-[#7A6A58]">
                  Serialized red holographic security tape applied over box flaps.
                </span>
              </div>

              <div className="p-3 bg-[#E9DFCF]/60 rounded-xl space-y-1.5 border border-[#D9CDB8] text-[#7A6A58]">
                <div className="flex justify-between font-medium">
                  <span>Destination Institution:</span>
                  <span className="font-semibold text-[#2B2118]">{order.schoolName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Master Box Cards:</span>
                  <span className="font-bold text-[#8A5A2B] font-mono">{order.totalQuantity} Cards</span>
                </div>
                <div className="flex justify-between">
                  <span>Sorting Status:</span>
                  <span className={`font-bold ${allScanned ? "text-[#4E6E58]" : "text-[#B5651D]"}`}>
                    {allScanned ? "All Cohorts Verified" : "Pending Scanning"}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D9CDB8] flex items-center justify-end gap-2">
              <Link
                href="/plant"
                className="px-3.5 py-2 text-xs font-medium text-[#7A6A58] hover:bg-[#E9DFCF] rounded-lg"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleSealBox}
                disabled={!allScanned}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FBF8F3] bg-[#8A5A2B] hover:bg-[#B5651D] rounded-lg shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Apply Security Seal & Route to Dispatch</span>
              </button>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function PackagingVerificationPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-slate-400">Loading packaging station...</div>
        </div>
      }
    >
      <PackagingVerificationContent />
    </React.Suspense>
  );
}
