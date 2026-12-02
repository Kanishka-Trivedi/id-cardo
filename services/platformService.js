/**
 * ID Cardo - Platform Admin Frontend Service Layer
 * Reusable abstraction layer. In development, reads/updates the in-memory mock datasets.
 * In production, easily swapped for REST/GraphQL API fetch calls without altering UI code.
 */

import {
  MOCK_TERRITORIES,
  MOCK_SCHOOLS,
  MOCK_ADMIN_USERS,
  MOCK_ADMIN_ORDERS,
  MOCK_INVOICES,
  MOCK_RESELLER_SETTLEMENTS,
  MOCK_FINANCE_STATS,
  MOCK_SUPPORT_TICKETS,
  MOCK_PLATFORM_SETTINGS,
} from "@/data/mockPlatformData";
import { MOCK_RESELLERS } from "@/data/mockResellersData";
import { RECENT_AUDIT_LOGS } from "@/data/mockAdminData";

class PlatformService {
  constructor() {
    this.territories = [...MOCK_TERRITORIES];
    this.schools = [...MOCK_SCHOOLS];
    this.users = [...MOCK_ADMIN_USERS];
    this.orders = [...MOCK_ADMIN_ORDERS];
    this.invoices = [...MOCK_INVOICES];
    this.settlements = [...MOCK_RESELLER_SETTLEMENTS];
    this.tickets = [...MOCK_SUPPORT_TICKETS];
    this.settings = { ...MOCK_PLATFORM_SETTINGS };
    this.auditLogs = [...RECENT_AUDIT_LOGS];
  }

  // --- TERRITORIES & ALLOCATION SIMULATOR ---
  getTerritories() {
    return Promise.resolve([...this.territories]);
  }

  simulateAllocation(pincode, district = "", state = "") {
    const pin = String(pincode).trim();
    // 1. Exact PIN match
    const exactMatch = this.territories.find((t) => t.pins.includes(pin));
    if (exactMatch) {
      return Promise.resolve({
        matched: true,
        level: "Level 1: Exact Postal PIN Match",
        resellerId: exactMatch.resellerId,
        resellerName: exactMatch.resellerName,
        territoryId: exactMatch.id,
        zone: exactMatch.zone,
        ruleConfidence: "100%",
        explanation: `Postal code ${pin} directly mapped to ${exactMatch.resellerName} (${exactMatch.resellerId}).`,
      });
    }

    // 2. District match
    if (district) {
      const distMatch = this.territories.find((t) =>
        t.districts.some((d) => d.toLowerCase() === district.toLowerCase())
      );
      if (distMatch) {
        return Promise.resolve({
          matched: true,
          level: "Level 2: District / City Fallback",
          resellerId: distMatch.resellerId,
          resellerName: distMatch.resellerName,
          territoryId: distMatch.id,
          zone: distMatch.zone,
          ruleConfidence: "95%",
          explanation: `District "${district}" mapped to primary regional partner ${distMatch.resellerName}.`,
        });
      }
    }

    // 3. Unassigned fallback
    return Promise.resolve({
      matched: false,
      level: "Level 4: Central Fallback Queue",
      resellerId: null,
      resellerName: "Central Unassigned Fallback Queue",
      territoryId: null,
      zone: "Unmapped Area",
      ruleConfidence: "0%",
      explanation: `Zero matching PIN or district rules found for ${pin}. School will be safely queued for manual administrative allocation. Never randomly assigned.`,
    });
  }

  // --- SCHOOLS & VERIFICATION ---
  getSchools(filters = {}) {
    let list = [...this.schools];
    if (filters.status && filters.status !== "all") {
      list = list.filter((s) => s.verificationStatus === filters.status);
    }
    if (filters.zone && filters.zone !== "all") {
      list = list.filter((s) => s.zone === filters.zone);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.udise.includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.pincode.includes(q)
      );
    }
    return Promise.resolve(list);
  }

  verifySchool(schoolId, approved = true, notes = "") {
    const idx = this.schools.findIndex((s) => s.id === schoolId);
    if (idx >= 0) {
      this.schools[idx] = {
        ...this.schools[idx],
        verificationStatus: approved ? "verified" : "rejected",
        verifiedAt: new Date().toISOString(),
        verificationNotes: notes,
      };
      return Promise.resolve(this.schools[idx]);
    }
    return Promise.reject(new Error("School not found"));
  }

  reassignSchool(schoolId, newResellerId, reason, actor = "Platform Admin") {
    const school = this.schools.find((s) => s.id === schoolId);
    const reseller = MOCK_RESELLERS.find((r) => r.id === newResellerId);

    if (school && reseller) {
      school.assignedResellerId = reseller.id;
      school.assignedResellerName = reseller.name;
      school.verificationStatus = "verified"; // Moves out of unassigned queue if in it
      school.allocationType = `Administrative Reassignment (Reason: ${reason})`;
      school.reassignedAt = new Date().toISOString();
      school.reassignedBy = actor;

      // Log in audit trail
      this.auditLogs.unshift({
        id: `AUD-${Date.now().toString().slice(-4)}`,
        actor,
        event: "school.reassigned",
        details: `Reassigned ${school.name} to ${reseller.name} (${reseller.id}). Reason: ${reason}`,
        target: school.name,
        time: "Just now",
        type: "governance",
      });

      return Promise.resolve(school);
    }
    return Promise.reject(new Error("School or Reseller not found"));
  }

  // --- PLATFORM USERS ---
  getUsers() {
    return Promise.resolve([...this.users]);
  }

  createUser(userData) {
    const newUser = {
      id: `USR-ADM-${String(this.users.length + 1).padStart(2, "0")}`,
      ...userData,
      status: "active",
      lastLogin: "Never (Pending first MFA enrollment)",
    };
    this.users.unshift(newUser);
    return Promise.resolve(newUser);
  }

  // --- ORDERS (ADMIN VIEW) ---
  getOrders(filters = {}) {
    let list = [...this.orders];
    if (filters.status && filters.status !== "all") {
      list = list.filter((o) => o.status === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.schoolName.toLowerCase().includes(q) ||
          o.resellerName.toLowerCase().includes(q)
      );
    }
    return Promise.resolve(list);
  }

  // --- FINANCE, INVOICES & SETTLEMENTS ---
  getFinanceData() {
    return Promise.resolve({
      stats: { ...MOCK_FINANCE_STATS },
      invoices: [...this.invoices],
      settlements: [...this.settlements],
    });
  }

  // --- SUPPORT TICKETS ---
  getSupportTickets() {
    return Promise.resolve([...this.tickets]);
  }

  // --- SETTINGS ---
  getSettings() {
    return Promise.resolve({ ...this.settings });
  }

  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    return Promise.resolve({ ...this.settings });
  }

  // --- AUDIT LOGS ---
  getAuditLogs(category = "all") {
    let logs = [...this.auditLogs];
    if (category !== "all") {
      logs = logs.filter((l) => l.type === category);
    }
    return Promise.resolve(logs);
  }
}

export const platformService = new PlatformService();
export default platformService;
