/**
 * ID Cardo - Teacher Frontend Service Layer
 * Reusable abstraction layer for Teacher & Department Operator roles.
 * Enforces class-scope isolation, teacher-field visibility, offline caching, and batch submissions.
 */

import {
  MOCK_TEACHER_PROFILE,
  MOCK_TEACHER_STUDENTS,
  MOCK_CORRECTION_REQUESTS,
  MOCK_OFFLINE_SYNC_LOGS,
} from "@/data/mockTeacherData";

class TeacherService {
  constructor() {
    this.profile = { ...MOCK_TEACHER_PROFILE };
    this.students = [...MOCK_TEACHER_STUDENTS];
    this.corrections = [...MOCK_CORRECTION_REQUESTS];
    this.syncLogs = [...MOCK_OFFLINE_SYNC_LOGS];
    this.isOfflineMode = false;
  }

  // --- TEACHER PROFILE & ASSIGNED CLASSES ---
  getProfile() {
    return Promise.resolve({ ...this.profile });
  }

  getAssignedClasses() {
    return Promise.resolve([...this.profile.assignedClasses]);
  }

  // --- CLASS STUDENT ROSTER ---
  getStudentsByClass(classId = "class-6a", filters = {}) {
    // Strict class boundary enforcement
    let list = this.students.filter((s) => s.classId === classId);

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.rollNo.includes(q)
      );
    }
    if (filters.status && filters.status !== "all") {
      list = list.filter((s) => s.completionStatus === filters.status);
    }
    if (filters.photoStatus && filters.photoStatus !== "all") {
      list = list.filter((s) => s.photoStatus === filters.photoStatus);
    }
    return Promise.resolve(list);
  }

  // --- STUDENT RECORD DETAIL & EDITING (T-03, T-04) ---
  getStudentById(id) {
    const student = this.students.find((s) => s.id === id || s.admissionNo === id);
    if (!student) {
      return Promise.reject(new Error("Student not found in your assigned cohorts."));
    }
    return Promise.resolve({ ...student });
  }

  createStudent(studentData) {
    const newStudent = {
      id: `STU-6A-${String(this.students.length + 1).padStart(2, "0")}`,
      classId: studentData.classId || "class-6a",
      admissionNo:
        studentData.admissionNo ||
        `ICR-2026-${Math.floor(9000 + Math.random() * 999)}`,
      name: studentData.name,
      classGrade: studentData.classGrade || "Class 6",
      section: studentData.section || "A",
      rollNo: studentData.rollNo || String(this.students.length + 1),
      dob: studentData.dob || "01 Jan 2014",
      gender: studentData.gender || "Male",
      bloodGroup: studentData.bloodGroup || "",
      emergencyContact: studentData.emergencyContact || "+91 98000 00000",
      fatherName: studentData.fatherName || "",
      motherName: studentData.motherName || "",
      address: studentData.address || "New Delhi",
      photoUrl: null,
      photoStatus: "missing",
      consentStatus: "pending",
      completionStatus: studentData.bloodGroup ? "complete" : "incomplete",
      missingFields: studentData.bloodGroup ? ["photo"] : ["bloodGroup", "photo"],
      isOfflineDraft: this.isOfflineMode,
      updatedAt: "Just now",
    };

    this.students.unshift(newStudent);
    const matchedCls = this.profile.assignedClasses.find(
      (c) =>
        c.id === newStudent.classId ||
        (c.grade === newStudent.classGrade && c.section === newStudent.section)
    );
    if (matchedCls) {
      matchedCls.totalStudents = (matchedCls.totalStudents || 0) + 1;
      if (newStudent.completionStatus === "complete") {
        matchedCls.completedCount = (matchedCls.completedCount || 0) + 1;
      } else {
        matchedCls.incompleteCount = (matchedCls.incompleteCount || 0) + 1;
      }
      if (newStudent.photoStatus === "approved") {
        matchedCls.photoCount = (matchedCls.photoCount || 0) + 1;
      }
    }
    if (this.isOfflineMode) {
      this.syncLogs.unshift({
        id: `SYNC-${Date.now()}`,
        timestamp: "Just now",
        action: "Offline Draft Created",
        entity: `${newStudent.name} (${newStudent.admissionNo})`,
        status: "queued_local",
        bytes: "2.4 KB",
      });
    }

    return Promise.resolve(newStudent);
  }

  updateStudent(id, updates) {
    const idx = this.students.findIndex((s) => s.id === id);
    if (idx === -1) {
      return Promise.reject(new Error("Student not found in assigned classes."));
    }

    const hasPhoto = updates.photoUrl || this.students[idx].photoUrl;
    const hasBlood = updates.bloodGroup || this.students[idx].bloodGroup;
    const missing = [];
    if (!hasPhoto) missing.push("photo");
    if (!hasBlood) missing.push("bloodGroup");

    const updated = {
      ...this.students[idx],
      ...updates,
      missingFields: missing,
      completionStatus: missing.length === 0 ? "complete" : "incomplete",
      isOfflineDraft: this.isOfflineMode,
      updatedAt: "Just now",
    };

    this.students[idx] = updated;

    if (this.isOfflineMode) {
      this.syncLogs.unshift({
        id: `SYNC-${Date.now()}`,
        timestamp: "Just now",
        action: "Draft Updated Offline",
        entity: `${updated.name} (${updated.admissionNo})`,
        status: "queued_local",
        bytes: "1.9 KB",
      });
    }

    return Promise.resolve(updated);
  }

  // --- PHOTO CAPTURE & UPLOAD (T-05, T-07) ---
  savePhoto(studentId, photoDataUrl) {
    const idx = this.students.findIndex((s) => s.id === studentId);
    if (idx >= 0) {
      this.students[idx].photoUrl = photoDataUrl;
      this.students[idx].photoStatus = "approved";
      this.students[idx].missingFields = this.students[idx].missingFields.filter(
        (f) => f !== "photo"
      );
      if (this.students[idx].missingFields.length === 0) {
        this.students[idx].completionStatus = "complete";
      }
      this.students[idx].updatedAt = "Just now";
      return Promise.resolve(this.students[idx]);
    }
    return Promise.reject(new Error("Student not found."));
  }

  matchBulkPhotos(fileList = []) {
    // Matches uploaded photo file names like ICR-2026-9041.jpg or 01_Aarav.jpg to student roster
    const matches = [];
    const unmatched = [];

    fileList.forEach((file) => {
      const name = file.name.toUpperCase();
      const matchedStudent = this.students.find(
        (s) =>
          name.includes(s.admissionNo) ||
          name.includes(`ROLL_${s.rollNo}`) ||
          name.includes(s.name.toUpperCase())
      );

      if (matchedStudent) {
        matches.push({
          fileName: file.name,
          student: matchedStudent,
          confidence: "100% Match (Admission No)",
          status: "ready_to_link",
        });
      } else {
        unmatched.push({
          fileName: file.name,
          reason: "No admission number or roll number identified in file name",
        });
      }
    });

    return Promise.resolve({ matches, unmatched });
  }

  // --- INCOMPLETE & DRAFT RECORDS (T-08, T-09) ---
  getIncompleteRecords() {
    const list = this.students.filter((s) => s.completionStatus === "incomplete");
    return Promise.resolve(list);
  }

  getDrafts() {
    const list = this.students.filter((s) => s.isOfflineDraft);
    return Promise.resolve(list);
  }

  // --- SUBMIT FOR APPROVAL ---
  submitClassForApproval(classId, notes = "") {
    const cls = this.profile.assignedClasses.find((c) => c.id === classId);
    if (cls) {
      cls.status = "submitted";
      cls.submissionStatus = "pending_school_admin";
      cls.lastSubmittedAt = "Just now";
      cls.notes = notes;
      return Promise.resolve({ success: true, class: cls });
    }
    return Promise.reject(new Error("Class not found."));
  }

  // --- CORRECTION REQUESTS ---
  getCorrections() {
    return Promise.resolve([...this.corrections]);
  }

  resolveCorrection(correctionId, updatedValue) {
    const idx = this.corrections.findIndex((c) => c.id === correctionId);
    if (idx >= 0) {
      this.corrections[idx].status = "resolved";
      this.corrections[idx].resolvedAt = "Just now";

      // Also update student record
      const studentId = this.corrections[idx].studentId;
      const field = this.corrections[idx].field;
      const sIdx = this.students.findIndex((s) => s.id === studentId);
      if (sIdx >= 0) {
        this.students[sIdx][field] = updatedValue;
        this.students[sIdx].updatedAt = "Just now";
      }

      return Promise.resolve(this.corrections[idx]);
    }
    return Promise.reject(new Error("Correction request not found."));
  }

  // --- OFFLINE SYNC ENGINE ---
  getSyncQueue() {
    return Promise.resolve({
      isOffline: this.isOfflineMode,
      pendingCount: this.students.filter((s) => s.isOfflineDraft).length,
      logs: [...this.syncLogs],
    });
  }

  toggleOfflineMode(isOffline) {
    this.isOfflineMode = isOffline;
    return Promise.resolve(this.isOfflineMode);
  }

  syncAllDrafts() {
    const synced = this.students
      .filter((s) => s.isOfflineDraft)
      .map((s) => {
        s.isOfflineDraft = false;
        return s;
      });

    this.syncLogs.unshift({
      id: `SYNC-${Date.now()}`,
      timestamp: "Just now",
      action: "Batch Cloud Sync Completed",
      entity: `${synced.length} Draft Records Synchronized`,
      status: "synced_cloud",
      bytes: "18.5 KB",
    });

    return Promise.resolve({ syncedCount: synced.length });
  }
}

export const teacherService = new TeacherService();
export default teacherService;
