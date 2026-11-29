/**
 * ID Cardo - Reseller Frontend Service Layer
 * Reusable abstraction layer for Authorized Reseller Partner operations.
 * Enforces assigned-school boundaries, data-sharing scopes, proposed-correction rules,
 * proof watermarking (Decision D2), and direct invoicing policies (Decision D3).
 */

import {
  MOCK_RESELLER_PROFILE,
  MOCK_RESELLER_SCHOOLS,
  MOCK_SHARED_GROUPS,
  MOCK_RESELLER_STUDENTS,
  MOCK_TEMPLATES,
  MOCK_RESELLER_BATCHES,
  MOCK_CORRECTIONS_PROPOSED,
  MOCK_RESELLER_QUOTES,
  MOCK_RESELLER_ORDERS,
  MOCK_RESELLER_DOWNLOADS,
  MOCK_RESELLER_REPORTS,
} from "@/data/mockResellerData";

class ResellerService {
  constructor() {
    this.profile = { ...MOCK_RESELLER_PROFILE };
    this.schools = [...MOCK_RESELLER_SCHOOLS];
    this.groups = [...MOCK_SHARED_GROUPS];
    this.students = [...MOCK_RESELLER_STUDENTS];
    this.templates = [...MOCK_TEMPLATES];
    this.batches = [...MOCK_RESELLER_BATCHES];
    this.corrections = [...MOCK_CORRECTIONS_PROPOSED];
    this.quotes = [...MOCK_RESELLER_QUOTES];
    this.orders = [...MOCK_RESELLER_ORDERS];
    this.downloads = [...MOCK_RESELLER_DOWNLOADS];
    this.reports = { ...MOCK_RESELLER_REPORTS };
  }

  // --- R-01 & R-02 PROFILE & OVERVIEW ---
  getProfile() {
    return Promise.resolve({ ...this.profile });
  }

  updateProfile(updates) {
    this.profile = {
      ...this.profile,
      ...updates,
      // Reseller ID and PAN are permanent and cannot be modified by user
      id: this.profile.id,
      panNumber: this.profile.panNumber,
    };
    return Promise.resolve({ ...this.profile });
  }

  getOverviewStats() {
    return Promise.resolve({
      assignedSchools: this.schools.length,
      activeBatches: this.batches.length,
      liveOrders: this.orders.filter((o) => o.status !== "delivered").length,
      revenueSettled: this.reports.revenueSettledYTD,
      cardsProduced: this.reports.totalCardsProducedYTD,
      territory: this.profile.territoryName,
      capacityUsedPercent: 68,
    });
  }

  // --- R-03 & R-04 ASSIGNED SCHOOLS ---
  getAssignedSchools(filters = {}) {
    let list = [...this.schools];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.udiseNumber.includes(q) ||
          s.principalName.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(list);
  }

  getSchoolById(id) {
    const school = this.schools.find((s) => s.id === id);
    if (!school) {
      return Promise.reject(new Error("School not found or not allocated to your territory."));
    }
    const schoolGroups = this.groups.filter((g) => g.schoolId === id);
    const schoolBatches = this.batches.filter((b) => b.schoolId === id);
    const schoolQuotes = this.quotes.filter((q) => q.schoolId === id);
    return Promise.resolve({
      ...school,
      sharedGroups: schoolGroups,
      batches: schoolBatches,
      quotes: schoolQuotes,
    });
  }

  // --- R-05 & R-06 SHARED GROUPS & PERMITTED STUDENT DATA ---
  getSharedGroups() {
    return Promise.resolve([...this.groups]);
  }

  getGroupById(id) {
    const group = this.groups.find((g) => g.id === id);
    if (!group) {
      return Promise.reject(new Error("Shared data group not found or token expired."));
    }
    return Promise.resolve({ ...group });
  }

