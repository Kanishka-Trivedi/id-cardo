"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Send,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Lock,
} from "lucide-react";

function SubmitClassForApprovalContent() {
  const params = useParams();
  const router = useRouter();
  const { workflowState, advanceOrderStage } = useWorkflow();
  const classId = params?.classId || "class-6a";

  const [cohort, setCohort] = useState(null);
  const [teacherNotes, setTeacherNotes] = useState(
    "All student addresses and parent emergency phone numbers double-checked against admission registry."
  );
  const [confirmedChecklist, setConfirmedChecklist] = useState({
    rosterComplete: true,
    photosChecked: true,
    consentsVerified: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
    if (isCustomSchool) {
      const customCls =
        (workflowState.customClasses || []).find((c) => c.id === classId) ||
        (workflowState.customClasses || [])[0];
      const stuCount = (workflowState.customStudents || []).length;
      if (customCls) {
        setCohort({
          id: customCls.id,
          grade: customCls.grade,
          section: customCls.sections?.[0] || "A",
          totalStudents: customCls.totalStudents || stuCount || 1,
          completedCount: customCls.completedCount || stuCount || 1,
          photoCount: customCls.photoCount || stuCount || 1,
        });
        return;
      }
    }
    teacherService.getAssignedClasses().then((classes) => {
      const cls = classes.find((c) => c.id === classId) || classes[0];
      setCohort(cls);
    });
  }, [classId, workflowState?.scenario, workflowState?.customClasses, workflowState?.customStudents]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    teacherService.submitClassForApproval(classId, teacherNotes).then(() => {
      const pendingOrder = (workflowState.orders || []).find(
        (o) => o.currentStageKey === "teacher_data_entry" || o.currentStageKey === "teacher_submitted"
      );
      if (pendingOrder) {
        advanceOrderStage(
          pendingOrder.id,
          "school_data_approved",
          "Class Teacher",
          `Submitted ${cohort?.grade || "Class"}-${cohort?.section || ""} roster to School Admin for verification`
        );
      }
      setIsSubmitting(false);
      setSuccessToast(
        `Cohort ${cohort.grade}-${cohort.section} submitted to School Admin approval queue!`
      );
      setTimeout(() => {
        router.push("/teacher");
      }, 1500);
    });
  };

  if (!cohort) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Submit for Approval">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading cohort summary...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const allChecked =
    confirmedChecklist.rosterComplete &&
    confirmedChecklist.photosChecked &&
    confirmedChecklist.consentsVerified;

  return (
    <AppShell role="teacher">
      <PageContainer
        title={`Submit ${cohort.grade} - Section ${cohort.section} for Approval`}
        subtitle="Final verification before sending classroom roster to Principal Dr. Sunita Rao for ID card production sign-off."
        actions={
          <Link
            href="/teacher"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </Link>
        }
      >
        {successToast && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        <div className="max-w-2xl mx-auto space-y-6">
          {/* COHORT SUMMARY CARD */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {cohort.grade} - Section {cohort.section} Roster Summary
                </h3>
                <span className="text-slate-500">
                  Academic Cycle: {cohort.academicYear}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded bg-cyan-50 text-cyan-800 font-bold">
                {cohort.totalStudents} Students
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 uppercase">
                  Complete Profiles
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {cohort.completedCount} / {cohort.totalStudents}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 uppercase">
                  Photos Attached
                </div>
                <div className="text-base font-bold text-cyan-700 mt-0.5">
                  {cohort.photoCount} / {cohort.totalStudents}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 uppercase">
                  DPDP Consents
                </div>
                <div className="text-base font-bold text-emerald-700 mt-0.5">
                  {cohort.consentCount} / {cohort.totalStudents}
                </div>
              </div>
            </div>
          </div>

          {/* PRE-SUBMISSION CHECKLIST */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-3">
              Mandatory Teacher Attestation
            </h3>

            <div className="space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedChecklist.rosterComplete}
                  onChange={(e) =>
                    setConfirmedChecklist({
                      ...confirmedChecklist,
                      rosterComplete: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-slate-700 leading-relaxed">
                  I confirm that all student names, roll numbers, and blood
                  groups match the official institutional attendance register.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedChecklist.photosChecked}
                  onChange={(e) =>
                    setConfirmedChecklist({
                      ...confirmedChecklist,
                      photosChecked: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-slate-700 leading-relaxed">
                  I have visually verified that student identity photos meet
                  3:4 passport aspect framing and clear frontal eye visibility.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedChecklist.consentsVerified}
                  onChange={(e) =>
                    setConfirmedChecklist({
                      ...confirmedChecklist,
                      consentsVerified: e.target.checked,
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <span className="text-slate-700 leading-relaxed">
                  Parent emergency phone numbers have been validated for DPDP
                  statutory digital consent verification links.
                </span>
              </label>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Teacher Notes for Principal (Optional)
              </label>
              <textarea
                rows={3}
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
              <span className="text-[11px] text-slate-400">
                Enforces Two-Tier Approval Model
              </span>

              <button
                type="submit"
                disabled={!allChecked || isSubmitting}
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-bold inline-flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>Submit Cohort to School Admin</span>
              </button>
            </div>
          </form>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function SubmitClassForApprovalPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500">
          Loading cohort summary...
        </div>
      }
    >
      <SubmitClassForApprovalContent />
    </React.Suspense>
  );
}
