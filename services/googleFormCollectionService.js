/**
 * ID Cardo - Google Form Student Data Collection Service
 *
 * Manages Google Form link configuration, ID Cardo student field mapping,
 * WhatsApp class-share message formatting, CSV response import, duplicate/incomplete
 * validation, teacher verification workflow, and unified student record creation.
 *
 * PRODUCTION / API READINESS NOTE:
 * Direct Google Forms response reading requires a backend OAuth 2.0 integration
 * with Google Forms API (`forms.responses.list`) and Google Drive permissions for
 * optional file uploads. Without those backend credentials configured, this module
 * provides (1) a Google Forms CSV response importer and (2) an explicitly labelled
 * development simulation for testing the review/verification pipeline.
 */

export const GFORM_CONFIGS_KEY = "id_cardo_gform_configs_v1";
export const GFORM_RESPONSES_KEY = "id_cardo_gform_responses_v1";
export const GFORM_CHANGED_EVENT = "idcardo:gforms-changed";

export const VALID_BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/**
 * Maps directly onto ID Cardo's canonical student record schema
 * (see `data/mockTeacherData.js`, `app/teacher/students/new/page.js`, and `services/schoolService.js`).
 */
export const STUDENT_SCHEMA_FIELDS = [
  {
    key: "name",
    label: "Student Full Name",
    googleType: "Short answer",
    defaultRequired: true,
    lockRequired: true,
    aliases: ["student full name", "student name", "full name", "name", "child name"],
  },
  {
    key: "admissionNo",
    label: "Admission Number / Student ID",
    googleType: "Short answer",
    defaultRequired: false,
    lockRequired: false,
    aliases: ["admission number", "admission no", "student id", "admission", "adm no", "enrollment no"],
  },
  {
    key: "rollNo",
    label: "Class Roll Number",
    googleType: "Short answer",
    defaultRequired: true,
    lockRequired: true,
    aliases: ["roll number", "roll no", "class roll number", "roll"],
  },
  {
    key: "dob",
    label: "Date of Birth",
    googleType: "Date",
    defaultRequired: true,
    lockRequired: false,
    aliases: ["date of birth", "dob", "birth date", "birthdate"],
  },
  {
    key: "gender",
    label: "Gender",
    googleType: "Multiple choice (Male / Female / Other)",
    defaultRequired: false,
    lockRequired: false,
    aliases: ["gender", "sex"],
  },
  {
    key: "bloodGroup",
    label: "Blood Group",
    googleType: "Dropdown (A+, A-, B+, B-, AB+, AB-, O+, O-)",
    defaultRequired: true,
    lockRequired: false,
    aliases: ["blood group", "blood_group", "blood"],
  },
  {
    key: "fatherName",
    label: "Parent / Guardian Name",
    googleType: "Short answer",
    defaultRequired: true,
    lockRequired: false,
    aliases: ["parent name", "guardian name", "father name", "father / guardian name", "parent/guardian name"],
  },
  {
    key: "emergencyContact",
    label: "Parent Emergency Phone",
    googleType: "Short answer (Phone)",
    defaultRequired: true,
    lockRequired: true,
    aliases: ["emergency contact", "parent emergency phone", "parent phone", "phone", "mobile", "whatsapp", "contact number"],
  },
  {
    key: "address",
    label: "Residential Address",
    googleType: "Paragraph",
    defaultRequired: false,
    lockRequired: false,
    aliases: ["address", "residential address", "home address"],
  },
];

export const DEFAULT_FIELD_SETTINGS = STUDENT_SCHEMA_FIELDS.reduce((acc, f) => {
  acc[f.key] = { enabled: true, required: f.defaultRequired };
  return acc;
}, {});

let memConfigs = [];
let memResponses = [];

function emitChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GFORM_CHANGED_EVENT));
  }
}

function readJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in mock environment
    }
  }
  emitChanged();
}

export function getAllFormConfigs() {
  const list = readJson(GFORM_CONFIGS_KEY, null);
  return list !== null ? list : memConfigs;
}

export function getAllFormResponses() {
  const list = readJson(GFORM_RESPONSES_KEY, null);
  return list !== null ? list : memResponses;
}

function saveConfigs(list) {
  memConfigs = list;
  writeJson(GFORM_CONFIGS_KEY, list);
}

function saveResponses(list) {
  memResponses = list;
  writeJson(GFORM_RESPONSES_KEY, list);
}

