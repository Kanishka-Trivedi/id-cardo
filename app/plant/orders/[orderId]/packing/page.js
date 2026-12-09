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
} from "@/components/ui/icons";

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
      <AppShell role="plant">
        <PageContainer title="Loading Packaging Station...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading packaging manifest...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell role="plant">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Production order not found.</p>
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg"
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
    <AppShell role="plant">
      <PageContainer
        title={`Packaging & Sorting Verification: ${order.id}`}
        subtitle={`${order.schoolName} • Batch ${order.batchId} (${order.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/packing"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Packaging Jobs</span>
            </Link>
          </div>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Packaging Workflow Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Class Bundle Scanning Column */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Class Cohort Bundle Scan
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Scan each class sleeve barcode before applying seal tape</p>
              </div>
              <button
                type="button"
                onClick={handleScanAll}
                className="text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] transition-colors cursor-pointer"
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
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${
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
                          className="inline-flex items-center gap-1 px-3 py-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-semibold rounded-lg hover:bg-[var(--bg-workspace)] shadow-2xs"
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
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-5 flex flex-col justify-between">
            <div className="space-y-4 text-xs">
              <div className="pb-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Master Box Sealing & Labeling
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">Record tamper-evident security tape serial number</p>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Master Carton Box Identifier:
                </label>
                <input
                  type="text"
                  value={boxId}
                  onChange={(e) => setBoxId(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 tabular-nums text-[var(--text-primary)] font-bold focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-primary)] mb-1">
                  Tamper-Evident Security Seal Tape ID:
                </label>
                <input
                  type="text"
                  value={sealId}
                  onChange={(e) => setSealId(e.target.value)}
                  className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 tabular-nums text-[var(--text-primary)] font-bold focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  required
                />
                <span className="text-[10px] text-[var(--text-muted)]">
                  Serialized red holographic security tape applied over box flaps.
                </span>
              </div>

              <div className="p-3 bg-[var(--bg-secondary)] rounded-xl space-y-1.5 border border-[var(--border-subtle)] text-[var(--text-muted)]">
                <div className="flex justify-between font-medium">
                  <span>Destination Institution:</span>
                  <span className="font-semibold text-[var(--text-primary)]">{order.schoolName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Master Box Cards:</span>
                  <span className="font-bold text-[var(--text-primary)] tabular-nums">{order.totalQuantity} Cards</span>
                </div>
                <div className="flex justify-between">
                  <span>Sorting Status:</span>
                  <span className={`font-bold ${allScanned ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
                    {allScanned ? "All Cohorts Verified" : "Pending Scanning"}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2">
              <Link
                href="/plant"
                className="px-3.5 py-2 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-hover)] rounded-lg"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleSealBox}
                disabled={!allScanned}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading packaging station...</div>
        </div>
      }
    >
      <PackagingVerificationContent />
    </React.Suspense>
  );
}
