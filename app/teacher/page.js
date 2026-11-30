"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  GraduationCap,
  Users,
  Camera,
  FileSpreadsheet,
  AlertCircle,
  WifiOff,
  Wifi,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  MessageSquare,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default function TeacherDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [incompleteCount, setIncompleteCount] = useState(0);
  const [correctionsCount, setCorrectionsCount] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      teacherService.getProfile(),
      teacherService.getAssignedClasses(),
      teacherService.getIncompleteRecords(),
      teacherService.getCorrections(),
      teacherService.getSyncQueue(),
    ]).then(([prof, classes, incomplete, corrections, sync]) => {
      setProfile(prof);
      setAssignedClasses(classes);
      setIncompleteCount(incomplete.length);
      setCorrectionsCount(corrections.filter((c) => c.status === "pending_correction").length);
      setIsOffline(sync.isOffline);
      setIsLoading(false);
    });
  }, []);

  const handleToggleOfflineSimulation = () => {
    teacherService.toggleOfflineMode(!isOffline).then((state) => {
      setIsOffline(state);
    });
  };

  if (isLoading) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Classroom Operations Hub">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading assigned classroom cohorts...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Classroom Operations & Photo Studio"
        subtitle={`Welcome, ${profile?.name || "Teacher"}. Manage your assigned student cohorts, photo verification, and school submissions.`}
        badge={<RoleBadge role="teacher" />}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleOfflineSimulation}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                isOffline
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Simulated Offline Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Online (Cloud Sync)</span>
                </>
              )}
            </button>
            <Link
              href="/teacher/photos"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera Studio</span>
            </Link>
          </div>
        }
      >
        {/* OFFLINE ENGINE SIMULATION BANNER */}
        {isOffline && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-amber-900 shadow-xs">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Offline Mode Enabled:</strong> Student record edits and
                camera captures are being safely queued in local browser
                storage (IndexedDB cache) and will sync once reconnected.
              </span>
            </div>
            <Link
              href="/teacher/sync"
              className="px-2.5 py-1 bg-amber-200/80 hover:bg-amber-300 rounded font-semibold text-[11px] text-amber-900 shrink-0"
            >
              View Sync Queue
            </Link>
          </div>
        )}

        {/* TOP METRIC CARDS (MOBILE-OPTIMIZED) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Assigned Cohorts
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {assignedClasses.length} Classes
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Class 6A & 6B Assigned
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Total Students
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">
              {assignedClasses.reduce((acc, c) => acc + c.totalStudents, 0)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Across all assigned sections
            </div>
          </div>

          <Link
            href="/teacher/incomplete"
            className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs hover:border-rose-300 transition-colors block"
          >
            <div className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider flex items-center justify-between">
              <span>Missing Details</span>
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              {incompleteCount} Students
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Missing photo or blood group
            </div>
          </Link>

          <Link
            href="/teacher/corrections"
            className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs hover:border-amber-300 transition-colors block"
          >
            <div className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider flex items-center justify-between">
              <span>School Admin Notes</span>
              <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {correctionsCount} Feedback
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Returned for correction
            </div>
          </Link>
        </div>

        {/* QUICK SHORTCUTS STRIP (MOBILE TOUCH TARGETS) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          <Link
            href="/teacher/students/new"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Add Student</div>
              <div className="text-[10px] text-slate-400">Single Registration</div>
            </div>
          </Link>

          <Link
            href="/teacher/photos"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Photo Studio</div>
              <div className="text-[10px] text-slate-400">Camera & 3:4 Crop</div>
            </div>
          </Link>

          <Link
            href="/teacher/import"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Import CSV</div>
              <div className="text-[10px] text-slate-400">Cohort Roster</div>
            </div>
          </Link>

          <Link
            href="/teacher/drafts"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
              <WifiOff className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Offline Drafts</div>
              <div className="text-[10px] text-slate-400">Cached Locally</div>
            </div>
          </Link>
        </div>

        {/* ASSIGNED COHORTS (T-01 SCREEN CORE) */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                My Assigned Cohorts (Classes & Sections)
              </h3>
              <p className="text-xs text-slate-500">
                Strict class boundary: You have data entry rights exclusively
                for assigned cohorts.
              </p>
            </div>
            <span className="text-[11px] font-mono text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
              {profile?.schoolName}
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {assignedClasses.map((cohort) => {
              const isSubmitted = cohort.status === "submitted";
              const isReady = cohort.status === "ready_for_submission";
              const completionPercent = Math.round(
                (cohort.completedCount / cohort.totalStudents) * 100
              );

              return (
                <div
                  key={cohort.id}
                  className="p-5 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-bold text-slate-900">
                          {cohort.grade} - Section {cohort.section}
                        </span>
                        <span className="text-xs font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {cohort.academicYear}
                        </span>
                        {isSubmitted ? (
                          <StatusChip
                            status="in_progress"
                            label="Submitted to Principal"
                          />
                        ) : isReady ? (
                          <StatusChip
                            status="approved"
                            label="100% Ready for Sign-Off"
                          />
                        ) : (
                          <StatusChip
                            status="pending"
                            label={`${cohort.incompleteCount} Incomplete`}
                          />
                        )}
                      </div>

                      <div className="mt-2 text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>Total Roster: {cohort.totalStudents} Students</span>
                        <span>•</span>
                        <span>Photos Uploaded: {cohort.photoCount} / {cohort.totalStudents}</span>
                        <span>•</span>
                        <span>DPDP Parent Consents: {cohort.consentCount} / {cohort.totalStudents}</span>
                      </div>

                      {/* PROGRESS BAR */}
                      <div className="mt-3 max-w-md">
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Data Completion Readiness</span>
                          <span className="font-bold text-slate-700">
                            {completionPercent}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              completionPercent === 100
                                ? "bg-emerald-500"
                                : "bg-cyan-500"
                            }`}
                            style={{ width: `${completionPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                      <Link
                        href={`/teacher/classes/${cohort.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs"
                      >
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>View Class Roster</span>
                      </Link>

                      <Link
                        href={`/teacher/submit/${cohort.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit to School Admin</span>
                      </Link>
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