export function getFormConfigsForSchool(schoolId, allowedClassIds = null) {
  return getAllFormConfigs().filter((cfg) => {
    if (schoolId && cfg.schoolId !== schoolId) return false;
    if (Array.isArray(allowedClassIds) && allowedClassIds.length > 0) {
      return allowedClassIds.includes(cfg.classId);
    }
    return true;
  });
}

export function getResponsesForSchool(schoolId, { classId = null, formId = null } = {}) {
  return getAllFormResponses().filter((r) => {
    if (schoolId && r.schoolId !== schoolId) return false;
    if (classId && r.classId !== classId) return false;
    if (formId && r.formId !== formId) return false;
    return true;
  });
}

export function isValidGoogleFormUrl(url) {
  const trimmed = String(url || "").trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    return (
      parsed.hostname.includes("docs.google.com") ||
      parsed.hostname.includes("forms.gle")
    );
  } catch {
    return false;
  }
}

/**
 * Connects or updates a reusable Google Form configuration for a specific school,
 * academic session, class, and section.
 */
export function saveGoogleFormConfig({
  id = null,
  schoolId,
  schoolName,
  academicSession = "2026-27",
  classId,
  classGrade,
  section,
  formTitle,
  googleFormUrl,
  expectedTargetCount = "",
  submissionDeadline = "",
  fieldSettings = DEFAULT_FIELD_SETTINGS,
  supportsGooglePhotoUpload = false,
  googleIntegrationMode = "csv_fallback", // "csv_fallback" | "oauth_unconfigured"
  createdByName = "Class Teacher",
}) {
  const cleanTitle = String(formTitle || "").trim();
  const cleanUrl = String(googleFormUrl || "").trim();

  if (!schoolId || !schoolName) {
    return { ok: false, error: "School context is required." };
  }
  if (!classId || !classGrade) {
    return { ok: false, error: "Select a target class and section." };
  }
  if (!cleanTitle) {
    return { ok: false, error: "Google Form title is required." };
  }
  if (!isValidGoogleFormUrl(cleanUrl)) {
    return {
      ok: false,
      error: "Enter a valid Google Form URL (e.g. https://docs.google.com/forms/... or https://forms.gle/...).",
    };
  }

  const parsedTarget = Number(expectedTargetCount);
  const all = [...getAllFormConfigs()];
  const existingIdx = id
    ? all.findIndex((c) => c.id === id)
    : all.findIndex(
        (c) =>
          c.schoolId === schoolId &&
          c.classId === classId &&
          c.academicSession === academicSession
      );

  const config = {
    id:
      existingIdx >= 0
        ? all[existingIdx].id
        : `GF-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
    schoolId,
    schoolName,
    academicSession: String(academicSession || "2026-27").trim(),
    classId,
    classGrade,
    section: String(section || "A").trim(),
    formTitle: cleanTitle,
    googleFormUrl: cleanUrl,
    expectedTargetCount: Number.isFinite(parsedTarget) && parsedTarget > 0 ? parsedTarget : 0,
    submissionDeadline: String(submissionDeadline || "").trim(),
    fieldSettings: { ...DEFAULT_FIELD_SETTINGS, ...fieldSettings },
    supportsGooglePhotoUpload: Boolean(supportsGooglePhotoUpload),
    googleIntegrationMode,
    createdByName,
    updatedAt: new Date().toISOString(),
    createdAt: existingIdx >= 0 ? all[existingIdx].createdAt : new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    all[existingIdx] = config;
  } else {
    all.unshift(config);
  }
  saveConfigs(all);

  return { ok: true, config };
}

/**
 * Builds the parent WhatsApp share text and composer URL.
 * Explicitly does not claim automatic WhatsApp group sending.
 */
export function buildClassWhatsAppShare(formConfig) {
  if (!formConfig) return null;
  const deadlineLine = formConfig.submissionDeadline
    ? `Submission Deadline: ${formConfig.submissionDeadline}\n`
    : "";

  const message = [
    `Dear Parents,`,
    ``,
    `Please fill out the student information form for your child for the upcoming academic session (${formConfig.academicSession}).`,
    ``,
    `Class: ${formConfig.classGrade}`,
    `Section: ${formConfig.section}`,
    deadlineLine ? deadlineLine.trim() : null,
    ``,
    `Please ensure that all details are correct before submitting.`,
    ``,
    `Form link: ${formConfig.googleFormUrl}`,
    ``,
    `Thank you,`,
    `${formConfig.schoolName}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  return {
    waUrl,
    message,
    disclaimer:
      "Opening WhatsApp opens your share composer with this prefilled message. Please select the class parent group and press Send manually.",
  };
}

/**
 * Generates an RFC-4180 compatible Google Form question spec / downloadable CSV template.
 */
export function generateGoogleFormCsvTemplate(formConfig) {
  const settings = formConfig?.fieldSettings || DEFAULT_FIELD_SETTINGS;
  const headers = [
    "Timestamp",
    ...STUDENT_SCHEMA_FIELDS.filter((f) => settings[f.key]?.enabled !== false).map((f) => f.label),
  ];
  const sampleRow = [
    "2026-12-05 10:15:00",
    "Ananya Gupta",
    "ICR-2026-9120",
    "14",
    "18 Sep 2014",
    "Female",
    "O+",
    "Suresh Gupta",
    "+91 98111 45678",
    "C-14, Malviya Nagar, New Delhi",
  ];
  const rowCells = headers.map((_, idx) => `"${sampleRow[idx] || ""}"`);
  return `${headers.map((h) => `"${h}"`).join(",")}\n${rowCells.join(",")}\n`;
}

/**
 * RFC-4180 CSV line & table parser supporting quoted commas.
 */
export function parseCsvText(csvText) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const clean = String(csvText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== "")) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] || "";
    });
    return obj;
  });
}

