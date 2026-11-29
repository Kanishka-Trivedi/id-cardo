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
} from "lucide-react";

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
    <AppShell currentRole="reseller">
      <PageContainer
        title="Proof Downloads & Assets Center"
        subtitle="Access watermarked proof sheets and design specification guidelines governed by Decision D2"
      >
        {/* Success Alert */}
        {downloadSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{downloadSuccess}</span>
          </div>
        )}

        {/* Decision D2 Mandatory Policy Alert */}
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <span className="font-semibold">Statutory Security Notice (Decision D2):</span> Resellers have full access to download watermarked digital proofs marked <em>"DIGITAL PROOF - NOT FOR ISSUE"</em> for client school verification. In strict accordance with platform security policy D2, un-watermarked high-resolution 300 DPI production files with bleeds are never downloadable to workstation endpoints and are instead pushed directly to certified plant machines over encrypted pipelines.
          </div>
        </div>

        {/* Downloadable Assets Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Available Digital Proof Documents
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              {downloads.length} Proof Packages Ready
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading download registry...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4">Document Title</th>
                    <th className="py-3 px-4">Batch ID</th>
                    <th className="py-3 px-4">File Size</th>
                    <th className="py-3 px-4">Security Policy</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {downloads.map((dl) => (
                    <tr key={dl.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-600 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-slate-900">{dl.title}</span>
                            <div className="text-[10px] text-slate-400">{dl.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/reseller/batches/${dl.batchId}`}
                          className="font-mono text-amber-600 hover:underline font-semibold"
                        >
                          {dl.batchId}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-slate-600 font-mono">{dl.size}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <Lock className="w-3 h-3 text-amber-600" />
                          <span>Watermark Enforced</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDownload(dl)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm transition-colors"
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
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-600">
          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-slate-500" />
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
