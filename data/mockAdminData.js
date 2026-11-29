/**
 * ID Cardo - Mock Platform Admin Overview Data
 * Strictly separated from UI components.
 * Contains realistic, fictional Indian institutions, resellers, and audit events.
 */

export const ADMIN_KPIS = [
  {
    id: "cards-produced",
    label: "Cards Manufactured",
    value: "2,418,500",
    change: "+14.2%",
    trend: "up",
    period: "vs last academic session",
    metricMeta: "99.4% on-time fulfillment",
    accent: "text-violet-600 bg-violet-50 border-violet-200",
  },
  {
    id: "active-schools",
    label: "Verified Institutions",
    value: "1,420",
    change: "+28 this week",
    trend: "up",
    period: "across 28 states & UTs",
    metricMeta: "4 pending verification",
    accent: "text-blue-600 bg-blue-50 border-blue-200",
  },
  {
    id: "reseller-partners",
    label: "Authorized Resellers",
    value: "18",
    change: "100% active",
    trend: "neutral",
    period: "exclusive territory model",
    metricMeta: "2 KYC reviews pending",
    accent: "text-amber-600 bg-amber-50 border-amber-200",
  },
  {
    id: "auto-allocation-rate",
    label: "Auto-Allocation Rate",
    value: "97.8%",
    change: "+1.4%",
    trend: "up",
    period: "deterministic PIN engine",
    metricMeta: "2 in manual unassigned queue",
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
  },
];

export const PENDING_SCHOOL_VERIFICATIONS = [
  {
    id: "SCH-VER-001",
    name: "St. Xavier's High School",
    udise: "09530104802",
    city: "Gorakhpur",
    district: "Gorakhpur",
    state: "Uttar Pradesh",
    pincode: "273001",
    studentCount: 1450,
    registeredAt: "Today, 14:15",
    certificateDoc: "UP_Govt_Recognition_Cert_2025.pdf",
    contactPerson: "Fr. Thomas Varghese (Principal)",
    contactEmail: "principal@stxaviersgkp.edu.in",
    contactPhone: "+91 98765 43210",
    autoAssignedReseller: {
      id: "ICR-RS-000002",
      name: "Eastern UP Card Printers",
      matchType: "Exact PIN Match (273001)",
    },
    status: "pending",
  },
  {
    id: "SCH-VER-002",
    name: "Kendriya Vidyalaya No. 2",
    udise: "09030200115",
    city: "Kanpur",
    district: "Kanpur Nagar",
    state: "Uttar Pradesh",
    pincode: "208001",
    studentCount: 2200,
    registeredAt: "Today, 11:30",
    certificateDoc: "KVS_Affiliation_Approval_2026.pdf",
    contactPerson: "Dr. R. K. Srivastava",
    contactEmail: "kv2kanpur@kvsedu.nic.in",
    contactPhone: "+91 94150 11223",
    autoAssignedReseller: {
      id: "ICR-RS-000002",
      name: "Eastern UP Card Printers",
      matchType: "District Fallback (Kanpur)",
    },
    status: "pending",
  },
  {
    id: "SCH-VER-003",
    name: "Don Bosco Senior Secondary School",
    udise: "18210300405",
    city: "Guwahati",
    district: "Kamrup Metropolitan",
    state: "Assam",
    pincode: "781001",
    studentCount: 1850,
    registeredAt: "Yesterday, 16:45",
    certificateDoc: "SEBA_Affiliation_Cert.pdf",
    contactPerson: "Rev. Bro. George Mathew",
    contactEmail: "admin@donboscoghy.ac.in",
    contactPhone: "+91 98640 98765",
    autoAssignedReseller: {
      id: "ICR-RS-000005",
      name: "Northeast Card Works",
      matchType: "District Match (Kamrup Metro)",
    },
    status: "pending",
  },
  {
    id: "SCH-VER-004",
    name: "Pune International Academy",
    udise: "27250501234",
    city: "Pune",
    district: "Pune",
    state: "Maharashtra",
    pincode: "411004",
    studentCount: 980,
    registeredAt: "Yesterday, 09:20",
    certificateDoc: "Maharashtra_State_Board_Reg.pdf",
    contactPerson: "Mrs. Meenakshi Joshi",
    contactEmail: "info@puneacademy.org",
    contactPhone: "+91 98220 54321",
    autoAssignedReseller: {
      id: "ICR-RS-000003",
      name: "Deccan Graphics & Print Works",
      matchType: "Exact PIN Match (411004)",
    },
    status: "pending",
  },
];