function findColumnValue(rawRow, fieldSpec) {
  const entries = Object.entries(rawRow || {});
  // Direct key match first
  if (rawRow[fieldSpec.key] !== undefined) return String(rawRow[fieldSpec.key] || "").trim();
  for (const [col, val] of entries) {
    const norm = col.toLowerCase().trim();
    if (
      norm === fieldSpec.label.toLowerCase() ||
      fieldSpec.aliases.some((alias) => norm.includes(alias))
    ) {
      return String(val || "").trim();
    }
  }
  return "";
}

export function mapRawRowToStudentFields(rawRow, formConfig) {
  const mapped = {
    classId: formConfig.classId,
    classGrade: formConfig.classGrade,
    section: formConfig.section,
  };
  for (const spec of STUDENT_SCHEMA_FIELDS) {
    mapped[spec.key] = findColumnValue(rawRow, spec);
  }
  if (mapped.bloodGroup) {
    mapped.bloodGroup = mapped.bloodGroup.toUpperCase().replace(/\s+/g, "");
  }
  return mapped;
}

function normalizeAdm(val) {
  return String(val || "").trim().toUpperCase();
}

export function validateAndClassifyResponse({
  mapped,
  formConfig,
  existingRoster = [],
  otherResponses = [],
  responseId = null,
}) {
  const settings = formConfig?.fieldSettings || DEFAULT_FIELD_SETTINGS;
  const missingFields = [];
  const validationErrors = [];

  for (const spec of STUDENT_SCHEMA_FIELDS) {
    const cfg = settings[spec.key] || { enabled: true, required: spec.defaultRequired };
    if (cfg.enabled === false) continue;
    const val = String(mapped[spec.key] || "").trim();
    if (cfg.required && !val) {
      missingFields.push(spec.label);
    }
  }

  if (mapped.emergencyContact) {
    const digits = String(mapped.emergencyContact).replace(/\D/g, "");
    if (digits.length < 10) {
      validationErrors.push("Parent phone must include at least 10 digits.");
    }
  }

  if (mapped.bloodGroup && !VALID_BLOOD_GROUPS.includes(mapped.bloodGroup)) {
    validationErrors.push(`Invalid blood group "${mapped.bloodGroup}".`);
  }

  // Duplicate detection against existing official roster AND existing form responses
  let isDuplicate = false;
  let duplicateReason = "";
  const adm = normalizeAdm(mapped.admissionNo);
  const roll = String(mapped.rollNo || "").trim().toLowerCase();
  const cleanName = String(mapped.name || "").trim().toLowerCase();

  const rosterDup = existingRoster.find((stu) => {
    if (adm && normalizeAdm(stu.admissionNo) === adm) return true;
    const sameClass =
      (stu.classId && stu.classId === formConfig.classId) ||
      (stu.classGrade === formConfig.classGrade && stu.section === formConfig.section);
    return (
      sameClass &&
      roll &&
      cleanName &&
      String(stu.rollNo || "").trim().toLowerCase() === roll &&
      String(stu.name || "").trim().toLowerCase() === cleanName
    );
  });

  if (rosterDup) {
    isDuplicate = true;
    duplicateReason = adm && normalizeAdm(rosterDup.admissionNo) === adm
      ? `Admission No ${mapped.admissionNo} already exists in official student records (${rosterDup.name}).`
      : `Roll ${mapped.rollNo} (${rosterDup.name}) already exists in ${formConfig.classGrade}-${formConfig.section}.`;
  } else {
    const siblingDup = otherResponses.find((other) => {
      if (other.id === responseId || other.reviewStatus === "rejected") return false;
      if (other.schoolId !== formConfig.schoolId) return false;
      const oAdm = normalizeAdm(other.mapped?.admissionNo);
      if (adm && oAdm === adm) return true;
      return (
        other.classId === formConfig.classId &&
        roll &&
        cleanName &&
        String(other.mapped?.rollNo || "").trim().toLowerCase() === roll &&
        String(other.mapped?.name || "").trim().toLowerCase() === cleanName
      );
    });
    if (siblingDup) {
      isDuplicate = true;
      duplicateReason = adm && normalizeAdm(siblingDup.mapped?.admissionNo) === adm
        ? `Duplicate Admission No ${mapped.admissionNo} already present in imported responses.`
        : `Duplicate Roll ${mapped.rollNo} (${mapped.name}) in imported form responses.`;
    }
  }

  const isIncomplete = missingFields.length > 0;
  return {
    missingFields,
    validationErrors,
    isIncomplete,
    isDuplicate,
    duplicateReason,
    isValidForImport: !isIncomplete && validationErrors.length === 0 && !isDuplicate,
  };
}

