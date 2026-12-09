"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Download,
  FileText,
  ShieldCheck,
  ShieldAlert,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
} from "@/components/ui/icons";

export default function ResellerDownloadsPage() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(null);

  useEffect(() => {
    loadDownloads();
  }, []);

  const loadDownloads = async () => {
    try {
      const data = await resellerService.getDownloads();
      setDownloads(data);
    } catch (err) {
      console.error("Failed to load downloads:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (file) => {
    setDownloadSuccess(`Initiated secure download for "${file.title}" (Watermark Enforced).`);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Proof Downloads & Assets Center"
        subtitle="Access watermarked proof sheets and design specification guidelines governed by Decision D2"
      >
        {/* Success Alert */}
        {downloadSuccess && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{downloadSuccess}</span>
          </div>
        )}

        {/* Decision D2 Mandatory Policy Note */}
        <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>
            Decision D2 policy: Downloads contain watermarked preview proofs only; print-ready 300 DPI files dispatch directly to certified plants upon school approval.
          </span>
        </p>

        {/* Downloadable Assets Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 flex items-center justify-between">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Available Digital Proof Documents
            </div>
            <span className="text-[11px] text-[var(--text-muted)] font-medium">
              {downloads.length} Proof Packages Ready
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading download registry...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Document Title</th>
                    <th className="py-2.5 px-4">Batch ID</th>
                    <th className="py-2.5 px-4">File Size</th>
                    <th className="py-2.5 px-4">Security Policy</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {downloads.map((dl) => (
                    <tr key={dl.id} className="hover:bg-[var(--bg-workspace)] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-600 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-[var(--text-primary)]">{dl.title}</span>
                            <div className="text-[10px] text-[var(--text-muted)]">{dl.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/reseller/batches/${dl.batchId}`}
                          className="tabular-nums text-amber-600 hover:underline font-semibold"
                        >
                          {dl.batchId}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[var(--text-secondary)] tabular-nums">{dl.size}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded-md border border-[var(--border-subtle)]">
                          <Lock className="w-3 h-3 text-amber-600" />
                          <span>Watermark Enforced</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDownload(dl)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Proof PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Security Policy FAQ Box */}
        <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl space-y-2 text-xs text-[var(--text-secondary)]">
          <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Why are production print files not available for local download?</span>
          </div>
          <p className="leading-relaxed">
            School identity credentials require high security against local duplication and fraudulent printing. By routing production RIP files directly to vetted manufacturing hubs with hardware-level security modules, ID Cardo eliminates the risk of card templates and student biometric portraits leaking via intermediary local workstations.
          </p>
        </div>
      </PageContainer>
    </AppShell>
  );
}