export const UNASSIGNED_SCHOOLS_QUEUE = [
  {
    id: "SCH-UNASSIGN-01",
    name: "Modern Valley Academy",
    pincode: "790001",
    district: "West Kameng",
    state: "Arunachal Pradesh",
    reason: "No active reseller mapped to PIN 790001, District, or State level.",
    daysInQueue: 1,
    studentCount: 410,
  },
  {
    id: "SCH-UNASSIGN-02",
    name: "Ladakh Model Residential School",
    pincode: "194101",
    district: "Leh",
    state: "Ladakh",
    reason: "Uncovered territory. Awaiting regional reseller appointment.",
    daysInQueue: 2,
    studentCount: 320,
  },
];

export const RESELLER_NETWORK_SUMMARY = [
  {
    id: "ICR-RS-000001",
    name: "Apex ID Solutions Pvt Ltd",
    owner: "Rajesh Singhania",
    primaryTerritory: "Delhi NCR (PIN 110001 - 110025)",
    assignedSchools: 48,
    activeOrders: 14,
    cardsDelivered: "680,000",
    status: "active",
    capacity: "82%",
  },
  {
    id: "ICR-RS-000002",
    name: "Eastern UP Card Printers",
    owner: "Manoj Tripathi",
    primaryTerritory: "Eastern Uttar Pradesh (Gorakhpur, Varanasi, Kanpur)",
    assignedSchools: 62,
    activeOrders: 19,
    cardsDelivered: "840,000",
    status: "active",
    capacity: "91%",
  },
  {
    id: "ICR-RS-000003",
    name: "Deccan Graphics & Print Works",
    owner: "Suresh Kulkarni",
    primaryTerritory: "Western Maharashtra (Pune, Pimpri)",
    assignedSchools: 35,
    activeOrders: 8,
    cardsDelivered: "420,000",
    status: "active",
    capacity: "64%",
  },
  {
    id: "ICR-RS-000004",
    name: "Karnataka Educational Media",
    owner: "C. R. Venkatesh",
    primaryTerritory: "Bengaluru Urban & Rural (PIN 560001 - 560099)",
    assignedSchools: 51,
    activeOrders: 11,
    cardsDelivered: "590,000",
    status: "active",
    capacity: "78%",
  },
  {
    id: "ICR-RS-000005",
    name: "Northeast Card Works",
    owner: "Deepak Barua",
    primaryTerritory: "Assam & Meghalaya (Kamrup Metro)",
    assignedSchools: 22,
    activeOrders: 4,
    cardsDelivered: "180,000",
    status: "active",
    capacity: "45%",
  },
  {
    id: "ICR-RS-000006",
    name: "Jaipur Heritage Print Hub",
    owner: "Kailash Choudhary",
    primaryTerritory: "Rajasthan Central (Jaipur)",
    assignedSchools: 0,
    activeOrders: 0,
    cardsDelivered: "0",
    status: "pending",
    capacity: "0%",
  },
];

export const TWO_PERSON_APPROVAL_QUEUE = [
  {
    id: "AUTH-2P-001",
    actionType: "Reseller KYC Approval",
    entity: "Jaipur Heritage Print Hub (ICR-RS-000006)",
    initiatedBy: "Priya Sharma (Operations Officer)",
    initiatedAt: "Today, 12:40",
    details: "Commercial agreement, GSTIN 08AABCP1234D1Z2, and bank proof verified. Requires secondary approval to activate territory allocation.",
    status: "pending_secondary",
    severity: "warning",
  },
  {
    id: "AUTH-2P-002",
    actionType: "Bulk School Reassignment",
    entity: "14 Schools in Gorakhpur Rural",
    initiatedBy: "Vikram Malhotra (Operations Lead)",
    initiatedAt: "Yesterday, 18:10",
    details: "Territory boundary realignment between Eastern UP Printers and regional partner. Affects 14 verified institutions. Audit logged.",
    status: "pending_secondary",
    severity: "danger",
  },
  {
    id: "AUTH-2P-003",
    actionType: "Commercial Refund Authorization",
    entity: "Order #ORD-2026-068 · ₹42,500",
    initiatedBy: "Ananya Sen (Finance Desk)",
    initiatedAt: "Yesterday, 15:30",
    details: "Cancellation prior to plate exposure in plant. Refund amount verified against paper and setup deductions policy (§4.11).",
    status: "pending_secondary",
    severity: "warning",
  },
];

