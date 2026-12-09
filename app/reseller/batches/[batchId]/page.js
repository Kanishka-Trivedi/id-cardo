"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Layers,
  ArrowLeft,
  Eye,
  Send,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  Hash,
  ShieldCheck,
  FileCheck,
  Package,
} from "@/components/ui/icons";

function BatchDetailContent() {
  const params = useParams();
  const router = useRouter();
  const batchId = params.batchId;

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (batchId) {
      loadBatch();
    }
  }, [batchId]);

  const loadBatch = async () => {
    try {
      const data = await resellerService.getBatchById(batchId);
      setBatch(data);
    } catch (err) {
      console.error("Batch not found:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProof = async () => {
    try {
      await resellerService.submitBatchProof(batchId);
      setActionSuccess("Proof successfully dispatched to School Principal for digital sign-off.");
      loadBatch();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert("Failed to submit proof: " + err.message);
    }
  };

  if (loading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Loading Batch Details...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading batch telemetry...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!batch) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Batch Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">The requested batch could not be found or access is unauthorized.</p>
            <Link
              href="/reseller/batches"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Batches</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title={batch.batchName}
        subtitle={`Batch Reference: ${batch.id} • ${batch.schoolName}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/batches"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Batches</span>
            </Link>

            <Link
              href={`/reseller/batches/${batch.id}/proof`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect Proof</span>
            </Link>

            {batch.status === "proof_generated" && (
              <button
                onClick={handleSubmitProof}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit for Approval</span>
              </button>
            )}

            {batch.plantOrderId && (
              <Link
                href={`/reseller/orders/${batch.plantOrderId}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
              >
                <Package className="w-3.5 h-3.5" />
                <span>Plant Order {batch.plantOrderId}</span>
              </Link>
            )}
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

        {/* Batch Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Institution & Group</div>
            <div className="font-bold text-[var(--text-primary)] text-sm">{batch.schoolName}</div>
            <div className="text-xs text-[var(--text-secondary)]">School ID: {batch.schoolId}</div>
            <div className="text-xs text-amber-700 font-medium">Data Group: {batch.groupId}</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Template & Volume</div>
            <div className="font-bold text-[var(--text-primary)] text-sm">{batch.templateName}</div>
            <div className="text-xs text-[var(--text-secondary)]">Template ID: {batch.templateId}</div>
            <div className="text-xs text-amber-700 font-bold">{batch.cardCount} Cards Compiled</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Approval Status</div>
            <div className="mt-1">
              <StatusChip
                status={
                  batch.status === "proof_approved"
                    ? "approved"
                    : batch.status === "sent_to_plant"
                    ? "active"
                    : "pending"
                }
                label={batch.status.replace(/_/g, " ").toUpperCase()}
              />
            </div>
            {batch.schoolApprovedAt && (
              <div className="text-[11px] text-emerald-700 font-medium">
                Signed by: {batch.schoolApprovedAt}
              </div>
            )}
          </div>
        </div>

        {/* Cryptographic SHA-256 Digest Card */}
        <div className="p-4 bg-slate-900 text-white rounded-xl shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-200">Cryptographic Pre-Press Digest (SHA-256)</span>
            </div>
            <span className="text-[10px] text-[var(--text-muted)] uppercase">Tamper Evident Seal</span>
          </div>
          <div className="tabular-nums text-xs text-amber-300 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700 break-all select-all">
            {batch.hashDigest}
          </div>
          <p className="text-[10px] text-[var(--text-muted)]">
            This SHA-256 fingerprint freezes the mapped student data and template at generation. Any modification after proof sign-off invalidates the print order.
          </p>
        </div>

        {/* Audit Pipeline Timeline */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Batch Lifecycle Timeline
          </h3>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[var(--text-primary)]">Batch Generated & Proof Compiled</div>
                <div className="text-[11px] text-[var(--text-muted)]">{batch.generatedAt} by Rajesh Singhania</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                batch.schoolApprovedAt ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
              }`}>
                {batch.schoolApprovedAt ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[var(--text-primary)]">School Admin Digital Sign-Off</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {batch.schoolApprovedAt || "Awaiting digital sign-off by Principal."}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                batch.plantOrderId ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
              }`}>
                <Printer className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[var(--text-primary)]">Manufacturing Plant Print Dispatch</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {batch.plantOrderId ? `Dispatched to plant hub under Order ID ${batch.plantOrderId}` : "Pending school approval before unwatermarked files release."}
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerBatchDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading batch details...</div>
        </div>
      }
    >
      <BatchDetailContent />
    </React.Suspense>
  );
}
