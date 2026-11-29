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
} from "lucide-react";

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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-800 bg-cyan-50 border border-cyan-200 hover:bg-cyan-100 rounded-lg transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Bulk ZIP / Multi-Photo Upload</span>
            </Link>
          </div>
        }
      >
        {/* COHORT SELECTOR & STATS */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Cohort:</span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              <button
                onClick={() => setSelectedClass("class-6a")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedClass === "class-6a"
                    ? "bg-white text-cyan-800 shadow-xs font-bold"
                    : "text-slate-600"
                }`}
              >
                Class 6 - Section A
              </button>
              <button
                onClick={() => setSelectedClass("class-6b")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedClass === "class-6b"
                    ? "bg-white text-cyan-800 shadow-xs font-bold"
                    : "text-slate-600"
                }`}
              >
                Class 6 - Section B
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[
              { id: "all", label: "All Photos" },
              { id: "missing", label: "Missing" },
              { id: "flagged", label: "Low Res / Flagged" },
              { id: "approved", label: "Approved (300 DPI)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPhotoFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  photoFilter === tab.id
                    ? "bg-cyan-600 text-white font-bold"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col justify-between hover:border-cyan-300 transition-colors"
              >
                <div className="p-2.5">
                  <div className="flex justify-between items-start mb-1 text-[11px]">
                    <span className="font-mono font-bold text-slate-700">
                      #{student.rollNo}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {student.admissionNo}
                    </span>
                  </div>

                  <div className="font-bold text-xs text-slate-900 truncate mb-2">
                    {student.name}
                  </div>

                  {/* PHOTO FRAME (3:4) */}
                  <div className="relative aspect-3/4 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
                    {hasPhoto ? (
                      <img
                        src={student.photoUrl}
                        alt={student.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2">
                        <Camera className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                        <span className="text-[9px] text-slate-400 block">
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

                <div className="p-2 bg-slate-50 border-t border-slate-100">
                  <Link
                    href={`/teacher/students/${student.id}/photo`}
                    className="w-full inline-flex items-center justify-center gap-1 py-1.5 bg-white border border-slate-300 hover:border-cyan-500 rounded text-xs font-semibold text-slate-700 hover:text-cyan-700 transition-colors"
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
