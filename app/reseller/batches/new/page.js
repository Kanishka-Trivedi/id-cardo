"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Palette,
  Sliders,
  CheckSquare,
  ShieldCheck,
  Eye,
  FileCheck,
  Send,
  Hash,
  Sparkles,
  QrCode,
  Lock,
} from "@/components/ui/icons";

const STEPS = [
  { id: 1, title: "Select School & Group" },
  { id: 2, title: "Token Verification" },
  { id: 3, title: "Class & Cohort" },
  { id: 4, title: "Student Selection" },
  { id: 5, title: "Template Selection" },
  { id: 6, title: "Attribute Mapping" },
  { id: 7, title: "Pre-Press Preflight" },
  { id: 8, title: "Sample Preview" },
  { id: 9, title: "Proof Generation" },
  { id: 10, title: "Confirmation" },
];

export default function ResellerBatchGeneratorWizard() {
  const router = useRouter();
  const { workflowState, advanceOrderStage } = useWorkflow();
  const [currentStep, setCurrentStep] = useState(1);
  const [schools, setSchools] = useState([]);
  const [groups, setGroups] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState("SCH-DEL-001");
  const [selectedGroupId, setSelectedGroupId] = useState("GRP-2026-001");
  const [selectedCohort, setSelectedCohort] = useState("all");
  const [selectedTemplateId, setSelectedTemplateId] = useState("TPL-APEX-01");
  const [studentsCount, setStudentsCount] = useState(125);
  const [batchName, setBatchName] = useState("DPS RKP - Class 6 (Annual Batch 2026-27)");
  const [isGenerating, setIsGenerating] = useState(false);
  const [createdBatch, setCreatedBatch] = useState(null);

  // Field mappings
  const [mappings, setMappings] = useState({
    studentName: "name",
    admissionNo: "admissionNo",
    classGrade: "classGrade",
    rollNo: "rollNo",
    bloodGroup: "bloodGroup",
    photo: "photoUrl",
    qrPayload: "encrypted_admission_id",
  });

  useEffect(() => {
    async function loadData() {
      const [sList, gList, tList] = await Promise.all([
        resellerService.getAssignedSchools(),
        resellerService.getSharedGroups(),
        resellerService.getTemplates(),
      ]);
      const customSchools = (workflowState?.registeredSchools || []).map((s) => ({
        id: s.id,
        name: s.name,
        city: s.city,
        pincode: s.pincode,
      }));
      const combinedSchools = [
        ...customSchools.filter((cs) => !sList.some((s) => s.id === cs.id)),
        ...sList,
      ];
      setSchools(combinedSchools);
      setGroups(gList);
      setTemplates(tList);

      const awaitingOrder = (workflowState?.orders || []).find((o) =>
        ["reseller_data_received", "proof_generated", "proof_submitted"].includes(o.currentStageKey)
      );
      if (awaitingOrder) {
        if (awaitingOrder.schoolId && combinedSchools.some((s) => s.id === awaitingOrder.schoolId)) {
          setSelectedSchoolId(awaitingOrder.schoolId);
        }
        setBatchName(awaitingOrder.orderName);
        if (awaitingOrder.studentCount) setStudentsCount(awaitingOrder.studentCount);
      } else if (customSchools[0]) {
        setSelectedSchoolId(customSchools[0].id);
      }
    }
    loadData();
  }, [workflowState?.registeredSchools, workflowState?.orders]);

  const handleCreateBatch = async () => {
    setIsGenerating(true);
    try {
      const school = schools.find((s) => s.id === selectedSchoolId);
      const tpl = templates.find((t) => t.id === selectedTemplateId);
      const batchData = {
        batchName,
        schoolId: selectedSchoolId,
        schoolName: school ? school.name : "Delhi Public School, R.K. Puram",
        groupId: selectedGroupId,
        templateId: selectedTemplateId,
        templateName: tpl ? tpl.name : "DPS Elite CR80 Standard Horizontal",
        cardCount: studentsCount,
      };

      const result = await resellerService.createBatch(batchData);
      const awaitingProof = (workflowState.orders || []).find((o) =>
        ["reseller_data_received", "proof_generated", "proof_submitted"].includes(o.currentStageKey)
      );
      if (awaitingProof) {
        advanceOrderStage(
          awaitingProof.id,
          "proof_approved",
          awaitingProof.resellerName || "Authorized Reseller",
          `Compiled batch ${result.id || batchName} and submitted digital proof to Principal for freeze sign-off`
        );
      }
      setCreatedBatch(result);
      setCurrentStep(10);
    } catch (err) {
      alert("Error generating batch: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="10-Step Card Batch Generator"
        subtitle="Automated pre-press compilation wizard with cryptographically bound dataset verification and watermark generation"
      >
        {/* Step Progress Tracker */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 shadow-2xs overflow-x-auto">
          <div className="flex items-center justify-between min-w-[700px]">
            {STEPS.map((step, idx) => {
              const isPast = step.id < currentStep;
              const isCurrent = step.id === currentStep;
              return (
                <div key={step.id} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        isPast
                          ? "bg-emerald-600 text-white"
                          : isCurrent
                          ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white shadow-sm"
                          : "bg-slate-100 text-slate-500 border border-slate-200"
                      }`}
                    >
                      {isPast ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                    </div>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap hidden md:inline ${
                        isCurrent
                          ? "text-amber-800 font-bold"
                          : isPast
                          ? "text-slate-800"
                          : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`h-0.5 mx-2 flex-1 transition-colors ${
                        isPast ? "bg-emerald-600" : "bg-[var(--bg-secondary)]"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content Container */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-6 shadow-2xs min-h-[420px] flex flex-col justify-between">
          {/* STEP 1: Select School & Group */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Building2 className="w-4 h-4 text-amber-600" />
                <span>Step 1: Select Assigned School & Active Data Group</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                You can only generate batches for schools assigned to your territory that have actively shared student data.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Assigned Institution
                  </label>
                  <select
                    value={selectedSchoolId}
                    onChange={(e) => setSelectedSchoolId(e.target.value)}
                    className="w-full text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  >
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (UDISE: {s.udiseNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Shared Data Group Grant
                  </label>
                  <select
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="w-full text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  >
                    {groups
                      .filter((g) => g.schoolId === selectedSchoolId)
                      .map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.groupName} ({g.studentCount} students)
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Batch Name / Descriptive Label
                </label>
                <input
                  type="text"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  className="w-full text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Token Verification */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Step 2: Scoped Token & DPDP Authorization Verification</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Verifying the cryptographically signed data grant token issued by the School Principal.
              </p>

              <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Grant Token ID:</span>
                  <span className="tabular-nums font-semibold text-[var(--text-primary)]">TKN-DPS-2026-X9921</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Authorized Purpose:</span>
                  <span className="font-medium text-[var(--text-primary)] tabular-nums">
                    ID Card Production Only
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Token Validity:</span>
                  <span className="font-medium text-[var(--text-primary)]">Valid until 28 Dec 2026 (28 days left)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Statutory DPDP Exclusion:</span>
                  <span className="text-rose-700 font-medium">Aadhaar, Religion & Caste Filtered Out</span>
                </div>
              </div>

              <div className="p-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl flex items-center gap-2 text-xs text-[var(--text-primary)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Token signature verified against School Admin public key. Data stream unlocked.</span>
              </div>
            </div>
          )}

          {/* STEP 3: Class & Cohort */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Users className="w-4 h-4 text-amber-600" />
                <span>Step 3: Class & Cohort Filter</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Choose which specific classes and sections to compile in this print batch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {[
                  { id: "all", label: "All Class 6 (Sections A, B, C)", count: 125 },
                  { id: "sec-a", label: "Section 6-A Only", count: 42 },
                  { id: "sec-b", label: "Section 6-B Only", count: 41 },
                ].map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCohort(c.id);
                      setStudentsCount(c.count);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedCohort === c.id
                        ? "border-[#18181B] dark:border-[#F4F4F5] bg-[var(--bg-workspace)]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="font-semibold text-xs text-[var(--text-primary)]">{c.label}</div>
                    <div className="text-[11px] text-amber-700 font-bold mt-1">
                      {c.count} Enrolled Students
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Student Selection */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <CheckSquare className="w-4 h-4 text-amber-600" />
                <span>Step 4: Student Record Inclusion & Photo Readiness Check</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {studentsCount} students are included in this batch. All student photographs and required attributes have been validated.
              </p>

              <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Total Selected Records:</span>
                  <span className="font-bold text-[var(--text-primary)]">{studentsCount} Cards</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Photos Approved & Cropped:</span>
                  <span className="font-semibold text-emerald-700">{studentsCount} / {studentsCount} (100%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Emergency Contacts Present:</span>
                  <span className="font-semibold text-emerald-700">100% Complete</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Template Selection */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Palette className="w-4 h-4 text-amber-600" />
                <span>Step 5: Select Card Layout Template</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Select the approved design template for rendering cards in this batch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedTemplateId === tpl.id
                        ? "border-[#18181B] dark:border-[#F4F4F5] bg-[var(--bg-workspace)]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[var(--text-primary)]">{tpl.name}</span>
                      <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                        {tpl.orientation}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-1">{tpl.cardType}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: Attribute Mapping */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Sliders className="w-4 h-4 text-amber-600" />
                <span>Step 6: Dynamic Attribute Field Mapping</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Verify dynamic placeholders on the template match the scoped student data fields.
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {Object.entries(mappings).map(([key, val]) => (
                  <div key={key} className="p-2.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg flex items-center justify-between">
                    <span className="text-[var(--text-secondary)] font-medium capitalize">{key.replace(/([A-Z])/g, " $1")}:</span>
                    <span className="tabular-nums font-bold text-[var(--text-primary)] bg-[var(--bg-card)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 7: Pre-Press Preflight */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <span>Step 7: Automated Pre-Press Preflight Check</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Running automated quality checks against industrial card manufacturing standards.
              </p>

              <div className="space-y-2 text-xs">
                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between text-[var(--text-primary)]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Resolution Check (300 DPI Dye-Sublimation compliant)</span>
                  </div>
                  <span className="font-bold">PASSED</span>
                </div>

                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between text-[var(--text-primary)]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Outer Bleed Margin (3.0 mm boundary validated)</span>
                  </div>
                  <span className="font-bold">PASSED</span>
                </div>

                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-between text-[var(--text-primary)]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Dynamic QR Code Encryption & Error Correction Level H</span>
                  </div>
                  <span className="font-bold">PASSED</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: Sample Preview */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Eye className="w-4 h-4 text-amber-600" />
                <span>Step 8: Rendered Sample Card Inspection</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Preview of Card #1 in batch with live mapped student data and proof watermark.
              </p>

              <div className="p-3 sm:p-6 bg-[var(--bg-secondary)] rounded-xl flex items-center justify-center">
                <div className="w-full max-w-[320px] h-[200px] rounded-xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 shadow-xl relative overflow-hidden border border-white/20">
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none rotate-[-25deg]">
                    <span className="text-white/20 font-black text-2xl tracking-widest border-2 border-white/20 p-2 uppercase">
                      DIGITAL PROOF
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[var(--bg-card)]/20 flex items-center justify-center text-[10px] font-bold">
                      DPS
                    </div>
                    <div className="text-[11px] font-bold">DELHI PUBLIC SCHOOL</div>
                  </div>

                  <div className="flex items-center gap-3 my-auto">
                    <div className="w-14 h-16 bg-[var(--bg-card)]/30 rounded border border-white/40 flex items-center justify-center text-[10px]">
                      Photo
                    </div>
                    <div className="text-left text-xs space-y-0.5">
                      <div className="font-bold text-amber-300">Aarav Sharma</div>
                      <div className="text-[10px] text-white/80">Class 6 - Section A</div>
                      <div className="text-[9px] text-white/70">Adm No: ICR-2026-9041</div>
                      <div className="text-[9px] text-white/70">Blood: O+</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[8px] text-white/70 pt-1 border-t border-white/10">
                    <span>DIGITAL PROOF - NOT FOR ISSUE</span>
                    <QrCode className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: Proof Generation */}
          {currentStep === 9 && (
            <div className="space-y-4 text-center py-6">
              <Sparkles className="w-10 h-10 text-amber-600 mx-auto" />
              <div className="text-base font-bold text-[var(--text-primary)]">
                Ready to Compile & Cryptographically Sign Batch
              </div>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                Clicking Generate will produce the watermarked digital proof sheet for {studentsCount} students and calculate the SHA-256 batch integrity hash.
              </p>

              <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl max-w-md mx-auto text-left text-xs text-[var(--text-secondary)] space-y-1">
                <div className="font-semibold text-[var(--text-primary)]">Batch Summary</div>
                <div>Institution: Delhi Public School, R.K. Puram</div>
                <div>Quantity: {studentsCount} CR80 Cards</div>
                <div>Template: DPS Elite CR80 Standard Horizontal</div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleCreateBatch}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] rounded-lg shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isGenerating ? "Compiling Pre-Press Batch..." : "Generate Proof & Create Batch"}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 10: Confirmation */}
          {currentStep === 10 && createdBatch && (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Batch Generated & Cryptographically Sealed!
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Batch ID: <span className="font-bold text-[var(--text-primary)]">{createdBatch.id}</span>
                </p>
              </div>

              <div className="p-4 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl text-left text-xs max-w-lg mx-auto space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Batch Name:</span>
                  <span className="font-semibold text-[var(--text-primary)]">{createdBatch.batchName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Cards Compiled:</span>
                  <span className="font-bold text-amber-700">{createdBatch.cardCount} Cards</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Batch SHA-256 Hash:</span>
                  <span className="tabular-nums text-[10px] text-[var(--text-secondary)] truncate max-w-[220px]">
                    {createdBatch.hashDigest}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Current Status:</span>
                  <StatusChip status="pending" label="Proof Generated" />
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  href={`/reseller/batches/${createdBatch.id}/proof`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Watermarked Proof</span>
                </Link>

                <Link
                  href="/reseller/batches"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-workspace)] rounded-lg"
                >
                  <span>Go to Batches List</span>
                </Link>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {currentStep < 10 && (
            <div className="flex items-center justify-between pt-6 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}
                disabled={currentStep === 1}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              {currentStep < 9 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep((prev) => Math.min(prev + 1, 9))}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}
