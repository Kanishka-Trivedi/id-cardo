/**
 * ID Cardo - Manufacturer & Plant Operations Service Layer
 * Reusable frontend service for Central Print Facility operators (Role 5).
 * Governs pre-press validation, clarification threads with resellers,
 * production queue scheduling, print job inspection, quality control (QC),
 * packaging barcode verification, carrier dispatch, and yield telemetry.
 */

import {
  MOCK_PLANT_PROFILE,
  MOCK_PRODUCTION_ORDERS,
  MOCK_APPROVED_PRINT_RECORDS,
  MOCK_CLARIFICATION_THREADS,
  MOCK_PLANT_REPORTS,
} from "@/data/mockPlantData";

class ManufacturerService {
  constructor() {
    this.profile = { ...MOCK_PLANT_PROFILE };
    this.orders = [...MOCK_PRODUCTION_ORDERS];
    this.approvedRecords = [...MOCK_APPROVED_PRINT_RECORDS];
    this.clarifications = { ...MOCK_CLARIFICATION_THREADS };
    this.reports = { ...MOCK_PLANT_REPORTS };
  }

  // --- PLANT PROFILE & TELEMETRY ---
  getProfile() {
    return Promise.resolve({ ...this.profile });
  }

  getProductionStats() {
    const incoming = this.orders.filter((o) => o.stage === "incoming" || o.stage === "prepress_review").length;
    const queued = this.orders.filter((o) => o.stage === "accepted_queued" || o.stage === "printing").length;
    const qcPending = this.orders.filter((o) => o.stage === "qc_pending" || o.stage === "packing_ready").length;
    const dispatched = this.orders.filter((o) => o.stage === "dispatched" || o.stage === "delivered").length;

    return Promise.resolve({
      facilityId: this.profile.facilityId,
      facilityName: this.profile.facilityName,
      incomingCount: incoming,
      queuedCount: queued,
      qcPendingCount: qcPending,
      dispatchedCount: dispatched,
      totalOrders: this.orders.length,
      utilizationPercent: this.profile.currentUtilizationPercent,
      firstPassYield: this.reports.firstPassYieldRate,
      onTimeRate: this.reports.onTimeDispatchRate,
    });
  }

