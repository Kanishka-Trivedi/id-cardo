"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  STUDENT_SCHEMA_FIELDS,
  DEFAULT_FIELD_SETTINGS,
  GFORM_CHANGED_EVENT,
  VALID_BLOOD_GROUPS,
  getFormConfigsForSchool,
  getResponsesForSchool,
  saveGoogleFormConfig,
  buildClassWhatsAppShare,
  generateGoogleFormCsvTemplate,
  importGoogleFormCsvResponses,
  simulateMockGoogleFormSync,
  editGoogleFormResponse,
  verifyGoogleFormResponse,
  rejectGoogleFormResponse,
  markResponseImported,
  computeCollectionStats,
} from "@/services/googleFormCollectionService";
import {
  ExternalLink,
  Copy,
  MessageCircle,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Edit3,
  UserPlus,
  Camera,
  Download,
  Info,
  X,
  FileSpreadsheet,
  ShieldAlert,
  ArrowRight,
  Check,
} from "@/components/ui/icons";

const STATUS_STYLES = {
  pending: "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
  needs_correction: "bg-amber-50 text-amber-800 border-amber-200",
  verified: "bg-emerald-50 text-emerald-700 dark:text-emerald-400 border-emerald-200",
  rejected: "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30",
  imported: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
};

const STAGES = [
  { id: 1, label: "Configure Form" },
  { id: 2, label: "Share with Parents" },
  { id: 3, label: "Review Responses" },
];

