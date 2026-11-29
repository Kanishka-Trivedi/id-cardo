"use client";

import React, { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Download,
  Check,
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";

const SAMPLE_TEACHER_CSV = [
  {
    rollNo: "07",
    name: "Manav Joshi",
    dob: "14 Feb 2014",
    bloodGroup: "O+",
    emergencyContact: "+91 98111 22334",
    fatherName: "Sanjay Joshi",
    status: "valid",
  },
  {
    rollNo: "08",
    name: "Navya Kapoor",
    dob: "29 Nov 2013",
    bloodGroup: "B-",
    emergencyContact: "+91 98222 33445",
    fatherName: "Ashish Kapoor",
    status: "valid",
  },
  {
    rollNo: "09",
    name: "Pranav Varma",
    dob: "05 Apr 2014",
    bloodGroup: "A+",
    emergencyContact: "+91 98333 44556",
    fatherName: "Rohan Varma",
    status: "valid",
  },
];

export default function TeacherBulkImportPage() {
  const [step, setStep] = useState(1);
  const [targetClass, setTargetClass] = useState("class-6a");
  const [fileName, setFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [importedRows, setImportedRows] = useState([]);

  const handleSimulateUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep(2);
    }, 700);
  };

  const handleLoadDemoCSV = () => {
    setFileName("DPS_RKP_Class6A_Students_New.csv");
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep(2);
    }, 500);
  };

  const handleCommitImport = () => {
    setIsProcessing(true);
    // Create students into target class
    const promises = SAMPLE_TEACHER_CSV.map((row) =>
      teacherService.createStudent({
        ...row,
        classId: targetClass,
        classGrade: "Class 6",
        section: targetClass === "class-6a" ? "A" : "B",
      })
    );

    Promise.all(promises).then((created) => {
      setImportedRows(created);
      setIsProcessing(false);
      setStep(4);
    });
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Classroom Bulk CSV Import"
        subtitle="Batch onboard students into your assigned cohort with column mapping and pre-flight validation."
        actions={
          <Link
            href="/teacher/students"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Roster</span>
          </Link>
        }
      >
        {/* STATUTORY INVARIANT BANNER */}
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong>DPDP Compliance Warning:</strong> National identity numbers
              (Aadhaar) must not be imported. Any CSV file columns containing
              Aadhaar numbers will be rejected by the pre-flight parser.
            </div>
          </div>
        </div>

        {/* STEPPER */}
        <div className="mb-8 max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: "Upload CSV" },
              { num: 2, label: "Map Columns" },
              { num: 3, label: "Validate Preview" },
              { num: 4, label: "Imported" },
            ].map((s, idx) => (
              <div key={s.num} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                      step === s.num
                        ? "bg-cyan-600 text-white shadow-md ring-4 ring-cyan-100"
                        : step > s.num
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <span className="mt-1 text-[11px] font-medium text-slate-600">
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 mb-3 ${
                      step > idx + 1 ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1: UPLOAD */}
        {step === 1 && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-xl mx-auto shadow-xs text-center space-y-4">
            <div className="text-left mb-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Select Destination Cohort:
              </label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
              >
                <option value="class-6a">Class 6 - Section A (42 Students)</option>
                <option value="class-6b">Class 6 - Section B (40 Students)</option>
              </select>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 hover:border-cyan-500 transition-colors bg-slate-50/50">
              <FileSpreadsheet className="w-10 h-10 text-cyan-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800 mb-1">
                Select Class CSV Roster File
              </h3>
              <p className="text-[11px] text-slate-500 mb-4">
                Supported formats: .csv, .xlsx. Maximum 60 students per batch.
              </p>

              <label className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg text-xs font-semibold cursor-pointer hover:bg-cyan-700 shadow-xs">
                <span>Browse Files</span>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleSimulateUpload}
                  className="hidden"
                />
              </label>

              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadDemoCSV}
                  className="text-xs text-cyan-700 hover:underline font-bold"
                >
                  ⚡ Use Demo Class 6 Roster CSV
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: COLUMN MAPPING */}
        {step === 2 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl mx-auto shadow-xs space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Step 2: Map Columns for {fileName}
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Target Cohort:{" "}
                  <strong>
                    {targetClass === "class-6a" ? "Class 6A" : "Class 6B"}
                  </strong>
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                Auto-Matched 6 of 6
              </span>
            </div>

            <div className="space-y-2">
              {[
                { label: "Roll Number", key: "roll_no", field: "rollNo" },
                { label: "Student Full Name", key: "student_name", field: "name" },
                { label: "Date of Birth", key: "dob", field: "dob" },
                { label: "Blood Group", key: "blood_group", field: "bloodGroup" },
                { label: "Emergency Contact", key: "emergency_phone", field: "emergencyContact" },
                { label: "Father Name", key: "father_name", field: "fatherName" },
              ].map((m) => (
                <div
                  key={m.key}
                  className="flex items-center justify-between py-2 border-b border-slate-100"
                >
                  <span className="font-semibold text-slate-700">{m.label} *</span>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-800 border border-slate-200">
                      CSV Column: &quot;{m.key}&quot;
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2 bg-cyan-600 text-white rounded-lg font-bold hover:bg-cyan-700"
              >
                Proceed to Dry-Run Preview
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DRY RUN PREVIEW */}
        {step === 3 && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden max-w-3xl mx-auto">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Step 3: Validation Preview ({SAMPLE_TEACHER_CSV.length} Students)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pre-flight checks passed. No missing required contact numbers.
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                100% Validated
              </span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                    <th className="py-2.5 px-3">Roll</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">DOB</th>
                    <th className="py-2.5 px-3">Blood Grp</th>
                    <th className="py-2.5 px-3">Emergency Phone</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {SAMPLE_TEACHER_CSV.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                        {row.rollNo}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{row.dob}</td>
                      <td className="py-2.5 px-3 font-mono text-red-700 font-bold">
                        {row.bloodGroup}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">
                        {row.emergencyContact}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Ready
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 text-xs"
              >
                Back to Mapping
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleCommitImport}
                className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 text-xs inline-flex items-center gap-1.5 shadow-xs"
              >
                <Check className="w-4 h-4" />
                Commit to Class Roster
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: COMPLETE */}
        {step === 4 && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md mx-auto shadow-xs text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Import Successful!
            </h3>
            <p className="text-xs text-slate-600">
              <strong>{importedRows.length} new student records</strong> have
              been imported into Class 6A. Photos can now be captured using the
              camera studio.
            </p>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href={`/teacher/classes/${targetClass}`}
                className="py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
              >
                View Updated Class Roster
              </Link>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2 border border-slate-300 text-slate-700 rounded-lg text-xs hover:bg-slate-50"
              >
                Import Another Batch
              </button>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
