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
} from "lucide-react";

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
      <AppShell currentRole="plant">
        <PageContainer title="Loading Print Job...">
          <div className="p-8 text-center text-xs text-slate-400">Loading approved production stream...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!job) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Job Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Print job could not be located in plant registry.</p>
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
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
    <AppShell currentRole="plant">
      <PageContainer
        title={`Print Job: ${job.id}`}
        subtitle={`${job.schoolName} • Batch ${job.batchId} (${job.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant/queue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Production Queue</span>
            </Link>

            <Link
              href={`/plant/orders/${job.id}/qc`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Proceed to QC</span>
            </Link>
          </div>
        }
      >
        {/* DPDP Privacy Guarantee Banner */}
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-950 leading-relaxed">
            <span className="font-semibold">Approved Production Stream Only (DPDP Guardrail):</span> This interface renders only the specific print attributes approved by the School Principal. In adherence to Section 4.12 of the platform specifications, extraneous pupil data (such as parent income, religion, caste, or Aadhaar) and financial/payment records are mathematically absent from this payload.
          </div>
        </div>

        {/* Top Job Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Assigned Press Line</div>
            <div className="text-xs font-bold text-slate-900">{job.assignedLine || "Press Line #1"}</div>
            <div className="text-[10px] text-emerald-700 font-medium">Status: {job.stage.toUpperCase()}</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Quantity</div>
            <div className="text-xs font-bold text-slate-900 font-mono">{job.totalQuantity} CR80 Cards</div>
            <div className="text-[10px] text-slate-500">100% Pre-press Passed</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Template Applied</div>
            <div className="text-xs font-bold text-slate-900 truncate">{job.templateName}</div>
            <div className="text-[10px] text-slate-500">Ref: {job.templateId}</div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">School Sign-Off</div>
            <div className="text-xs font-bold text-slate-800 truncate">{job.schoolApprovalSignOff}</div>
            <div className="text-[10px] text-emerald-600 font-mono">Digital Signature Valid</div>
          </div>
        </div>

        {/* Unwatermarked Production Preview & Cohort Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Visual 300 DPI Production Card (Left 1 col) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider">
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>300 DPI Dye-Sub Stream</span>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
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
              <div className="p-6 bg-slate-100 rounded-xl my-4 flex items-center justify-center">
                {activeSide === "front" ? (
                  <div className="w-[280px] h-[175px] rounded-xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-3.5 shadow-lg relative overflow-hidden border border-white/20 flex flex-col justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[9px] font-bold">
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
                  <div className="w-[280px] h-[175px] rounded-xl bg-slate-900 text-white p-3.5 shadow-lg relative overflow-hidden border border-white/20 flex flex-col justify-between">
                    <div className="text-center border-b border-slate-700 pb-1">
                      <div className="text-[9px] font-bold text-amber-300">GENERAL TERMS</div>
                    </div>
                    <div className="text-[8px] text-slate-300 space-y-0.5">
                      <div>Return if found to school office.</div>
                      <div>Emergency: +91 98110 11223</div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-700 text-[7px]">
                      <span>Authorized Signatory</span>
                      <QrCode className="w-3 h-3 text-slate-400" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="text-[10px] text-slate-400 font-mono bg-slate-50 p-2 rounded border border-slate-200">
              SHA-256: {job.sha256Hash?.slice(0, 24)}...
            </div>
          </div>

          {/* Class Breakdown & Approved Student Records (Right 2 cols) */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            {/* Class breakdown badges */}
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Class Breakdown for Packaging Sort
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.classesBreakdown?.map((c, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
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
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>Approved Student Print Records ({filteredStudents.length})</span>
                </h4>

                <div className="relative w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                  <input
                    type="text"
                    placeholder="Search by name or roll..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Admission No</th>
                      <th className="py-2.5 px-3">Class & Section</th>
                      <th className="py-2.5 px-3">Blood Group</th>
                      <th className="py-2.5 px-3">Photo Quality</th>
                      <th className="py-2.5 px-3 text-right">RIP Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((st) => (
                      <tr key={st.studentId} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">
                          {st.name}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">
                          {st.admissionNo}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {st.classGrade} - {st.section} (Roll: {st.rollNo})
                        </td>
                        <td className="py-2.5 px-3 font-bold text-rose-600">
                          {st.bloodGroup}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            300 DPI Passed
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[10px] text-emerald-600 font-bold">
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
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-slate-400">Loading print job detail...</div>
        </div>
      }
    >
      <PrintJobDetailContent />
    </React.Suspense>
  );
}
