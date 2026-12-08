"use client";

import React, { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  UploadCloud,
  FileArchive,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Check,
  Camera,
  RefreshCw,
} from "@/components/ui/icons";

export default function BulkPhotoUploadPage() {
  const [targetClass, setTargetClass] = useState("class-6a");
  const [isMatching, setIsMatching] = useState(false);
  const [matchedResults, setMatchedResults] = useState(null);
  const [successToast, setSuccessToast] = useState("");

  const handleSimulateBulkUpload = () => {
    setIsMatching(true);
    // Simulate uploading 4 files
    const simulatedFiles = [
      { name: "ICR-2026-9041_Aarav.jpg" },
      { name: "ICR-2026-9042_Bhavya.jpg" },
      { name: "ROLL_04_Diya.jpg" },
      { name: "IMG_UNNAMED_9921.jpg" },
    ];

    teacherService.matchBulkPhotos(simulatedFiles).then((results) => {
      setIsMatching(false);
      setMatchedResults(results);
    });
  };

  const handleCommitMatches = () => {
    setSuccessToast("3 matched photos linked to student roster!");
    setTimeout(() => {
      setSuccessToast("");
      setMatchedResults(null);
    }, 3000);
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Bulk Photo Upload & Matcher"
        subtitle="Upload ZIP archive or multiple student photos with automatic admission number name matching."
        actions={
          <Link
            href="/teacher/photos"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Photo Studio</span>
          </Link>
        }
      >
        {successToast && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        <div className="max-w-2xl mx-auto space-y-6">
          {/* UPLOAD ZONE */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 shadow-2xs text-center space-y-4">
            <div className="text-left mb-2">
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Target Classroom Cohort:
              </label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full p-2 border border-[var(--border-subtle)] rounded-lg text-xs bg-[var(--bg-card)]"
              >
                <option value="class-6a">Class 6 - Section A</option>
                <option value="class-6b">Class 6 - Section B</option>
              </select>
            </div>

            <div className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-8 hover:border-[var(--text-muted)]/60 transition-colors bg-[var(--bg-workspace)]">
              <FileArchive className="w-12 h-12 text-cyan-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
                Upload ZIP Archive or Multi-Select Photos
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] max-w-md mx-auto mb-4">
                Name files by admission number (e.g.{" "}
                <code className="bg-[var(--bg-secondary)] px-1 rounded">
                  ICR-2026-9041.jpg
                </code>
                ) or roll number (
                <code className="bg-[var(--bg-secondary)] px-1 rounded">ROLL_01.jpg</code>)
                for automated profile pairing.
              </p>

              <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold cursor-pointer hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs">
                <span>Select ZIP / Multiple Images</span>
                <input
                  type="file"
                  multiple
                  accept=".zip,image/*"
                  onChange={handleSimulateBulkUpload}
                  className="hidden"
                />
              </label>

              <div className="mt-4 pt-3">
                <button
                  type="button"
                  onClick={handleSimulateBulkUpload}
                  className="text-xs text-cyan-700 hover:underline font-bold"
                >
                  ⚡ Simulate Upload of 4 Student Photos
                </button>
              </div>
            </div>

            {isMatching && (
              <div className="text-xs text-cyan-700 flex items-center justify-center gap-2 py-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running automated admission number matching algorithm...</span>
              </div>
            )}
          </div>

          {/* MATCHED RESULTS PREVIEW */}
          {matchedResults && (
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden text-xs">
              <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    File Pairing Analysis Results
                  </h3>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {matchedResults.matches.length} Matched •{" "}
                    {matchedResults.unmatched.length} Unmatched
                  </span>
                </div>
                <button
                  onClick={handleCommitMatches}
                  className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <Check className="w-4 h-4" />
                  Link {matchedResults.matches.length} Photos
                </button>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {matchedResults.matches.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 flex items-center justify-between hover:bg-[var(--bg-workspace)]"
                  >
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">
                        {item.fileName}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Matched to:{" "}
                        <strong className="text-[var(--text-secondary)]">
                          {item.student.name}
                        </strong>{" "}
                        ({item.student.admissionNo} • Roll {item.student.rollNo})
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[10px]">
                      {item.confidence}
                    </span>
                  </div>
                ))}

                {matchedResults.unmatched.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 flex items-center justify-between bg-[var(--bg-workspace)]"
                  >
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">
                        {item.fileName}
                      </div>
                      <div className="text-[11px] text-amber-700">
                        {item.reason}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[var(--text-secondary)] font-semibold text-[10px]">
                      Manual Pair Required
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}