export const RECENT_AUDIT_LOGS = [
  {
    id: "AUD-9821",
    actor: "Vikram Malhotra (Admin)",
    event: "school.verified",
    details: "Approved institution verification for Delhi Public School, R.K. Puram (UDISE: 070402001).",
    target: "DPS R.K. Puram",
    time: "18 mins ago",
    type: "governance",
  },
  {
    id: "AUD-9820",
    actor: "Auto Allocation Engine",
    event: "school.assigned",
    details: "Deterministic PIN match 110022 mapped DPS R.K. Puram to Apex ID Solutions (ICR-RS-000001).",
    target: "Rule: PIN-2026-v2",
    time: "18 mins ago",
    type: "network",
  },
  {
    id: "AUD-9819",
    actor: "Dr. Sunita Rao (School Admin)",
    event: "grant.activated",
    details: "Created secure data sharing group 'Class 6A Batch 2026' with 42 verified student profiles.",
    target: "Apex ID Solutions",
    time: "42 mins ago",
    type: "privacy",
  },
  {
    id: "AUD-9818",
    actor: "Rajesh Singhania (Reseller)",
    event: "proof.submitted",
    details: "Generated and watermarked ID proof for Class 6A (DPS RKP). Sent to School Admin for sign-off.",
    target: "Batch #BAT-2026-092",
    time: "1 hour ago",
    type: "production",
  },
  {
    id: "AUD-9817",
    actor: "Anil Verma (Plant Lead)",
    event: "shipment.dispatched",
    details: "Dispatched 520 cards for Springdales School via BlueDart Express (AWB: BLU-90218491).",
    target: "Order #ORD-2026-079",
    time: "2 hours ago",
    type: "fulfilment",
  },
  {
    id: "AUD-9816",
    actor: "System Security Monitor",
    event: "mfa.challenge_passed",
    details: "Platform Admin session authenticated from verified IP 103.21.244.18 with FIDO2 MFA.",
    target: "ADM-HQ-01",
    time: "3 hours ago",
    type: "security",
  },
];

export const PIN_SIMULATOR_PRESETS = [
  { pin: "273001", location: "Gorakhpur, Uttar Pradesh", expectedReseller: "Eastern UP Card Printers (ICR-RS-000002)", matchLevel: "Level 1: Exact PIN Code Match" },
  { pin: "110022", location: "R.K. Puram, New Delhi", expectedReseller: "Apex ID Solutions Pvt Ltd (ICR-RS-000001)", matchLevel: "Level 1: Exact PIN Code Match" },
  { pin: "411004", location: "Deccan Gymkhana, Pune", expectedReseller: "Deccan Graphics & Print Works (ICR-RS-000003)", matchLevel: "Level 1: Exact PIN Code Match" },
  { pin: "560001", location: "Bengaluru Central, Karnataka", expectedReseller: "Karnataka Educational Media (ICR-RS-000004)", matchLevel: "Level 1: Exact PIN Code Match" },
  { pin: "781001", location: "Pan Bazar, Guwahati, Assam", expectedReseller: "Northeast Card Works (ICR-RS-000005)", matchLevel: "Level 2: District Match (Kamrup Metro)" },
  { pin: "790001", location: "Bomdila, Arunachal Pradesh", expectedReseller: "None (Queued for Manual ID Cardo Allocation)", matchLevel: "Level 5: Unassigned Manual Queue" },
];

/**
 * Zone-filtered mock telemetry dataset (§2.3 / §4 Territory Scope Mapping)
 */
