"use client";

import { useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import schoolService from "@/services/schoolService";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Download,
  Check,
  RefreshCw,
  HelpCircle,
  ShieldAlert,
} from "@/components/ui/icons";
import Link from "next/link";

const SAMPLE_CSV_ROWS = [
  {
    admissionNo: "ICR-2026-9041",
    name: "Aarav Sharma",
    classGrade: "Class 6",
    section: "A",
    rollNo: "01",
    dob: "12 May 2014",
    bloodGroup: "O+",
    emergencyContact: "+91 98110 12345",
    fatherName: "Rajesh Sharma",
    status: "valid",
  },
  {
    admissionNo: "ICR-2026-9042",
    name: "Bhavya Patel",
    classGrade: "Class 6",
    section: "A",
    rollNo: "02",
    dob: "19 Aug 2014",
    bloodGroup: "B+",
    emergencyContact: "+91 98220 54321",
    fatherName: "Ketan Patel",
    status: "valid",
  },
  {
    admissionNo: "ICR-2026-9043",
    name: "Chirag Singhania",
    classGrade: "Class 6",
    section: "A",
    rollNo: "03",
    dob: "04 Nov 2013",
    bloodGroup: "AB+",
    emergencyContact: "+91 98330 99887",
    fatherName: "Deepak Singhania",
    status: "warning",
    warning: "Emergency phone missing country code +91 (auto-formatted)",
  },
  {
    admissionNo: "ICR-2026-9044",
    name: "Diya Narang",
    classGrade: "Class 6",
    section: "A",
    rollNo: "04",
    dob: "22 Jan 2014",
    bloodGroup: "A+",
    emergencyContact: "+91 98440 11223",
    fatherName: "Vikram Narang",
    status: "valid",
  },
  {
    admissionNo: "ICR-2026-9045",
    name: "Ishaan Mukherjee",
    classGrade: "Class 6",
    section: "A",
    rollNo: "05",
    dob: "15 Jul 2014",
    bloodGroup: "O-",
    emergencyContact: "+91 98550 44556",
    fatherName: "Amitabh Mukherjee",
    status: "valid",
  },
];