export default function GoogleFormCollectionPanel({
  schoolId = "SCH-000101",
  schoolName = "Delhi Public School, R.K. Puram",
  teacherName = "Assigned Class Teacher",
  assignedClasses = [],
  selectedClassId,
  onSelectClassId,
  existingRoster = [],
  onImportStudentToSystem,
}) {
  const normalizedClasses = useMemo(() => {
    if (Array.isArray(assignedClasses) && assignedClasses.length > 0) {
      return assignedClasses.map((c, idx) => ({
        id: c.id || `class-${idx + 1}`,
        grade: c.grade || c.label || "Class 6",
        section: c.section || (Array.isArray(c.sections) ? c.sections[0] : "A") || "A",
        academicYear: c.academicYear || "2026-27",
      }));
    }
    return [
      { id: "class-6a", grade: "Class 6", section: "A", academicYear: "2026-27" },
      { id: "class-6b", grade: "Class 6", section: "B", academicYear: "2026-27" },
    ];
  }, [assignedClasses]);

  const [internalClassId, setInternalClassId] = useState(normalizedClasses[0]?.id || "class-6a");
  const activeClassId =
    selectedClassId && normalizedClasses.some((c) => c.id === selectedClassId)
      ? selectedClassId
      : internalClassId;

  const setActiveClassId = (nextId) => {
    setInternalClassId(nextId);
    onSelectClassId?.(nextId);
  };

  const activeClassObj =
    normalizedClasses.find((c) => c.id === activeClassId) || normalizedClasses[0];

  const [configs, setConfigs] = useState([]);
  const [responses, setResponses] = useState([]);
  const [stage, setStage] = useState(1);
  const [helpOpen, setHelpOpen] = useState(false);
  const helpRef = useRef(null);

  const [formTitle, setFormTitle] = useState("");
  const [googleFormUrl, setGoogleFormUrl] = useState("");
  const [academicSession, setAcademicSession] = useState("2026-27");
  const [expectedTargetCount, setExpectedTargetCount] = useState("40");
  const [submissionDeadline, setSubmissionDeadline] = useState("");
  const [supportsGooglePhotoUpload, setSupportsGooglePhotoUpload] = useState(false);
  const [fieldSettings, setFieldSettings] = useState(DEFAULT_FIELD_SETTINGS);

  const [csvText, setCsvText] = useState("");
  const [showCsvBox, setShowCsvBox] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [banner, setBanner] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  // Response Review / Edit / Reject modals
  const [inspectingResp, setInspectingResp] = useState(null);
  const [editingResp, setEditingResp] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [rejectingResp, setRejectingResp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const allowedClassIds = useMemo(() => normalizedClasses.map((c) => c.id), [normalizedClasses]);

  useEffect(() => {
    function handleOutside(e) {
      if (helpRef.current && !helpRef.current.contains(e.target)) {
        setHelpOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const reloadData = () => {
    const cfgs = getFormConfigsForSchool(schoolId, allowedClassIds);
    const resps = getResponsesForSchool(schoolId, { classId: activeClassId });
    setConfigs(cfgs);
    setResponses(resps);
  };

  useEffect(() => {
    reloadData();
    const sync = () => reloadData();
    window.addEventListener(GFORM_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(GFORM_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [schoolId, activeClassId, allowedClassIds.join(",")]);

  const activeConfig = useMemo(
    () => configs.find((c) => c.classId === activeClassId) || null,
    [configs, activeClassId]
  );

  // Populate editor inputs when switching class or loading saved form
  useEffect(() => {
    if (activeConfig) {
      setFormTitle(activeConfig.formTitle || "");
      setGoogleFormUrl(activeConfig.googleFormUrl || "");
      setAcademicSession(activeConfig.academicSession || "2026-27");
      setExpectedTargetCount(
        activeConfig.expectedTargetCount ? String(activeConfig.expectedTargetCount) : ""
      );
      setSubmissionDeadline(activeConfig.submissionDeadline || "");
      setSupportsGooglePhotoUpload(Boolean(activeConfig.supportsGooglePhotoUpload));
      setFieldSettings(activeConfig.fieldSettings || DEFAULT_FIELD_SETTINGS);
    } else if (activeClassObj) {
      setFormTitle(`${schoolName} - ${activeClassObj.grade} Sec ${activeClassObj.section} Student ID Info`);
      setGoogleFormUrl("");
      setAcademicSession(activeClassObj.academicYear || "2026-27");
      setExpectedTargetCount("40");
      setSubmissionDeadline("");
      setSupportsGooglePhotoUpload(false);
      setFieldSettings(DEFAULT_FIELD_SETTINGS);
    }
  }, [activeConfig?.id, activeClassId, schoolName]);

  const stats = useMemo(
    () =>
      computeCollectionStats({
        schoolId,
        classId: activeClassId,
        configs,
        responses,
      }),
    [schoolId, activeClassId, configs, responses]
  );

  const whatsAppShare = useMemo(
    () => (activeConfig ? buildClassWhatsAppShare(activeConfig) : null),
    [activeConfig]
  );

  // Actual saved state completions (never driven solely by button clicks)
  const stage1Completed = Boolean(activeConfig?.id && activeConfig?.googleFormUrl);
  const stage2Completed = stage1Completed && responses.length > 0;
  const stage3Completed = stage1Completed && stats.importedCount > 0 && stats.pendingSubmissions === 0;

  const isStageCompleted = (id) => {
    if (id === 1) return stage1Completed;
    if (id === 2) return stage2Completed;
    if (id === 3) return stage3Completed;
    return false;
  };

  const notify = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 6000);
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    const res = saveGoogleFormConfig({
      id: activeConfig?.id || null,
      schoolId,
      schoolName,
      academicSession,
      classId: activeClassId,
      classGrade: activeClassObj?.grade || "Class 6",
      section: activeClassObj?.section || "A",
      formTitle,
      googleFormUrl,
      expectedTargetCount,
      submissionDeadline,
      fieldSettings,
      supportsGooglePhotoUpload,
      createdByName: teacherName,
    });

    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    reloadData();
    setStage(2);
    notify(
      "success",
      `Saved Google Form setup for ${res.config.classGrade} – Sec ${res.config.section}. Ready to share with parents.`
    );
  };

  const toggleFieldSetting = (fieldKey, prop) => {
    setFieldSettings((prev) => {
      const curr = prev[fieldKey] || { enabled: true, required: false };
      if (prop === "enabled") {
        const nextEnabled = !curr.enabled;
        return {
          ...prev,
          [fieldKey]: { enabled: nextEnabled, required: nextEnabled ? curr.required : false },
        };
      }
      return {
        ...prev,
        [fieldKey]: { enabled: true, required: !curr.required },
      };
    });
  };

  const handleCopy = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      notify("success", `${label} copied to clipboard.`);
    } catch {
      notify("info", `Copy value: ${text}`);
    }
  };

  const handleDownloadCsvTemplate = () => {
    const csv = generateGoogleFormCsvTemplate(activeConfig || { fieldSettings });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `id_cardo_${activeClassId}_google_form_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("success", "Downloaded CSV response template matching ID Cardo student fields.");
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
      setShowCsvBox(true);
    };
    reader.readAsText(file);
  };

  const handleImportCsv = () => {
    if (!activeConfig) {
      notify("error", "Save your Google Form configuration in Stage 1 first before importing responses.");
      return;
    }
    const res = importGoogleFormCsvResponses({
      formConfig: activeConfig,
      csvText,
      existingRoster,
    });
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setCsvText("");
    setShowCsvBox(false);
    reloadData();
    notify(
      "success",
      `Imported ${res.importedCount} Google Form CSV response${res.importedCount === 1 ? "" : "s"} into the review queue.`
    );
  };

  const handleMockSync = () => {
    if (!activeConfig) {
      notify("error", "Save a Google Form configuration in Stage 1 before running sync simulation.");
      return;
    }
    setSyncing(true);
    setTimeout(() => {
      const res = simulateMockGoogleFormSync({
        formConfig: activeConfig,
        existingRoster,
      });
      setSyncing(false);
      reloadData();
      if (res.ok) {
        notify(
          "info",
          `[Development Simulation] Loaded ${res.syncedCount} sample Google Form responses for review.`
        );
      }
    }, 450);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingResp || !activeConfig) return;
    editGoogleFormResponse({
      responseId: editingResp.id,
      updates: editDraft,
      formConfig: activeConfig,
      existingRoster,
    });
    setEditingResp(null);
    reloadData();
    notify("success", "Response updated and re-validated against ID Cardo student rules.");
  };

  const handleVerify = (resp) => {
    const res = verifyGoogleFormResponse(resp.id);
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    reloadData();
    notify("success", `Verified response for ${resp.mapped.name}. Ready to import into official student records.`);
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectingResp) return;
    const res = rejectGoogleFormResponse(rejectingResp.id, rejectReason);
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setRejectingResp(null);
    setRejectReason("");
    reloadData();
    notify("info", `Rejected submission for ${rejectingResp.mapped.name}.`);
  };

  const handleImportVerified = async (resp) => {
    if (resp.reviewStatus !== "verified") {
      notify("error", "Teacher must verify this response before importing into student records.");
      return;
    }
    const createdStudent = await onImportStudentToSystem({
      name: resp.mapped.name,
      admissionNo: resp.mapped.admissionNo,
      rollNo: resp.mapped.rollNo,
      classId: resp.classId,
      classGrade: resp.classGrade,
      section: resp.section,
      dob: resp.mapped.dob || "01 Jan 2014",
      gender: resp.mapped.gender || "Not Specified",
      bloodGroup: resp.mapped.bloodGroup,
      emergencyContact: resp.mapped.emergencyContact,
      fatherName: resp.mapped.fatherName || "Parent / Guardian",
      address: resp.mapped.address || "",
      photoUrl: null,
      photoStatus: "missing",
      consentStatus: "pending",
      sourceCollectionMethod: "google_form_verified",
    });

    markResponseImported(resp.id, createdStudent?.id || `STU-${Date.now().toString().slice(-4)}`);
    reloadData();
    notify(
      "success",
      `${resp.mapped.name} imported into ID Cardo student roster (photo marked Missing for Camera Studio capture).`
    );
  };

  const filteredResponses = useMemo(() => {
    return responses.filter((r) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "incomplete") return r.isIncomplete || (r.validationErrors || []).length > 0;
      if (statusFilter === "duplicate") return r.isDuplicate;
      return r.reviewStatus === statusFilter;
    });
  }, [responses, statusFilter]);

  const inputClass =
    "w-full h-9 px-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF] transition-colors";

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
      {/* Connected 3-Stage Header & Stepper */}
      <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-0.5 lg:pb-0">
          {STAGES.map((item, idx) => {
            const isCurrent = stage === item.id;
            const completed = isStageCompleted(item.id);
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => setStage(item.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? "bg-[var(--bg-secondary)] text-[var(--text-primary)] font-semibold border border-[#18181B] dark:border-[#F4F4F5]"
                      : completed
                        ? "text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-transparent font-medium"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-semibold inline-flex items-center justify-center ${
                      isCurrent
                        ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white"
                        : completed
                          ? "bg-emerald-600 text-white"
                          : "bg-[var(--bg-secondary)] text-[var(--text-muted)]"
                    }`}
                  >
                    {completed && !isCurrent ? <Check className="w-2.5 h-2.5" strokeWidth={2.5} /> : item.id}
                  </span>
                  <span>
                    {item.id}. {item.label}
                  </span>
                </button>
                {idx < STAGES.length - 1 && (
                  <span className="text-[var(--text-muted)] text-xs select-none" aria-hidden="true">
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Controls: Target Class Selector (if multi) + Contextual Technical Info Popover */}
        <div className="flex items-center gap-2.5 shrink-0">
          {normalizedClasses.length > 1 && (
            <select
              aria-label="Google Form target class"
              value={activeClassId}
              onChange={(e) => setActiveClassId(e.target.value)}
              className="h-7 px-2.5 rounded-md bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
            >
              {normalizedClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.grade} – Sec {cls.section}
                </option>
              ))}
            </select>
          )}

          <div className="relative" ref={helpRef}>
            <button
              type="button"
              onClick={() => setHelpOpen((prev) => !prev)}
              aria-expanded={helpOpen}
              aria-label="Integration help"
              className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center justify-center transition-colors cursor-pointer"
              title="How Google Forms & CSV import work"
            >
              <Info className="w-3.5 h-3.5" />
            </button>

            {helpOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-lg p-3.5 z-40 text-xs space-y-2 text-[var(--text-secondary)]">
                <div className="font-semibold text-[var(--text-primary)]">How Google Forms sync works</div>
                <p className="leading-relaxed">
                  Saving your Google Form link lets you share it with parents on WhatsApp right away. Responses are brought into ID Cardo by exporting a CSV from Google Sheets/Forms (or using Dev Mock Sync for testing). Direct automatic sync requires backend Google Forms OAuth setup.
                </p>
                <p className="leading-relaxed">
                  Google Forms file uploads require parent Google sign-in, so portraits are always captured or matched cleanly inside ID Cardo.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          role="status"
          className={`mx-5 mt-4 px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${
            banner.type === "error"
              ? "bg-red-50 dark:bg-red-500/15 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400"
              : banner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <span className="font-medium">{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-medium underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* STAGE 1: CONFIGURE FORM */}
      {stage === 1 && (
        <form onSubmit={handleSaveConfig} noValidate className="p-5 sm:p-6 max-w-3xl space-y-6 text-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Form Details & Field Mapping
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Connect your Google Form for {activeClassObj?.grade} – Sec {activeClassObj?.section} and choose which student fields to collect.
              </p>
            </div>
            {activeConfig?.googleFormUrl && (
              <a
                href={activeConfig.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium shrink-0"
              >
                <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
                <span>Preview</span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="gf-title" className="block font-medium text-[var(--text-primary)] mb-1.5">
                Google Form Title
              </label>
              <input
                id="gf-title"
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. DPS RKP Class 6-A ID Card Info Form"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="gf-url" className="block font-medium text-[var(--text-primary)] mb-1.5">
                Google Form URL
              </label>
              <input
                id="gf-url"
                type="url"
                value={googleFormUrl}
                onChange={(e) => setGoogleFormUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/e/.../viewform"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="gf-session" className="block font-medium text-[var(--text-primary)] mb-1.5">
                Academic Session
              </label>
              <input
                id="gf-session"
                type="text"
                value={academicSession}
                onChange={(e) => setAcademicSession(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="gf-target" className="block font-medium text-[var(--text-primary)] mb-1.5">
                Expected Student Count
              </label>
              <input
                id="gf-target"
                type="number"
                min="1"
                value={expectedTargetCount}
                onChange={(e) => setExpectedTargetCount(e.target.value)}
                placeholder="e.g. 40"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="gf-deadline" className="block font-medium text-[var(--text-primary)] mb-1.5">
                Parent Submission Deadline <span className="font-normal text-[var(--text-muted)]">(Optional)</span>
              </label>
              <input
                id="gf-deadline"
                type="text"
                value={submissionDeadline}
                onChange={(e) => setSubmissionDeadline(e.target.value)}
                placeholder="e.g. 15 Dec 2026, 6:00 PM"
                className={inputClass}
              />
            </div>
          </div>

          {/* Clean Checklist for ID Cardo Student Field Mapping */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-[var(--text-primary)]">ID Cardo Student Field Mapping</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Select which student details your form collects and mark mandatory fields.
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV Header Template</span>
              </button>
            </div>

            <div className="border border-[var(--border-subtle)] rounded-xl divide-y divide-[var(--border-subtle)] bg-[var(--bg-workspace)]">
              {STUDENT_SCHEMA_FIELDS.map((field) => {
                const cfg = fieldSettings[field.key] || {
                  enabled: true,
                  required: field.defaultRequired,
                };
                return (
                  <div
                    key={field.key}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={cfg.enabled !== false}
                        disabled={field.lockRequired}
                        onChange={() => toggleFieldSetting(field.key, "enabled")}
                        className="accent-[#18181B] dark:accent-[#F4F4F5] rounded"
                      />
                      <span
                        className={`truncate font-medium ${
                          cfg.enabled === false ? "text-[var(--text-muted)] line-through" : "text-[var(--text-primary)]"
                        }`}
                      >
                        {field.label}
                      </span>
                    </label>

                    <button
                      type="button"
                      disabled={field.lockRequired || cfg.enabled === false}
                      onClick={() => toggleFieldSetting(field.key, "required")}
                      className={`text-[11px] shrink-0 transition-colors cursor-pointer disabled:cursor-default ${
                        cfg.required
                          ? "font-medium text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      } disabled:opacity-65`}
                    >
                      {cfg.required ? "Required" : "Optional"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Concise Photo Collection Policy */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Camera className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Student Photo Collection Policy: </span>
              Capture or bulk-match 300 DPI student portraits in{" "}
              <Link href="/teacher/photos" className="font-medium text-[var(--text-primary)] hover:underline">
                Camera Studio
              </Link>{" "}
              or{" "}
              <Link href="/teacher/photos/bulk" className="font-medium text-[var(--text-primary)] hover:underline">
                Bulk Photo Matcher
              </Link>{" "}
              after importing form responses.
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {activeConfig ? (
              <button
                type="button"
                onClick={() => setStage(2)}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Skip to Share with Parents →
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>{activeConfig ? "Update Configuration" : "Save Configuration"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* STAGE 2: SHARE WITH PARENTS */}
      {stage === 2 && (
        <div className="p-5 sm:p-6 max-w-3xl space-y-5 text-xs">
          {!activeConfig ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Form configuration required first
              </p>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                Save your Google Form title and link in Stage 1 to generate the parent sharing link and prefilled WhatsApp message.
              </p>
              <button
                type="button"
                onClick={() => setStage(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
              >
                <span>Go to Configure Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div className="space-y-1 min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--text-primary)]">
                    {activeConfig.formTitle}
                  </div>
                  <div className="tabular-nums text-xs text-[var(--text-primary)] break-all">
                    {activeConfig.googleFormUrl}
                  </div>
                  {activeConfig.submissionDeadline && (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Submission deadline:{" "}
                      <span className="font-medium text-[var(--text-primary)]">
                        {activeConfig.submissionDeadline}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeConfig.googleFormUrl, "url", "Google Form URL")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>{copiedKey === "url" ? "Copied Link" : "Copy Link"}</span>
                  </button>
                  <a
                    href={activeConfig.googleFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>Open Form</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text-primary)]">Parent Message Preview</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(whatsAppShare.message, "msg", "WhatsApp parent message")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedKey === "msg" ? "Message Copied" : "Copy Message"}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs whitespace-pre-wrap font-sans leading-relaxed">
                  {whatsAppShare?.message}
                </pre>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {whatsAppShare?.disclaimer}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  ← Edit Form Settings
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      window.open(whatsAppShare.waUrl, "_blank", "noopener,noreferrer")
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStage(3)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold transition-colors cursor-pointer"
                  >
                    <span>Review Responses</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* STAGE 3: REVIEW RESPONSES */}
      {stage === 3 && (
        <div>
          {/* Compact Summary Line & Import Controls */}
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
              <span>
                Expected: <strong className="text-[var(--text-primary)] tabular-nums">{stats.expectedTarget || "—"}</strong>
              </span>
              <span className="text-[var(--text-muted)]">|</span>
              <span>
                Received: <strong className="text-[var(--text-primary)] tabular-nums">{stats.totalReceived}</strong>
              </span>
              <span className="text-[var(--text-muted)]">|</span>
              <span>
                Pending: <strong className="text-amber-700 dark:text-amber-400 tabular-nums">{stats.pendingSubmissions}</strong>
              </span>
              <span className="text-[var(--text-muted)]">|</span>
              <span>
                Verified:{" "}
                <strong className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {stats.verifiedCount}
                </strong>{" "}
                <span className="text-[11px]">({stats.importedCount} imported)</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--text-primary)] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Upload CSV</span>
                <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={() => setShowCsvBox((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{showCsvBox ? "Hide CSV Paste" : "Paste CSV"}</span>
              </button>

              <button
                type="button"
                onClick={handleMockSync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
                title="Load sample responses in development when Google Forms API is not connected"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                <span>{syncing ? "Syncing..." : "Dev Mock Sync"}</span>
              </button>
            </div>
          </div>

          {/* Optional CSV Paste Drawer */}
          {showCsvBox && (
            <div className="p-4 bg-[var(--bg-workspace)] border-b border-[var(--border-subtle)] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <strong className="text-[var(--text-primary)]">Paste Google Sheets / Forms CSV Export Rows</strong>
                <button
                  type="button"
                  onClick={handleDownloadCsvTemplate}
                  className="text-[var(--text-primary)] font-medium hover:underline cursor-pointer"
                >
                  Use Template Format
                </button>
              </div>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={`"Student Full Name","Admission Number / Student ID","Class Roll Number","Date of Birth","Gender","Blood Group","Parent / Guardian Name","Parent Emergency Phone","Residential Address"\n"Ananya Gupta","ICR-2026-9120","14","18 Sep 2014","Female","O+","Suresh Gupta","+91 98111 45678","New Delhi"`}
                className="w-full p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] tabular-nums text-[11px] text-[var(--text-primary)]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCsvBox(false)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportCsv}
                  className="px-4 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
                >
                  Import CSV Responses
                </button>
              </div>
            </div>
          )}

          {/* Compact Filter Tab Row */}
          <div className="px-5 border-b border-[var(--border-subtle)] flex items-center gap-5 overflow-x-auto text-xs">
            {[
              { id: "all", label: `All (${responses.length})` },
              { id: "pending", label: "Pending Review" },
              { id: "incomplete", label: `Incomplete / Errors (${stats.incompleteResponses})` },
              { id: "duplicate", label: `Duplicates (${stats.duplicateResponses})` },
              { id: "verified", label: `Verified (${stats.readyToImportCount})` },
              { id: "imported", label: `Imported (${stats.importedCount})` },
              { id: "rejected", label: `Rejected (${stats.rejectedResponses})` },
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative py-3 whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-[var(--text-primary)] font-semibold" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Response Review Table */}
          {filteredResponses.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2.5 text-xs">
              <div className="font-semibold text-[var(--text-primary)]">
                {!activeConfig
                  ? "Configure your Google Form first"
                  : responses.length === 0
                    ? "No parent responses imported yet"
                    : "No responses match this filter"}
              </div>
              <p className="text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                {!activeConfig
                  ? "Return to Stage 1 to save your form link and field mapping, then share the link with parents and import exported CSV responses here."
                  : responses.length === 0
                    ? "Once parents submit details on WhatsApp, export responses as CSV from Google Forms and upload or paste them above — or click Dev Mock Sync to test the review workflow."
                    : "Switch back to All to view all imported submissions for this class."}
              </p>
              {!activeConfig && (
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
                >
                  <span>Go to Configure Form</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--bg-workspace)] border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Roll & Student</th>
                    <th className="py-2.5 px-3">Adm No / Blood</th>
                    <th className="py-2.5 px-3">Guardian & Contact</th>
                    <th className="py-2.5 px-3">Validation / Flags</th>
                    <th className="py-2.5 px-3">Review Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredResponses.map((resp) => {
                    const statusClass =
                      STATUS_STYLES[resp.reviewStatus] || "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]";
                    const canVerify =
                      resp.reviewStatus !== "verified" &&
                      resp.reviewStatus !== "imported" &&
                      !resp.isIncomplete &&
                      !(resp.validationErrors || []).length &&
                      !resp.isDuplicate;
                    const canImport = resp.reviewStatus === "verified";

                    return (
                      <tr key={resp.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[var(--text-primary)]">
                            {resp.mapped.rollNo ? `#${resp.mapped.rollNo} · ` : ""}
                            {resp.mapped.name || "Unnamed Student"}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            DOB: {resp.mapped.dob || "Missing"} ·{" "}
                            {resp.source === "dev_mock_sync" ? "Dev Mock Sync" : "CSV Export"}
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="tabular-nums text-[var(--text-primary)]">
                            {resp.mapped.admissionNo || "Auto on import"}
                          </div>
                          <div className="text-[11px] tabular-nums text-red-700 dark:text-red-400">
                            Blood: {resp.mapped.bloodGroup || "Missing"}
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-medium text-[var(--text-primary)]">{resp.mapped.fatherName || "—"}</div>
                          <div className="tabular-nums text-[11px] text-[var(--text-muted)]">
                            {resp.mapped.emergencyContact || "Missing"}
                          </div>
                        </td>

                        <td className="py-3 px-3 max-w-[240px]">
                          {resp.isDuplicate && (
                            <div className="text-[11px] font-medium text-red-700 dark:text-red-400 flex items-start gap-1">
                              <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>Duplicate: {resp.duplicateReason}</span>
                            </div>
                          )}
                          {resp.isIncomplete && (
                            <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400 flex items-start gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>Missing: {resp.missingFields.join(", ")}</span>
                            </div>
                          )}
                          {(resp.validationErrors || []).map((err) => (
                            <div key={err} className="text-[11px] text-red-700 dark:text-red-400">
                              {err}
                            </div>
                          ))}
                          {resp.isValidForImport && !resp.isDuplicate && (
                            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              All required fields valid
                            </span>
                          )}
                          {resp.rejectionReason && (
                            <div className="text-[11px] text-red-700 dark:text-red-400">
                              Rejected: {resp.rejectionReason}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-3">
                          <span
                            className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${statusClass}`}
                          >
                            {resp.reviewStatus.replace(/_/g, " ")}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setInspectingResp(resp)}
                              className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                              title="View Response Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {resp.reviewStatus !== "imported" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingResp(resp);
                                  setEditDraft({ ...resp.mapped });
                                }}
                                className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                                title="Edit / Correct Response"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {canVerify && (
                              <button
                                type="button"
                                onClick={() => handleVerify(resp)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Mark Verified</span>
                              </button>
                            )}

                            {canImport && (
                              <button
                                type="button"
                                onClick={() => handleImportVerified(resp)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>Import Record</span>
                              </button>
                            )}

                            {resp.reviewStatus === "imported" && resp.importedStudentId && (
                              <Link
                                href={`/teacher/students/${resp.importedStudentId}/photo`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium"
                              >
                                <Camera className="w-3 h-3 text-[var(--text-muted)]" />
                                <span>Capture Photo</span>
                              </Link>
                            )}

                            {resp.reviewStatus !== "imported" && resp.reviewStatus !== "rejected" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingResp(resp);
                                  setRejectReason("");
                                }}
                                className="p-1.5 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/15 hover:bg-[#E0C2BC]/60 text-red-700 dark:text-red-400 cursor-pointer"
                                title="Reject Submission"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* View Modal */}
      {inspectingResp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] max-w-md w-full p-5 space-y-4 shadow-2xl text-xs animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">Submission Details</h4>
              <button
                type="button"
                onClick={() => setInspectingResp(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 bg-[var(--bg-workspace)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
              {STUDENT_SCHEMA_FIELDS.map((f) => (
                <div key={f.key} className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">{f.label}:</span>
                  <span className="font-medium text-[var(--text-primary)] text-right">
                    {inspectingResp.mapped?.[f.key] || "—"}
                  </span>
                </div>
              ))}
              {inspectingResp.photoNote && (
                <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-amber-700 dark:text-amber-400">
                  {inspectingResp.photoNote}
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInspectingResp(null)}
                className="px-4 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Correct Modal */}
      {editingResp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] max-w-lg w-full p-5 space-y-4 shadow-2xl text-xs max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">Edit & Correct Submission</h4>
              <button
                type="button"
                onClick={() => setEditingResp(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STUDENT_SCHEMA_FIELDS.map((f) => (
                <div key={f.key} className={f.key === "address" ? "sm:col-span-2" : ""}>
                  <label className="block font-medium text-[var(--text-primary)] mb-1">{f.label}</label>
                  {f.key === "bloodGroup" ? (
                    <select
                      value={editDraft[f.key] || ""}
                      onChange={(e) => setEditDraft({ ...editDraft, [f.key]: e.target.value })}
                      className="w-full h-9 px-3 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)]"
                    >
                      <option value="">-- Select --</option>
                      {VALID_BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editDraft[f.key] || ""}
                      onChange={(e) => setEditDraft({ ...editDraft, [f.key]: e.target.value })}
                      className="w-full h-9 px-3 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)]"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setEditingResp(null)}
                className="px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-semibold cursor-pointer"
              >
                Save Corrections
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectingResp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmReject}
            className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] max-w-md w-full p-5 space-y-4 shadow-2xl text-xs animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Reject Submission — {rejectingResp.mapped.name}
              </h4>
              <button
                type="button"
                onClick={() => setRejectingResp(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label htmlFor="gf-reject-reason" className="block font-medium text-[var(--text-primary)] mb-1">
                Rejection Reason
              </label>
              <textarea
                id="gf-reject-reason"
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Duplicate submission or incorrect guardian phone number"
                className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)]"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectingResp(null)}
                className="px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
