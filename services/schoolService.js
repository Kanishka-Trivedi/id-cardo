/**
 * ID Cardo - School Admin Frontend Service Layer
 * Reusable abstraction layer. In development, reads/updates the in-memory mock datasets.
 * In production, easily swapped for REST/GraphQL API fetch calls without altering UI code.
 */

import {
  MOCK_SCHOOL_PROFILE,
  MOCK_ACADEMIC_YEARS,
  MOCK_CLASSES,
  MOCK_STAFF,
  MOCK_STUDENTS,
  MOCK_FORM_FIELDS,
  MOCK_PHOTO_QC_ITEMS,
  MOCK_SHARING_GROUPS,
  MOCK_PROOFS,
  MOCK_SCHOOL_ORDERS,
  MOCK_REPRINT_REQUESTS,
  MOCK_SCHOOL_AUDIT_LOGS,
} from "@/data/mockSchoolData";

class SchoolService {
  constructor() {
    this.profile = { ...MOCK_SCHOOL_PROFILE };
    this.academicYears = [...MOCK_ACADEMIC_YEARS];
    this.classes = [...MOCK_CLASSES];
    this.staff = [...MOCK_STAFF];
    this.students = [...MOCK_STUDENTS];
    this.formFields = [...MOCK_FORM_FIELDS];
    this.photoQC = [...MOCK_PHOTO_QC_ITEMS];
    this.sharingGroups = [...MOCK_SHARING_GROUPS];
    this.proofs = [...MOCK_PROOFS];
    this.orders = [...MOCK_SCHOOL_ORDERS];
    this.reprints = [...MOCK_REPRINT_REQUESTS];
    this.auditLogs = [...MOCK_SCHOOL_AUDIT_LOGS];
  }

  // --- PROFILE & ACADEMIC YEARS ---
  getProfile() {
    return Promise.resolve({ ...this.profile });
  }

  getAcademicYears() {
    return Promise.resolve([...this.academicYears]);
  }

  // --- CLASSES ---
  getClasses() {
    return Promise.resolve([...this.classes]);
  }

  createClass(newClass) {
    const cls = {
      id: `CLS-${String(this.classes.length + 1).padStart(2, "0")}`,
      ...newClass,
      totalStudents: 0,
      idCardStatus: "Data Collection (New)",
    };
    this.classes.push(cls);
    return Promise.resolve(cls);
  }

  // --- STAFF ---
  getStaff() {
    return Promise.resolve([...this.staff]);
  }

  inviteStaff(staffData) {
    const newStaff = {
      id: `STF-${String(this.staff.length + 1).padStart(3, "0")}`,
      ...staffData,
      status: "active",
      mfaStatus: "OTP Enforced",
    };
    this.staff.push(newStaff);
    return Promise.resolve(newStaff);
  }

  // --- STUDENTS ---
  getStudents(filters = {}) {
    let list = [...this.students];
    if (filters.classGrade && filters.classGrade !== "all") {
      list = list.filter((s) => s.classGrade === filters.classGrade);
    }
    if (filters.consent && filters.consent !== "all") {
      list = list.filter((s) => s.consentStatus === filters.consent);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.rollNo.includes(q)
      );
    }
    return Promise.resolve(list);
  }

  createStudent(studentData) {
    const newStu = {
      id: `STU-DPS-${String(this.students.length + 1).padStart(3, "0")}`,
      admissionNo: `ICR-2026-${String(Math.floor(1000 + Math.random() * 9000))}`,
      ...studentData,
      consentStatus: "pending",
      consentType: "SMS Link Sent (Pending Sign)",
      recordStatus: "draft",
      isLockedForPrinting: false,
      version: 1,
      lastUpdated: "Just now",
      isFictionalDemo: true,
    };
    this.students.unshift(newStu);
    const matchedCls = this.classes.find((c) => c.grade === newStu.classGrade);
    if (matchedCls) {
      matchedCls.totalStudents = (matchedCls.totalStudents || 0) + 1;
    }
    return Promise.resolve(newStu);
  }

  importStudents(rows = []) {
    const created = rows.map((r, i) => ({
      id: `STU-DPS-IMP-${Date.now()}-${i}`,
      admissionNo: r.admissionNo || `ICR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: r.name,
      classGrade: r.classGrade || "Class 6",
      section: r.section || "A",
      rollNo: r.rollNo || String(i + 1),
      dob: r.dob || "01 Jan 2014",
      gender: r.gender || "Not Specified",
      bloodGroup: r.bloodGroup || "O+",
      emergencyContact: r.emergencyContact || "+91 98000 00000",
      fatherName: r.fatherName || "Parent Name",
      motherName: r.motherName || "Parent Name",
      address: r.address || "New Delhi",
      photoStatus: "missing",
      photoUrl: null,
      consentStatus: "pending",
      consentType: "Pending Parent Sign",
      recordStatus: "draft",
      isLockedForPrinting: false,
      version: 1,
      lastUpdated: "Just now",
      isFictionalDemo: true,
    }));
    this.students = [...created, ...this.students];
    return Promise.resolve(created);
  }

  // --- FORM BUILDER ---
  getFormFields() {
    return Promise.resolve([...this.formFields]);
  }

  updateFormFields(newFields) {
    this.formFields = [...newFields];
    return Promise.resolve([...this.formFields]);
  }

  // --- PHOTO QC ---
  getPhotoQCItems() {
    return Promise.resolve([...this.photoQC]);
  }

  approvePhoto(qcId) {
    const idx = this.photoQC.findIndex((q) => q.id === qcId);
    if (idx >= 0) {
      this.photoQC[idx].qcStatus = "approved";
      this.photoQC[idx].issue = "Passes 300 DPI pre-press check";
      return Promise.resolve(this.photoQC[idx]);
    }
    return Promise.reject(new Error("QC item not found"));
  }

  // --- DATA SHARING GROUPS ---
  getSharingGroups() {
    return Promise.resolve([...this.sharingGroups]);
  }

  createSharingGroup(groupData) {
    const newGroup = {
      id: `GRP-2026-${String(this.sharingGroups.length + 1).padStart(3, "0")}`,
      ...groupData,
      status: "active",
      createdAt: "Today",
      tokenAccessCount: 0,
      lastAccessedAt: "Not accessed yet",
    };
    this.sharingGroups.unshift(newGroup);
    return Promise.resolve(newGroup);
  }

  revokeSharingGroup(groupId) {
    this.sharingGroups = this.sharingGroups.filter((g) => g.id !== groupId);
    return Promise.resolve(true);
  }

  // --- PROOFS ---
  getProofs() {
    return Promise.resolve([...this.proofs]);
  }

  approveProof(proofId) {
    const idx = this.proofs.findIndex((p) => p.id === proofId);
    if (idx >= 0) {
      this.proofs[idx].status = "approved";
      return Promise.resolve(this.proofs[idx]);
    }
    return Promise.reject(new Error("Proof not found"));
  }

  // --- ORDERS ---
  getOrders() {
    return Promise.resolve([...this.orders]);
  }

  getReprints() {
    return Promise.resolve([...this.reprints]);
  }

  // --- AUDIT LOGS ---
  getAuditLogs() {
    return Promise.resolve([...this.auditLogs]);
  }
}

export const schoolService = new SchoolService();
export default schoolService;