export const ZONE_DATA = {
  "All India (National)": {
    kpis: ADMIN_KPIS,
    schools: PENDING_SCHOOL_VERIFICATIONS,
    resellers: RESELLER_NETWORK_SUMMARY,
    auditLogs: RECENT_AUDIT_LOGS,
    unassignedCount: 2,
    defaultPin: "273001",
    totalInstitutions: "1,420",
    totalResellers: "18",
  },
  "North Zone (Delhi, UP, Haryana)": {
    kpis: [
      {
        id: "cards-produced",
        label: "Cards Manufactured",
        value: "924,000",
        change: "+16.1%",
        trend: "up",
        period: "vs last academic session",
        metricMeta: "99.6% on-time fulfillment",
        accent: "text-violet-600 bg-violet-50 border-violet-200",
      },
      {
        id: "active-schools",
        label: "Verified Institutions",
        value: "540",
        change: "+12 this week",
        trend: "up",
        period: "Delhi, UP, Haryana",
        metricMeta: "2 pending verification",
        accent: "text-blue-600 bg-blue-50 border-blue-200",
      },
      {
        id: "reseller-partners",
        label: "Authorized Resellers",
        value: "6",
        change: "100% active",
        trend: "neutral",
        period: "Northern regional territory",
        metricMeta: "1 KYC review pending",
        accent: "text-amber-600 bg-amber-50 border-amber-200",
      },
      {
        id: "auto-allocation-rate",
        label: "Auto-Allocation Rate",
        value: "98.4%",
        change: "+0.8%",
        trend: "up",
        period: "deterministic PIN engine",
        metricMeta: "0 in manual queue",
        accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
      },
    ],
    schools: PENDING_SCHOOL_VERIFICATIONS.filter((s) =>
      ["Uttar Pradesh", "Delhi", "Haryana"].includes(s.state)
    ),
    resellers: RESELLER_NETWORK_SUMMARY.filter((r) =>
      r.primaryTerritory.includes("Delhi") ||
      r.primaryTerritory.includes("Uttar Pradesh") ||
      r.primaryTerritory.includes("Rajasthan")
    ),
    auditLogs: RECENT_AUDIT_LOGS.filter((l) =>
      l.details.includes("Delhi") ||
      l.details.includes("UP") ||
      l.details.includes("DPS") ||
      l.details.includes("Springdales") ||
      l.details.includes("Apex") ||
      l.type === "security"
    ),
    unassignedCount: 0,
    defaultPin: "110022",
    totalInstitutions: "540",
    totalResellers: "6",
  },
  "West Zone (Maharashtra, Gujarat)": {
    kpis: [
      {
        id: "cards-produced",
        label: "Cards Manufactured",
        value: "685,200",
        change: "+12.8%",
        trend: "up",
        period: "vs last academic session",
        metricMeta: "99.1% on-time fulfillment",
        accent: "text-violet-600 bg-violet-50 border-violet-200",
      },
      {
        id: "active-schools",
        label: "Verified Institutions",
        value: "395",
        change: "+8 this week",
        trend: "up",
        period: "Maharashtra, Gujarat, Goa",
        metricMeta: "1 pending verification",
        accent: "text-blue-600 bg-blue-50 border-blue-200",
      },
      {
        id: "reseller-partners",
        label: "Authorized Resellers",
        value: "5",
        change: "100% active",
        trend: "neutral",
        period: "Western regional territory",
        metricMeta: "0 KYC reviews pending",
        accent: "text-amber-600 bg-amber-50 border-amber-200",
      },
      {
        id: "auto-allocation-rate",
        label: "Auto-Allocation Rate",
        value: "97.1%",
        change: "+1.9%",
        trend: "up",
        period: "deterministic PIN engine",
        metricMeta: "0 in manual queue",
        accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
      },
    ],
    schools: PENDING_SCHOOL_VERIFICATIONS.filter((s) =>
      ["Maharashtra", "Gujarat"].includes(s.state)
    ),
    resellers: RESELLER_NETWORK_SUMMARY.filter((r) =>
      r.primaryTerritory.includes("Maharashtra") || r.primaryTerritory.includes("Pune")
    ),
    auditLogs: RECENT_AUDIT_LOGS.filter((l) =>
      l.details.includes("Maharashtra") || l.details.includes("Western") || l.type === "security"
    ),
    unassignedCount: 0,
    defaultPin: "411004",
    totalInstitutions: "395",
    totalResellers: "5",
  },
  "South Zone (Karnataka, Tamil Nadu)": {
    kpis: [
      {
        id: "cards-produced",
        label: "Cards Manufactured",
        value: "512,300",
        change: "+14.5%",
        trend: "up",
        period: "vs last academic session",
        metricMeta: "99.8% on-time fulfillment",
        accent: "text-violet-600 bg-violet-50 border-violet-200",
      },
      {
        id: "active-schools",
        label: "Verified Institutions",
        value: "310",
        change: "+6 this week",
        trend: "up",
        period: "Karnataka, Tamil Nadu, Kerala",
        metricMeta: "0 pending verification",
        accent: "text-blue-600 bg-blue-50 border-blue-200",
      },
      {
        id: "reseller-partners",
        label: "Authorized Resellers",
        value: "4",
        change: "100% active",
        trend: "neutral",
        period: "Southern regional territory",
        metricMeta: "0 KYC reviews pending",
        accent: "text-amber-600 bg-amber-50 border-amber-200",
      },
      {
        id: "auto-allocation-rate",
        label: "Auto-Allocation Rate",
        value: "98.9%",
        change: "+0.5%",
        trend: "up",
        period: "deterministic PIN engine",
        metricMeta: "0 in manual queue",
        accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
      },
    ],
    schools: PENDING_SCHOOL_VERIFICATIONS.filter((s) =>
      ["Karnataka", "Tamil Nadu", "Kerala"].includes(s.state)
    ),
    resellers: RESELLER_NETWORK_SUMMARY.filter((r) =>
      r.primaryTerritory.includes("Karnataka") || r.primaryTerritory.includes("Bengaluru")
    ),
    auditLogs: RECENT_AUDIT_LOGS.filter((l) =>
      l.details.includes("Karnataka") || l.details.includes("Bengaluru") || l.type === "privacy" || l.type === "security"
    ),
    unassignedCount: 0,
    defaultPin: "560001",
    totalInstitutions: "310",
    totalResellers: "4",
  },
  "East Zone (Assam, West Bengal)": {
    kpis: [
      {
        id: "cards-produced",
        label: "Cards Manufactured",
        value: "297,000",
        change: "+11.2%",
        trend: "up",
        period: "vs last academic session",
        metricMeta: "98.7% on-time fulfillment",
        accent: "text-violet-600 bg-violet-50 border-violet-200",
      },
      {
        id: "active-schools",
        label: "Verified Institutions",
        value: "175",
        change: "+2 this week",
        trend: "up",
        period: "Assam, West Bengal, Northeast",
        metricMeta: "1 pending verification",
        accent: "text-blue-600 bg-blue-50 border-blue-200",
      },
      {
        id: "reseller-partners",
        label: "Authorized Resellers",
        value: "3",
        change: "100% active",
        trend: "neutral",
        period: "Eastern & Northeast territory",
        metricMeta: "0 KYC reviews pending",
        accent: "text-amber-600 bg-amber-50 border-amber-200",
      },
      {
        id: "auto-allocation-rate",
        label: "Auto-Allocation Rate",
        value: "95.8%",
        change: "+2.1%",
        trend: "up",
        period: "deterministic PIN engine",
        metricMeta: "2 in manual queue",
        accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
      },
    ],
    schools: PENDING_SCHOOL_VERIFICATIONS.filter((s) =>
      ["Assam", "West Bengal", "Arunachal Pradesh"].includes(s.state)
    ),
    resellers: RESELLER_NETWORK_SUMMARY.filter((r) =>
      r.primaryTerritory.includes("Assam") || r.primaryTerritory.includes("Northeast")
    ),
    auditLogs: RECENT_AUDIT_LOGS.filter((l) =>
      l.details.includes("Assam") || l.details.includes("Northeast") || l.type === "production" || l.type === "security"
    ),
    unassignedCount: 2,
    defaultPin: "781001",
    totalInstitutions: "175",
    totalResellers: "3",
  },
};
