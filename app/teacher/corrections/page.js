"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  MessageSquare,
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  User,
  Check,
} from "lucide-react";

export default function TeacherCorrectionsPage() {
  const [corrections, setCorrections] = useState([]);
  const [selectedCorrection, setSelectedCorrection] = useState(null);
  const [updatedValue, setUpdatedValue] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    teacherService.getCorrections().then((data) => setCorrections(data));
  }, []);

  const handleResolve = (corr) => {
    if (!updatedValue.trim() && corr.field !== "photo") return;
    teacherService.resolveCorrection(corr.id, updatedValue).then(() => {
      setCorrections((prev) =>
        prev.map((c) =>
          c.id === corr.id ? { ...c, status: "resolved" } : c
        )
      );
      setSelectedCorrection(null);
      setUpdatedValue("");
      setToastMessage(`Correction for ${corr.studentName} resolved and resubmitted!`);
      setTimeout(() => setToastMessage(""), 4000);
    });
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="School Admin Correction Feedback"
        subtitle="Review records returned by Principal Dr. Sunita Rao with specific revision instructions."
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Revision Notes ({corrections.filter((c) => c.status !== "resolved").length} Pending)
            </h3>
            <span className="text-xs text-slate-500">
              Returned from Institutional Sign-Off Queue
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {corrections.map((corr) => {
              const isResolved = corr.status === "resolved";

              return (
                <div
                  key={corr.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-900">
                          {corr.studentName}
                        </span>
                        <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {corr.admissionNo} • {corr.classGrade}-{corr.section}
                        </span>
                        <StatusChip
                          status={isResolved ? "approved" : "rejected"}
                          label={isResolved ? "Resolved" : "Correction Needed"}
                        />
                      </div>

                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>Feedback by: <strong>{corr.returnedBy}</strong></span>
                        <span>•</span>
                        <span>{corr.returnedAt}</span>
                      </div>

                      {/* FEEDBACK BLOCK */}
                      <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-lg text-amber-900 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="leading-relaxed">
                          <strong>Admin Instruction:</strong> &quot;{corr.reason}&quot;
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {!isResolved ? (
                        corr.field === "photo" ? (
                          <Link
                            href={`/teacher/students/${corr.studentId}/photo`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 text-white rounded-lg font-bold hover:bg-cyan-700 shadow-xs"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Retake Photo</span>
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder={`Enter correct ${corr.field}...`}
                              value={
                                selectedCorrection?.id === corr.id
                                  ? updatedValue
                                  : ""
                              }
                              onFocus={() => setSelectedCorrection(corr)}
                              onChange={(e) => setUpdatedValue(e.target.value)}
                              className="p-1.5 border border-slate-300 rounded text-xs w-40 focus:ring-1 focus:ring-cyan-500"
                            />
                            <button
                              onClick={() => handleResolve(corr)}
                              className="px-3 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-xs"
                            >
                              Update
                            </button>
                          </div>
                        )
                      ) : (
                        <div className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correction Applied</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