  // --- P-01: INCOMING ORDERS ---
  getOrders(filters = {}) {
    let list = [...this.orders];
    if (filters.stage && filters.stage !== "all") {
      list = list.filter((o) => o.stage === filters.stage);
    }
    if (filters.priority && filters.priority !== "all") {
      list = list.filter((o) => o.priority === filters.priority);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.schoolName.toLowerCase().includes(q) ||
          o.batchName.toLowerCase().includes(q) ||
          o.resellerName.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(list);
  }

  getOrderById(id) {
    const ord = this.orders.find((o) => o.id === id);
    if (!ord) {
      return Promise.reject(new Error("Production order not found in plant manifest."));
    }
    return Promise.resolve({ ...ord });
  }

  // --- P-02: PRE-PRESS VALIDATION ---
  runPrepressCheck(orderId) {
    const ord = this.orders.find((o) => o.id === orderId);
    if (!ord) return Promise.reject(new Error("Order not found."));

    // Simulates pre-press check
    return Promise.resolve({
      orderId,
      checklist: ord.prepressChecklist,
      allPassed: Object.values(ord.prepressChecklist).every(Boolean),
      sha256Hash: ord.sha256Hash,
      timestamp: "Validated just now",
    });
  }

  passPrepress(orderId, assignedLine = "Press Line #1") {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx] = {
        ...this.orders[idx],
        stage: "accepted_queued",
        assignedLine,
        prepressChecklist: {
          dimensionsValid: true,
          bleedMarginValid: true,
          resolution300Dpi: true,
          fontEmbeddingValid: true,
          cmykGamutValid: true,
          fileIntegrityHashValid: true,
        },
      };
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  holdOrder(orderId, reason) {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx] = {
        ...this.orders[idx],
        stage: "clarification",
        clarificationSummary: reason,
      };
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  // --- P-03: CLARIFICATION THREAD ---
  getClarificationThread(orderId) {
    const messages = this.clarifications[orderId] || [];
    return Promise.resolve([...messages]);
  }

  sendClarificationMessage(orderId, text) {
    if (!this.clarifications[orderId]) {
      this.clarifications[orderId] = [];
    }
    const newMsg = {
      id: `MSG-${Date.now().toString().slice(-4)}`,
      sender: "Anil Verma (Plant Operator)",
      senderRole: "plant",
      timestamp: "Just now",
      text,
    };
    this.clarifications[orderId].push(newMsg);
    return Promise.resolve(newMsg);
  }

  // --- P-04: PRODUCTION QUEUE & SCHEDULING ---
  getQueue() {
    const queue = this.orders.filter(
      (o) => o.stage === "accepted_queued" || o.stage === "printing"
    );
    return Promise.resolve(queue);
  }

  startPrinting(orderId) {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx].stage = "printing";
      this.orders[idx].printedCount = Math.floor(this.orders[idx].totalQuantity * 0.4);
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  // --- P-05: PRINT JOB DETAIL & APPROVED DATA VIEWER ---
  getJobDetail(jobId) {
    const order = this.orders.find((o) => o.id === jobId || o.batchId === jobId);
    if (!order) return Promise.reject(new Error("Print job not found."));
    const records = this.approvedRecords.filter((r) => r.orderId === order.id);
    return Promise.resolve({
      ...order,
      approvedRecords: records.length ? records : this.approvedRecords,
    });
  }

  // --- P-06: QUALITY CONTROL ---
  submitQC(orderId, qcData) {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx] = {
        ...this.orders[idx],
        stage: "packing_ready",
        qcResult: {
          goodCount: qcData.goodCount,
          rejectedCount: qcData.rejectedCount || 0,
          defectReason: qcData.defectReason || "None",
          passedAt: "Just now (Inspector: Anil Verma)",
        },
      };
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  // --- P-07: PACKAGING VERIFICATION ---
  submitPacking(orderId, packingData) {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx] = {
        ...this.orders[idx],
        stage: "qc_pending", // ready for final dispatch
        packingResult: {
          boxId: packingData.boxId || `BOX-${orderId}`,
          tamperTapeId: packingData.tamperTapeId || "SEAL-90812",
          sealedAt: "Just now",
        },
      };
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  // --- P-08: DISPATCH & SHIPPING MANIFEST ---
  dispatchOrder(orderId, dispatchData) {
    const idx = this.orders.findIndex((o) => o.id === orderId);
    if (idx >= 0) {
      this.orders[idx] = {
        ...this.orders[idx],
        stage: "dispatched",
        dispatchDetails: {
          carrier: dispatchData.carrier || "BlueDart Express",
          trackingAwb: dispatchData.trackingAwb || `BLD-${Date.now().toString().slice(-8)}`,
          dispatchedAt: "Just now",
          estimatedDelivery: dispatchData.estimatedDelivery || "2 Days from Dispatch",
          shippingAddress: dispatchData.shippingAddress || "School Campus Administration",
        },
      };
      return Promise.resolve(this.orders[idx]);
    }
    return Promise.reject(new Error("Order not found."));
  }

  // --- P-09: ORDER HISTORY ---
  getHistory(filters = {}) {
    let list = this.orders.filter(
      (o) => o.stage === "dispatched" || o.stage === "delivered"
    );
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.schoolName.toLowerCase().includes(q) ||
          o.batchName.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(list);
  }

  // --- P-10: PRODUCTION REPORTS ---
  getReports() {
    return Promise.resolve({ ...this.reports });
  }
}

export const manufacturerService = new ManufacturerService();
export default manufacturerService;