function buildResponseRecord({ rawRow, mapped, formConfig, existingRoster, allOther, source }) {
  const id = `GFR-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
  const check = validateAndClassifyResponse({
    mapped,
    formConfig,
    existingRoster,
    otherResponses: allOther,
    responseId: id,
  });

  let reviewStatus = "pending";
  if (check.isIncomplete || check.validationErrors.length > 0) {
    reviewStatus = "needs_correction";
  }

  return {
    id,
    formId: formConfig.id,
    schoolId: formConfig.schoolId,
    schoolName: formConfig.schoolName,
    academicSession: formConfig.academicSession,
    classId: formConfig.classId,
    classGrade: formConfig.classGrade,
    section: formConfig.section,
    source, // "csv_import" | "dev_mock_sync"
    submittedAt: rawRow?.Timestamp || new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    rawRow,
    mapped,
    ...check,
    reviewStatus, // "pending" | "needs_correction" | "verified" | "rejected" | "imported"
    rejectionReason: "",
    importedStudentId: null,
    // Photos must NEVER be fabricated from Google Form text submissions
    photoNote: "Photo not collected via form — capture or bulk-upload in ID Cardo Photo Studio after import.",
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Imports Google Form responses exported as CSV into the review queue.
 */
export function importGoogleFormCsvResponses({ formConfig, csvText, existingRoster = [] }) {
  const parsedRows = parseCsvText(csvText);
  if (parsedRows.length === 0) {
    return {
      ok: false,
      error: "No data rows found in CSV. Include a header row and at least one student response row.",
    };
  }

  const currentAll = [...getAllFormResponses()];
  const created = [];
  for (const rawRow of parsedRows) {
    const mapped = mapRawRowToStudentFields(rawRow, formConfig);
    const rec = buildResponseRecord({
      rawRow,
      mapped,
      formConfig,
      existingRoster,
      allOther: [...created, ...currentAll],
      source: "csv_import",
    });
    created.push(rec);
  }

  saveResponses([...created, ...currentAll]);
  return {
    ok: true,
    importedCount: created.length,
    responses: created,
  };
}

/**
 * Development simulation ONLY: simulates fetching Google Form responses
 * when Google OAuth / Google Forms API credentials are not configured.
 */
export function simulateMockGoogleFormSync({ formConfig, existingRoster = [] }) {
  const sampleFirstExisting = existingRoster.find(
    (s) => s.admissionNo && (s.classId === formConfig.classId || s.classGrade === formConfig.classGrade)
  );
  const existingAdmForDupTest = sampleFirstExisting?.admissionNo || "ICR-2026-9041";

  const mockRows = [
    {
      Timestamp: "Today, 09:42 AM",
      "Student Full Name": "Kabir Malhotra",
      "Admission Number / Student ID": `ICR-2026-${Math.floor(7000 + Math.random() * 899)}`,
      "Class Roll Number": "21",
      "Date of Birth": "14 Mar 2014",
      Gender: "Male",
      "Blood Group": "B+",
      "Parent / Guardian Name": "Rohan Malhotra",
      "Parent Emergency Phone": "+91 98109 22341",
      "Residential Address": "A-19, Anand Niketan, New Delhi",
    },
    {
      Timestamp: "Today, 09:50 AM",
      "Student Full Name": "Zoya Khan",
      "Admission Number / Student ID": `ICR-2026-${Math.floor(7900 + Math.random() * 899)}`,
      "Class Roll Number": "22",
      "Date of Birth": "29 Nov 2014",
      Gender: "Female",
      "Blood Group": "", // Intentionally incomplete to verify teacher flagging
      "Parent / Guardian Name": "Imran Khan",
      "Parent Emergency Phone": "98109", // Intentionally invalid phone length
      "Residential Address": "D-44, Defence Colony, New Delhi",
    },
    {
      Timestamp: "Today, 10:05 AM",
      "Student Full Name": sampleFirstExisting?.name || "Aarav Sharma",
      "Admission Number / Student ID": existingAdmForDupTest, // Intentionally triggers duplicate detector
      "Class Roll Number": sampleFirstExisting?.rollNo || "01",
      "Date of Birth": "12 May 2014",
      Gender: "Male",
      "Blood Group": "O+",
      "Parent / Guardian Name": "Rajesh Sharma",
      "Parent Emergency Phone": "+91 98110 12345",
      "Residential Address": "Safdarjung Enclave, New Delhi",
    },
  ];

  const currentAll = [...getAllFormResponses()];
  const created = [];
  for (const rawRow of mockRows) {
    const mapped = mapRawRowToStudentFields(rawRow, formConfig);
    const rec = buildResponseRecord({
      rawRow,
      mapped,
      formConfig,
      existingRoster,
      allOther: [...created, ...currentAll],
      source: "dev_mock_sync",
    });
    created.push(rec);
  }

  saveResponses([...created, ...currentAll]);
  return {
    ok: true,
    syncedCount: created.length,
    responses: created,
    isMockSync: true,
  };
}

export function editGoogleFormResponse({ responseId, updates, formConfig, existingRoster = [] }) {
  const all = [...getAllFormResponses()];
  let updatedRec = null;
  const next = all.map((rec) => {
    if (rec.id !== responseId) return rec;
    const nextMapped = { ...rec.mapped, ...updates };
    if (nextMapped.bloodGroup) {
      nextMapped.bloodGroup = String(nextMapped.bloodGroup).toUpperCase().trim();
    }
    const check = validateAndClassifyResponse({
      mapped: nextMapped,
      formConfig,
      existingRoster,
      otherResponses: all,
      responseId,
    });
    updatedRec = {
      ...rec,
      mapped: nextMapped,
      ...check,
      reviewStatus:
        rec.reviewStatus === "imported"
          ? "imported"
          : check.isIncomplete || check.validationErrors.length > 0
          ? "needs_correction"
          : "pending",
      updatedAt: new Date().toISOString(),
    };
    return updatedRec;
  });
  saveResponses(next);
  return updatedRec;
}

export function verifyGoogleFormResponse(responseId) {
  const all = [...getAllFormResponses()];
  const target = all.find((r) => r.id === responseId);
  if (!target) return { ok: false, error: "Response not found." };
  if (target.isIncomplete || (target.validationErrors && target.validationErrors.length > 0)) {
    return {
      ok: false,
      error: "Complete all missing/invalid fields before verifying this submission.",
    };
  }
  if (target.isDuplicate) {
    return {
      ok: false,
      error: "Resolve or reject this duplicate submission before verifying.",
    };
  }

  const next = all.map((r) =>
    r.id === responseId
      ? { ...r, reviewStatus: "verified", rejectionReason: "", updatedAt: new Date().toISOString() }
      : r
  );
  saveResponses(next);
  return { ok: true, response: next.find((r) => r.id === responseId) };
}

export function rejectGoogleFormResponse(responseId, reason = "") {
  const cleanReason = String(reason || "").trim();
  if (!cleanReason) {
    return { ok: false, error: "Please provide a reason for rejecting this submission." };
  }
  const all = [...getAllFormResponses()];
  const next = all.map((r) =>
    r.id === responseId
      ? {
          ...r,
          reviewStatus: "rejected",
          rejectionReason: cleanReason,
          updatedAt: new Date().toISOString(),
        }
      : r
  );
  saveResponses(next);
  return { ok: true, response: next.find((r) => r.id === responseId) };
}

export function markResponseImported(responseId, studentId) {
  const all = [...getAllFormResponses()];
  const next = all.map((r) =>
    r.id === responseId
      ? {
          ...r,
          reviewStatus: "imported",
          importedStudentId: studentId,
          importedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      : r
  );
  saveResponses(next);
  return next.find((r) => r.id === responseId);
}

/**
 * Derives live collection & verification stats per school and per class/section.
 * Never returns fabricated hardcoded numbers.
 */
export function computeCollectionStats({ schoolId, classId = null, configs = null, responses = null }) {
  const cfgList = (configs || getFormConfigsForSchool(schoolId)).filter((c) =>
    classId ? c.classId === classId : true
  );
  const respList = (responses || getResponsesForSchool(schoolId, { classId }));

  const expectedTarget = cfgList.reduce((acc, c) => acc + (Number(c.expectedTargetCount) || 0), 0);
  const totalReceived = respList.length;
  const incomplete = respList.filter((r) => r.isIncomplete || (r.validationErrors || []).length > 0).length;
  const duplicates = respList.filter((r) => r.isDuplicate).length;
  const rejected = respList.filter((r) => r.reviewStatus === "rejected").length;
  const verifiedOnly = respList.filter((r) => r.reviewStatus === "verified").length;
  const imported = respList.filter((r) => r.reviewStatus === "imported").length;
  const validUnimported = respList.filter(
    (r) =>
      r.reviewStatus !== "rejected" &&
      r.reviewStatus !== "imported" &&
      !r.isIncomplete &&
      !(r.validationErrors || []).length &&
      !r.isDuplicate
  ).length;
  const awaitingReview = respList.filter(
    (r) => r.reviewStatus === "pending" || r.reviewStatus === "needs_correction"
  ).length;
  const pendingFromTarget =
    expectedTarget > 0 ? Math.max(0, expectedTarget - totalReceived) : awaitingReview;

  const byClassMap = new Map();
  cfgList.forEach((cfg) => {
    byClassMap.set(cfg.classId, {
      classId: cfg.classId,
      classGrade: cfg.classGrade,
      section: cfg.section,
      formTitle: cfg.formTitle,
      expectedTarget: Number(cfg.expectedTargetCount) || 0,
      received: 0,
      incomplete: 0,
      duplicates: 0,
      verified: 0,
      imported: 0,
      pendingTarget: Number(cfg.expectedTargetCount) || 0,
    });
  });

  respList.forEach((r) => {
    const entry = byClassMap.get(r.classId) || {
      classId: r.classId,
      classGrade: r.classGrade,
      section: r.section,
      formTitle: "Google Form",
      expectedTarget: 0,
      received: 0,
      incomplete: 0,
      duplicates: 0,
      verified: 0,
      imported: 0,
      pendingTarget: 0,
    };
    entry.received += 1;
    if (r.isIncomplete || (r.validationErrors || []).length > 0) entry.incomplete += 1;
    if (r.isDuplicate) entry.duplicates += 1;
    if (r.reviewStatus === "verified") entry.verified += 1;
    if (r.reviewStatus === "imported") entry.imported += 1;
    entry.pendingTarget =
      entry.expectedTarget > 0 ? Math.max(0, entry.expectedTarget - entry.received) : 0;
    byClassMap.set(r.classId, entry);
  });

  return {
    configuredFormsCount: cfgList.length,
    expectedTarget,
    totalReceived,
    pendingSubmissions: pendingFromTarget,
    awaitingReview,
    validResponses: validUnimported + verifiedOnly + imported,
    incompleteResponses: incomplete,
    duplicateResponses: duplicates,
    needsCorrectionResponses: respList.filter((r) => r.reviewStatus === "needs_correction" || r.isIncomplete || (r.validationErrors || []).length > 0).length,
    rejectedResponses: rejected,
    verifiedCount: verifiedOnly + imported,
    readyToImportCount: verifiedOnly,
    importedCount: imported,
    perClassProgress: Array.from(byClassMap.values()),
  };
}