  getStudentsByGroup(groupId, filters = {}) {
    // Only returns permitted fields for this group
    let list = this.students.filter((s) => s.groupId === groupId);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.rollNo.includes(q)
      );
    }
    return Promise.resolve(list);
  }

  // --- R-07 CORRECTION REQUESTS (PROPOSE ONLY - NO SILENT OVERWRITE) ---
  getProposedCorrections() {
    return Promise.resolve([...this.corrections]);
  }

  proposeCorrection(correctionData) {
    const newProp = {
      id: `PROP-2026-${String(this.corrections.length + 1).padStart(3, "0")}`,
      ...correctionData,
      status: "pending_school_approval",
      proposedAt: "Just now",
    };
    this.corrections.unshift(newProp);
    return Promise.resolve(newProp);
  }

  // --- R-08, R-09, R-10, R-11 TEMPLATES & STUDIO ---
  getTemplates() {
    return Promise.resolve([...this.templates]);
  }

  getTemplateById(id) {
    const tpl = this.templates.find((t) => t.id === id);
    if (!tpl) {
      return Promise.reject(new Error("Template not found."));
    }
    return Promise.resolve({ ...tpl });
  }

  createTemplate(templateData) {
    const newTpl = {
      id: `TPL-APEX-${String(this.templates.length + 1).padStart(2, "0")}`,
      status: "draft",
      isShared: false,
      elements: [],
      lastUpdated: "Just now",
      usageCount: 0,
      ...templateData,
    };
    this.templates.unshift(newTpl);
    return Promise.resolve(newTpl);
  }

  updateTemplate(id, updates) {
    const idx = this.templates.findIndex((t) => t.id === id);
    if (idx >= 0) {
      this.templates[idx] = {
        ...this.templates[idx],
        ...updates,
        lastUpdated: "Just now",
      };
      return Promise.resolve(this.templates[idx]);
    }
    return Promise.reject(new Error("Template not found."));
  }

  // --- R-13, R-14, R-15, R-16 BATCH GENERATOR, DETAIL & PROOFS ---
  getBatches() {
    return Promise.resolve([...this.batches]);
  }

  getBatchById(id) {
    const batch = this.batches.find((b) => b.id === id);
    if (!batch) {
      return Promise.reject(new Error("Batch not found."));
    }
    return Promise.resolve({ ...batch });
  }

  createBatch(batchData) {
    const newBatch = {
      id: `BAT-2026-${String(90 + this.batches.length + 1).padStart(3, "0")}`,
      status: "proof_generated",
      proofWatermark: "DIGITAL PROOF - NOT FOR ISSUE",
      hashDigest: `sha256-${Date.now()}apexhashsamplee3b0c44298fc1c149afbf4c8996fb924`,
      generatedAt: "Just now",
      schoolApprovedAt: null,
      plantOrderId: null,
      ...batchData,
    };
    this.batches.unshift(newBatch);
    return Promise.resolve(newBatch);
  }

  submitBatchProof(batchId) {
    const idx = this.batches.findIndex((b) => b.id === batchId);
    if (idx >= 0) {
      this.batches[idx].status = "pending_school_approval";
      this.batches[idx].submittedToSchoolAt = "Just now";
      return Promise.resolve(this.batches[idx]);
    }
    return Promise.reject(new Error("Batch not found."));
  }

  // --- R-17 QUOTES & PRICING ---
  getQuotes() {
    return Promise.resolve([...this.quotes]);
  }

  createQuote(quoteData) {
    const newQuote = {
      id: `QUO-2026-${String(440 + this.quotes.length + 1)}`,
      status: "sent_to_school",
      sentAt: "Just now",
      validTill: "15 Days from Issue",
      directInvoicingNotice: "Base card printing (₹45/card) is billed directly by ID Cardo under D3 policy.",
      ...quoteData,
    };
    this.quotes.unshift(newQuote);
    return Promise.resolve(newQuote);
  }

  // --- R-18 & R-19 ORDERS & R-21 TRACKING ---
  getOrders() {
    return Promise.resolve([...this.orders]);
  }

  getOrderById(id) {
    const ord = this.orders.find((o) => o.id === id);
    if (!ord) {
      return Promise.reject(new Error("Manufacturing order not found."));
    }
    return Promise.resolve({ ...ord });
  }

  // --- R-20 DOWNLOADS (WATERMARKED ONLY PER D2) ---
  getDownloads() {
    return Promise.resolve([...this.downloads]);
  }

  // --- R-22 REPORTS & SETTLEMENTS ---
  getReports() {
    return Promise.resolve({ ...this.reports });
  }
}

export const resellerService = new ResellerService();
export default resellerService;
