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
  Printer,
  ArrowLeft,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  Building2,
  Lock,
  QrCode,
  Users,
  Search,
  CheckSquare,
} from "@/components/ui/icons";

function PrintJobDetailContent() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.jobId;

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSide, setActiveSide] = useState("front");
  const [studentSearch, setStudentSearch] = useState("");

  useEffect(() => {
    if (jobId) {
      loadJob();
    }
  }, [jobId]);

  const loadJob = async () => {
    try {
      const data = await manufacturerService.getJobDetail(jobId);
      setJob(data);
    } catch (err) {
      console.error("Job not found:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppShell role="plant">
        <PageContainer title="Loading Print Job...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading approved production stream...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!job) {
    return (
      <AppShell role="plant">
        <PageContainer title="Job Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Print job could not be located in plant registry.</p>
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Queue</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const approvedStudents = job.approvedRecords || [];
  const filteredStudents = approvedStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.rollNo.includes(studentSearch)
  );

  return (
    <AppShell role="plant">
      <PageContainer
        title={`Print Job: ${job.id}`}
        subtitle={`${job.schoolName} • Batch ${job.batchId} (${job.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Production Queue</span>
            </Link>

            <Link
              href={`/plant/orders/${job.id}/qc`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] rounded-lg shadow-2xs transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Proceed to QC</span>
            </Link>
          </div>
        }
      >
        {/* Top Job Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Assigned Press Line</div>
            <div className="text-xs font-bold text-[var(--text-primary)]">{job.assignedLine || "Press Line #1"}</div>
            <div className="text-[10px] text-emerald-700 font-medium">Status: {job.stage.toUpperCase()}</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Total Quantity</div>
            <div className="text-xs font-bold text-[var(--text-primary)] tabular-nums">{job.totalQuantity} CR80 Cards</div>
            <div className="text-[10px] text-[var(--text-muted)]">100% Pre-press Passed</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Template Applied</div>
            <div className="text-xs font-bold text-[var(--text-primary)] truncate">{job.templateName}</div>
            <div className="text-[10px] text-[var(--text-muted)]">Ref: {job.templateId}</div>
          </div>

          <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs space-y-1">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">School Sign-Off</div>
            <div className="text-xs font-bold text-[var(--text-primary)] truncate">{job.schoolApprovalSignOff}</div>
            <div className="text-[10px] text-emerald-600 tabular-nums">Digital Signature Valid</div>
          </div>
        </div>

        {/* Unwatermarked Production Preview & Cohort Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Visual 300 DPI Production Card (Left 1 col) */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>300 DPI Dye-Sub Stream</span>
                </div>
                <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-0.5 rounded-lg text-xs">
                  <button
                    onClick={() => setActiveSide("front")}
                    className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                      activeSide === "front" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    Front
                  </button>
                  <button
                    onClick={() => setActiveSide("back")}
                    className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                      activeSide === "back" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                    }`}
                  >
                    Back
                  </button>
                </div>
              </div>

              {/* Rendered Card Canvas */}
              <div className="p-3 sm:p-6 bg-[var(--bg-secondary)] rounded-xl my-4 flex items-center justify-center">
                {activeSide === "front" ? (
                  <div className="w-full max-w-[280px] h-[175px] rounded-xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-3.5 shadow-lg relative overflow-hidden border border-white/20 flex flex-col justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[var(--bg-card)]/20 flex items-center justify-center text-[9px] font-bold">
                        DPS
                      </div>
                      <div className="text-[9px] font-bold leading-tight">
                        DELHI PUBLIC SCHOOL
                      </div>
                    </div>

                    <div className="flex items-center gap-3 my-auto">
                      <img
                        src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop"
                        alt="Sample"
                        className="w-12 h-14 rounded object-cover border border-white/40"
                      />
                      <div className="text-left text-xs space-y-0.5">
                        <div className="font-bold text-amber-300 text-[11px]">Aarav Sharma</div>
                        <div className="text-[9px] text-white/90">Class 6 - Section A</div>
                        <div className="text-[8px] text-white/70">Adm: ICR-2026-9041</div>
                        <div className="text-[8px] text-white/70">Blood: O+</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[7px] text-white/70 pt-1 border-t border-white/10">
                      <span>UNWATERMARKED PRESS FILE</span>
                      <QrCode className="w-2.5 h-2.5" />
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-[280px] h-[175px] rounded-xl bg-slate-900 text-white p-3.5 shadow-lg relative overflow-hidden border border-white/20 flex flex-col justify-between">
                    <div className="text-center border-b border-slate-700 pb-1">
                      <div className="text-[9px] font-bold text-amber-300">GENERAL TERMS</div>
                    </div>
                    <div className="text-[8px] text-slate-300 space-y-0.5">
                      <div>Return if found to school office.</div>
                      <div>Emergency: +91 98110 11223</div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-700 text-[7px]">
                      <span>Authorized Signatory</span>
                      <QrCode className="w-3 h-3 text-[var(--text-muted)]" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="text-[10px] text-[var(--text-muted)] tabular-nums bg-[var(--bg-workspace)] p-2 rounded border border-[var(--border-subtle)]">
              SHA-256: {job.sha256Hash?.slice(0, 24)}...
            </div>
          </div>

          {/* Class Breakdown & Approved Student Records (Right 2 cols) */}
          <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4">
            {/* Class breakdown badges */}
            <div className="pb-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                Class Breakdown for Packaging Sort
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.classesBreakdown?.map((c, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs font-medium text-[var(--text-secondary)]"
                  >
                    <span>{c.classGrade}:</span>
                    <strong className="text-emerald-700 font-bold">{c.count} Cards</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Student Records List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Approved Student Print Records ({filteredStudents.length})</span>
                </h4>

                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2" />
                  <input
                    type="text"
                    placeholder="Search by name or roll..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1 text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>
              </div>

              <div className="overflow-x-auto border border-[var(--border-subtle)] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Admission No</th>
                      <th className="py-2.5 px-3">Class & Section</th>
                      <th className="py-2.5 px-3">Blood Group</th>
                      <th className="py-2.5 px-3">Photo Quality</th>
                      <th className="py-2.5 px-3 text-right">RIP Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredStudents.map((st) => (
                      <tr key={st.studentId} className="hover:bg-[var(--bg-workspace)]">
                        <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                          {st.name}
                        </td>
                        <td className="py-2.5 px-3 tabular-nums text-[var(--text-secondary)]">
                          {st.admissionNo}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                          {st.classGrade} - {st.section} (Roll: {st.rollNo})
                        </td>
                        <td className="py-2.5 px-3 font-bold text-rose-600">
                          {st.bloodGroup}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            300 DPI Passed
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums text-[10px] text-emerald-600 font-bold">
                          READY
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function PrintJobDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading print job detail...</div>
        </div>
      }
    >
      <PrintJobDetailContent />
    </React.Suspense>
  );
}