export default function BulkImportPage() {
  const [step, setStep] = useState(1); // 1: Upload, 2: Column Mapping, 3: Validation Preview, 4: Complete
  const [fileName, setFileName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [mappings, setMappings] = useState({
    admissionNo: "adm_no",
    name: "student_full_name",
    classGrade: "class_standard",
    section: "class_sec",
    rollNo: "roll_number",
    dob: "date_of_birth",
    bloodGroup: "blood_grp",
    emergencyContact: "parent_phone",
    fatherName: "guardian_father",
  });
  const [importCount, setImportCount] = useState(0);

  const handleSimulateUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setStep(2);
    }, 800);
  };

  const handleUseDemoFile = () => {
    setFileName("DPS_RKP_Class6A_Roster_2026.csv");
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setStep(2);
    }, 600);
  };

  const handleExecuteImport = () => {
    setIsUploading(true);
    schoolService.importStudents(SAMPLE_CSV_ROWS).then((created) => {
      setImportCount(created.length);
      setIsUploading(false);
      setStep(4);
    });
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Bulk Student Import (CSV / Excel)"
        subtitle="Batch onboard entire cohorts or institutional student rosters with column mapping and dry-run validation."
      >
        {/* STEPPER WIDGET */}
        <div className="mb-8 max-w-3xl mx-auto">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: "Upload File" },
              { num: 2, label: "Map Columns" },
              { num: 3, label: "Validate & Review" },
              { num: 4, label: "Import Complete" },
            ].map((s, idx) => (
              <div key={s.num} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                      step === s.num
                        ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white shadow-sm"
                        : step > s.num
                        ? "bg-emerald-600 text-white"
                        : "bg-[var(--bg-secondary)] text-[var(--text-muted)]"
                    }`}
                  >
                    {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <span
                    className={`mt-1.5 text-xs font-medium ${
                      step >= s.num ? "text-slate-800" : "text-slate-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 mb-4 transition-colors ${
                      step > idx + 1 ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1: UPLOAD ZONE */}
        {step === 1 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 max-w-2xl mx-auto shadow-2xs text-center">
            <div className="border-2 border-dashed border-[var(--border-subtle)] rounded-xl p-8 hover:border-[var(--text-muted)] transition-colors bg-[var(--bg-workspace)]">
              <UploadCloud className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                Select CSV or Excel Workbook
              </h3>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mb-4">
                Upload your school administration export (.csv, .xlsx) up to 10MB. Aadhaar / 12-digit national ID columns are rejected automatically; imported records start as Draft pending parent consent.
              </p>

              <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold cursor-pointer shadow-2xs transition-colors">
                <span>Browse Local Files</span>
                <input
                  type="file"
                  accept=".csv, .xlsx, .xls"
                  onChange={handleSimulateUpload}
                  className="hidden"
                />
              </label>

              <div className="mt-5 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleUseDemoFile}
                  className="text-xs text-[var(--text-primary)] hover:underline font-medium cursor-pointer"
                >
                  Load Demo CSV (DPS Class 6 Roster)
                </button>
                <span className="text-[var(--border-subtle)]">·</span>
                <a
                  href="#download-template"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("Standard ID Cardo CSV Template downloaded.");
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Sample CSV Template
                </a>
              </div>
            </div>

            {isUploading && (
              <div className="mt-4 text-xs text-blue-600 flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Parsing file headers and structure...
              </div>
            )}
          </div>
        )}

        {/* STEP 2: COLUMN MAPPING */}
        {step === 2 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs max-w-3xl mx-auto overflow-hidden">
            <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Step 2: Map CSV Headers to ID Cardo Schema
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  File: <strong className="text-[var(--text-secondary)]">{fileName}</strong> •
                  Match each column to the target database field.
                </p>
              </div>
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-medium">
                Auto-Matched 9 of 9
              </span>
            </div>

            <div className="p-6 space-y-3">
              {[
                { label: "Admission Number", key: "admissionNo", req: true },
                { label: "Student Full Name", key: "name", req: true },
                { label: "Class / Grade", key: "classGrade", req: true },
                { label: "Section", key: "section", req: true },
                { label: "Roll Number", key: "rollNo", req: true },
                { label: "Date of Birth", key: "dob", req: true },
                { label: "Blood Group", key: "bloodGroup", req: false },
                { label: "Emergency Phone", key: "emergencyContact", req: true },
                { label: "Father / Guardian Name", key: "fatherName", req: false },
              ].map((field) => (
                <div
                  key={field.key}
                  className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] text-xs"
                >
                  <div className="w-1/2">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {field.label}
                    </span>
                    {field.req && (
                      <span className="text-red-500 ml-1 font-bold">*</span>
                    )}
                  </div>
                  <div className="w-1/2 flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <select
                      value={mappings[field.key]}
                      onChange={(e) =>
                        setMappings({
                          ...mappings,
                          [field.key]: e.target.value,
                        })
                      }
                      className="w-full p-2 border border-[var(--border-subtle)] rounded-md bg-[var(--bg-card)] tabular-nums text-xs focus:ring-2 focus:ring-[#2563EB]/25"
                    >
                      <option value={mappings[field.key]}>
                        Column: &quot;{mappings[field.key]}&quot; (100% Match)
                      </option>
                      <option value="ignore">-- Skip this column --</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg text-xs hover:bg-[var(--bg-secondary)]"
              >
                Back to File Upload
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] inline-flex items-center gap-1.5"
              >
                Proceed to Dry-Run Validation
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DRY RUN VALIDATION PREVIEW */}
        {step === 3 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden max-w-4xl mx-auto">
            <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Step 3: Dry-Run Validation Preview
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  5 preview records checked. 0 schema fatal errors, 1 auto-format
                  notice.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-semibold">
                  5 Passing
                </span>
                <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-md text-xs font-semibold">
                  1 Notice
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-semibold">
                    <th className="py-2.5 px-3">Adm No</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Class/Sec</th>
                    <th className="py-2.5 px-3">Roll No</th>
                    <th className="py-2.5 px-3">DOB</th>
                    <th className="py-2.5 px-3">Blood Grp</th>
                    <th className="py-2.5 px-3">Emergency Contact</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {SAMPLE_CSV_ROWS.map((row, i) => (
                    <tr key={i} className="hover:bg-[var(--bg-workspace)]">
                      <td className="py-2.5 px-3 tabular-nums font-medium text-[var(--text-primary)]">
                        {row.admissionNo}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-3">
                        {row.classGrade} - {row.section}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">{row.rollNo}</td>
                      <td className="py-2.5 px-3 text-[var(--text-muted)]">{row.dob}</td>
                      <td className="py-2.5 px-3 tabular-nums">{row.bloodGroup}</td>
                      <td className="py-2.5 px-3 tabular-nums text-[var(--text-secondary)]">
                        {row.emergencyContact}
                      </td>
                      <td className="py-2.5 px-3">
                        {row.status === "valid" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Valid
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium cursor-help"
                            title={row.warning}
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            Notice
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex justify-between items-center">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg text-xs hover:bg-[var(--bg-secondary)]"
              >
                Back to Mapping
              </button>
              <button
                type="button"
                onClick={handleExecuteImport}
                disabled={isUploading}
                className="px-6 py-2.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] inline-flex items-center gap-2 shadow-2xs"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Committing Students to Database...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Commit Import to Student Roster
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: IMPORT COMPLETE */}
        {step === 4 && (
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-8 max-w-xl mx-auto shadow-2xs text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">
              Import Completed Successfully!
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
              <strong>{importCount} student records</strong> have been added to
              Delhi Public School&apos;s active 2026-27 roster. Parent DPDP consent
              links are scheduled for dispatch.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/school/students"
                className="px-5 py-2.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] transition-colors shadow-2xs"
              >
                View in Student Roster
              </Link>
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2.5 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg text-xs hover:bg-[var(--bg-workspace)] transition-colors"
              >
                Import Another Cohort
              </button>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
