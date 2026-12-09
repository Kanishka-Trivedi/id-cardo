"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  AlertCircle,
  Camera,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
} from "@/components/ui/icons";

export default function IncompleteRecordsPage() {
  const [incompleteList, setIncompleteList] = useState([]);
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    teacherService.getIncompleteRecords().then((data) => setIncompleteList(data));
  }, []);

  const filtered = incompleteList.filter((s) => {
    if (filterType === "photo") return s.missingFields?.includes("photo");
    if (filterType === "blood") return s.missingFields?.includes("bloodGroup");
    return true;
  });

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Incomplete Student Records Action Queue"
        subtitle="Address missing required fields, unverified photos, or pending parent consents before batch sign-off."
      >
        {/* STATS STRIP */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Total Incomplete Records
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              {incompleteList.length} Students
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Preventing class final sign-off
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Missing 300 DPI Photos
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {incompleteList.filter((s) => s.missingFields?.includes("photo")).length}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Require camera studio capture
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Missing Blood Groups
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">
              {incompleteList.filter((s) => s.missingFields?.includes("bloodGroup")).length}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              Mandatory physical print attribute
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="flex items-center gap-2 mb-4 bg-[var(--bg-card)] p-2 border border-[var(--border-subtle)] rounded-lg">
          {[
            { id: "all", label: "All Incomplete" },
            { id: "photo", label: "Missing / Flagged Photos" },
            { id: "blood", label: "Missing Blood Groups" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                filterType === tab.id
                  ? "bg-rose-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ACTION LIST */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Students Requiring Action ({filtered.length})
            </h3>
            <span className="text-xs text-[var(--text-muted)]">Class 6A & 6B</span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {filtered.map((student) => (
              <div
                key={student.id}
                className="p-4 hover:bg-[var(--bg-workspace)] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)]">
                      {student.name}
                    </span>
                    <span className="tabular-nums text-[11px] px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded">
                      Roll {student.rollNo} • {student.admissionNo}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {student.classGrade} - {student.section}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 items-center">
                    {student.missingFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        Missing: {f === "photo" ? "Identity Photo" : "Blood Group"}
                      </span>
                    ))}

                    {student.photoIssue && (
                      <span className="text-[11px] text-amber-700 italic">
                        &quot;{student.photoIssue}&quot;
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {student.missingFields?.includes("photo") && (
                    <Link
                      href={`/teacher/students/${student.id}/photo`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg text-xs font-medium hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Take Photo</span>
                    </Link>
                  )}

                  <Link
                    href={`/teacher/students/${student.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg text-xs font-medium hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    <span>Edit Record</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="p-8 text-center text-[var(--text-muted)]">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <div className="font-bold text-[var(--text-primary)]">No Incomplete Records!</div>
                <div className="text-xs">All students in this cohort have complete profiles.</div>
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
