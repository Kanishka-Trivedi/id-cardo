"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  Camera,
  Upload,
  AlertCircle,
  CheckCircle2,
  Users,
  Search,
  Filter,
  Sparkles,
} from "@/components/ui/icons";

export default function TeacherPhotoStudioPage() {
  const [selectedClass, setSelectedClass] = useState("class-6a");
  const [students, setStudents] = useState([]);
  const [photoFilter, setPhotoFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    teacherService
      .getStudentsByClass(selectedClass, {
        search: searchQuery,
        photoStatus: photoFilter,
      })
      .then((data) => setStudents(data));
  }, [selectedClass, searchQuery, photoFilter]);

  const missingCount = students.filter((s) => s.photoStatus === "missing").length;

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Classroom Photo Studio"
        subtitle="300 DPI camera capture, passport 3:4 aspect ratio alignment, and pre-press validation."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/teacher/photos/bulk"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Bulk ZIP / Multi-Photo Upload</span>
            </Link>
          </div>
        }
      >
        {/* COHORT SELECTOR & STATS */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-6 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Cohort:</span>
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-secondary)]">
              <button
                onClick={() => setSelectedClass("class-6a")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedClass === "class-6a"
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs font-semibold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Class 6 - Section A
              </button>
              <button
                onClick={() => setSelectedClass("class-6b")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedClass === "class-6b"
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs font-semibold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Class 6 - Section B
              </button>
            </div>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-1 rounded-lg">
            {[
              { id: "all", label: "All Photos" },
              { id: "missing", label: "Missing" },
              { id: "flagged", label: "Low Res / Flagged" },
              { id: "approved", label: "Approved (300 DPI)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPhotoFilter(tab.id)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  photoFilter === tab.id
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* PHOTO CARDS GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {students.map((student) => {
            const hasPhoto = !!student.photoUrl;
            const isApproved = student.photoStatus === "approved";
            const isFlagged = student.photoStatus === "flagged";

            return (
              <div
                key={student.id}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between hover:border-[var(--text-muted)]/60 transition-colors"
              >
                <div className="p-2.5">
                  <div className="flex justify-between items-start mb-1 text-[11px]">
                    <span className="tabular-nums font-bold text-[var(--text-secondary)]">
                      #{student.rollNo}
                    </span>
                    <span className="tabular-nums text-[10px] text-[var(--text-muted)]">
                      {student.admissionNo}
                    </span>
                  </div>

                  <div className="font-bold text-xs text-[var(--text-primary)] truncate mb-2">
                    {student.name}
                  </div>

                  {/* PHOTO FRAME (3:4) */}
                  <div className="relative aspect-3/4 bg-[var(--bg-secondary)] rounded-lg overflow-hidden border border-[var(--border-subtle)] flex items-center justify-center">
                    {hasPhoto ? (
                      <img
                        src={student.photoUrl}
                        alt={student.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2">
                        <Camera className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                        <span className="text-[9px] text-[var(--text-muted)] block">
                          No Photo
                        </span>
                      </div>
                    )}

                    <div className="absolute top-1 right-1">
                      {isApproved && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-emerald-600 text-white">
                          300 DPI
                        </span>
                      )}
                      {isFlagged && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-red-600 text-white">
                          Low Res
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-2 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)]">
                  <Link
                    href={`/teacher/students/${student.id}/photo`}
                    className="w-full inline-flex items-center justify-center gap-1 py-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] rounded-lg text-xs font-medium text-[var(--text-primary)] transition-colors"
                  >
                    <Camera className="w-3 h-3" />
                    <span>{hasPhoto ? "Retake" : "Capture"}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </AppShell>
  );
}
