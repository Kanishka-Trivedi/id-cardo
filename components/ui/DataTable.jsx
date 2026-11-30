"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  Filter,
  ShieldCheck,
  FileCheck,
  UserCheck,
  Info,
} from "lucide-react";
import StatusChip from "./StatusChip";

/**
 * 5 Rows of Realistic Fictional Indian School Data (§14 Deliverable):
 * Clearly tagged and identified as Fictional Demo Data per Section 1 requirements.
 */
export const SAMPLE_INDIAN_STUDENTS = [
  {
    id: "STU-001",
    name: "Aarav Sharma",
    admissionNo: "ICR-2026-0842",
    rollNo: "12",
    classGrade: "Class 6",
    section: "A",
    status: "active",
    consentStatus: "Verified Parent Consent",
    consentType: "digital",
    lastUpdated: "28 Nov 2026, 14:30",
    avatarBg: "bg-blue-100 text-blue-700",
    isFictionalDemo: true,
  },
  {
    id: "STU-002",
    name: "Riya Patel",
    admissionNo: "ICR-2026-0914",
    rollNo: "24",
    classGrade: "Class 6",
    section: "A",
    status: "locked",
    consentStatus: "Verified Parent Consent",
    consentType: "digital",
    lastUpdated: "28 Nov 2026, 11:15",
    avatarBg: "bg-purple-100 text-purple-700",
    isFictionalDemo: true,
  },
  {
    id: "STU-003",
    name: "Ananya Deshmukh",
    admissionNo: "ICR-2026-1022",
    rollNo: "05",
    classGrade: "Class 6",
    section: "A",
    status: "draft",
    consentStatus: "Pending Parent Consent",
    consentType: "pending",
    lastUpdated: "27 Nov 2026, 16:45",
    avatarBg: "bg-rose-100 text-rose-700",
    isFictionalDemo: true,
  },
  {
    id: "STU-004",
    name: "Vivaan Mukherjee",
    admissionNo: "ICR-2026-1108",
    rollNo: "38",
    classGrade: "Class 6",
    section: "A",
    status: "active",
    consentStatus: "Signed Paper Form",
    consentType: "paper",
    lastUpdated: "26 Nov 2026, 10:20",
    avatarBg: "bg-emerald-100 text-emerald-700",
    isFictionalDemo: true,
  },
  {
    id: "STU-005",
    name: "Diya Sundaram",
    admissionNo: "ICR-2026-1150",
    rollNo: "19",
    classGrade: "Class 6",
    section: "A",
    status: "pending",
    consentStatus: "Parent Consent In Review",
    consentType: "review",
    lastUpdated: "25 Nov 2026, 09:50",
    avatarBg: "bg-amber-100 text-amber-700",
    isFictionalDemo: true,
  },
];

export default function DataTable({
  data = SAMPLE_INDIAN_STUDENTS,
  totalRecords = 42,
  currentPage = 1,
  pageSize = 5,
  onRowSelect,
  className = "",
}) {
  const [selectedIds, setSelectedIds] = useState(["STU-001"]);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(data.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isAllSelected = data.length > 0 && selectedIds.length === data.length;
  const isIndeterminate =
    selectedIds.length > 0 && selectedIds.length < data.length;

  return (
    <div className={`bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden ${className}`}>
      {/* Demo Data Disclaimer Banner (§1 Refinement Requirement) */}
      <div className="bg-amber-50/80 border-b border-amber-200/80 px-4 py-2 flex items-center justify-between text-xs text-amber-900">
        <div className="flex items-center gap-2 font-medium">
          <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>Fictional Demonstration Dataset · Synthetic Indian student profiles for UI/UX testing only (No real PII).</span>
        </div>
        <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-1.5 py-0.5 rounded uppercase font-semibold">
          Demo Mock
        </span>
      </div>

      {/* Table Action Bar */}
      <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs sm:text-sm pl-9 pr-3 py-1.5 w-full sm:w-64 md:w-80 rounded-lg border border-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Class 6A (All)</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 flex items-center justify-between sm:justify-start gap-2">
          <span>
            Selected: <strong className="text-slate-900 font-semibold">{selectedIds.length}</strong> of {data.length}
          </span>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto w-full">
        <table className="w-full min-w-[640px] text-left border-collapse" aria-label="Student Roster">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide select-none">
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all students on page"
                  checked={isAllSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = isIndeterminate;
                  }}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                />
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold cursor-pointer group"
                >
                  <span>Student Name & ID</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />
                </button>
              </th>
              <th className="py-3 px-4">Class</th>
              <th className="py-3 px-4">Dataset Status</th>
              <th className="py-3 px-4">DPDP Consent</th>
              <th className="py-3 px-4 text-right">Last Updated</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {data.map((student) => {
              const isSelected = selectedIds.includes(student.id);
              return (
                <tr
                  key={student.id}
                  onClick={() => handleSelectRow(student.id)}
                  className={`transition-colors cursor-pointer ${
                    isSelected ? "bg-blue-50/50 hover:bg-blue-50/80" : "hover:bg-slate-50/70"
                  }`}
                >
                  <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      aria-label={`Select ${student.name}`}
                      checked={isSelected}
                      onChange={() => handleSelectRow(student.id)}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>

                  {/* Name and Admission ID */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs shrink-0 select-none ${student.avatarBg}`}
                      >
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 text-sm hover:text-blue-600 transition-colors flex items-center gap-1.5">
                          <span>{student.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1 rounded">
                            Demo
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          {student.admissionNo} · Roll #{student.rollNo}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Class and Section */}
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                      {student.classGrade} - {student.section}
                    </span>
                  </td>

                  {/* StatusChip */}
                  <td className="py-3.5 px-4">
                    <StatusChip status={student.status} />
                  </td>

                  {/* DPDP Consent */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {student.consentType === "digital" && (
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {student.consentType === "paper" && (
                        <FileCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                      {student.consentType === "pending" && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                      )}
                      {student.consentType === "review" && (
                        <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      )}
                      <span className="text-xs text-slate-600 font-medium">
                        {student.consentStatus}
                      </span>
                    </div>
                  </td>

                  {/* Last Updated */}
                  <td className="py-3.5 px-4 text-right text-xs text-slate-400 font-mono">
                    {student.lastUpdated}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span>Showing</span>
          <span className="font-semibold text-slate-700">1</span>
          <span>to</span>
          <span className="font-semibold text-slate-700">{data.length}</span>
          <span>of</span>
          <span className="font-semibold text-slate-700">{totalRecords}</span>
          <span>student records (Fictional Demo)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-slate-700 transition-colors"
            aria-label="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            <span className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium text-xs">
              1
            </span>
            <span className="px-2.5 py-1 rounded-md text-slate-600 hover:bg-slate-200/60 cursor-pointer font-medium text-xs transition-colors">
              2
            </span>
            <span className="px-2.5 py-1 rounded-md text-slate-600 hover:bg-slate-200/60 cursor-pointer font-medium text-xs transition-colors">
              3
            </span>
            <span className="px-1 text-slate-400">...</span>
            <span className="px-2.5 py-1 rounded-md text-slate-600 hover:bg-slate-200/60 cursor-pointer font-medium text-xs transition-colors">
              9
            </span>
          </div>

          <button
            type="button"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
