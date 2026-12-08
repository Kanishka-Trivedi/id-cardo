/**
 * ID Cardo — Central Guided Workflow Engine
 *
 * Manages five separate operational layers on top of the existing mock services:
 * 1. Global account onboarding (role verification / MFA / OTP readiness)
 * 2. School-level configuration & onboarding recognition (profile, verification, reseller, form, classes, staff, consent, sharing)
 * 3. Independent ID card order lifecycles (15-step cross-role progression with frozen snapshots)
 * 4. Exception & rejection states with responsible-role routing
 * 5. Cross-role "Next Action" recommendations + immutable local workflow history
 *
 * NOTE: Frontend demonstration engine backed by in-memory state + localStorage.
 * In production, all transitions, RBAC checks, and approvals execute server-side.
 */

import schoolService from "@/services/schoolService";
import teacherService from "@/services/teacherService";
import resellerService from "@/services/resellerService";
import manufacturerService from "@/services/manufacturerService";
import { platformService } from "@/services/platformService";

export const WORKFLOW_STORAGE_KEY = "id_cardo_guided_workflow_v1";

export const STEP_STATES = {
  NOT_STARTED: "not_started",
  VIEWED: "viewed",
  IN_PROGRESS: "in_progress",
  SAVED: "saved",
  SUBMITTED: "submitted",
  APPROVED: "approved",
  COMPLETED: "completed",
  WAITING: "waiting",
  BLOCKED: "blocked",
  REJECTED: "rejected",
};

export const ROLE_LABELS = {
  admin: "Platform Admin",
  school: "School Admin",
  teacher: "Teacher",
  reseller: "Authorized Reseller",
  plant: "Manufacturing Plant",
};

export const TEMPLATE_PRICING_CATALOG = [
  {
    id: "TPL-APEX-02",
    name: "DPS Modern Premium Vertical (30mil PVC)",
    material: "30 mil Composite PVC (CR80)",
    finish: "Matte Anti-Scratch Lamination + QR Token",
    unitPrice: 45,
  },
  {
    id: "TPL-APEX-01",
    name: "Elite CR80 Standard Horizontal",
    material: "Solid Core CR80 PVC",
    finish: "Gloss Lamination + Micro-Text Security Border",
    unitPrice: 35,
  },
  {
    id: "TPL-APEX-RFID",
    name: "Campus Smart RFID Dual-Interface",
    material: "Contactless RFID Smart Card (MIFARE 1K)",
    finish: "RFID Encoded + Holographic Security Film",
    unitPrice: 95,
  },
];

export function calculateOrderCost(templateId, quantity = 0) {
  const tpl =
    TEMPLATE_PRICING_CATALOG.find((t) => t.id === templateId) ||
    TEMPLATE_PRICING_CATALOG[0];
  const qty = Math.max(0, Math.round(Number(quantity) || 0));
  const unitPrice = tpl.unitPrice;
  const subtotal = unitPrice * qty;
  const gstAmount = Math.round(subtotal * 0.18);
  const totalCost = subtotal + gstAmount;
  return {
    unitPrice,
    quantity: qty,
    subtotal,
    gstAmount,
    totalCost,
    formattedUnit: `₹${unitPrice}`,
    formattedSubtotal: `₹${subtotal.toLocaleString("en-IN")}`,
    formattedGst: `₹${gstAmount.toLocaleString("en-IN")}`,
    formattedTotal: `₹${totalCost.toLocaleString("en-IN")}`,
  };
}

export const SCHOOL_ONBOARDING_STEPS = [
  { id: "welcome", title: "Account Overview", owner: "school", route: "/school/onboarding", required: true, category: "Overview" },
  { id: "profile", title: "School Profile & Institutional Details", owner: "school", route: "/school/profile", required: true, category: "Profile" },
  { id: "verification", title: "Institutional Identity & Verification", owner: "admin", route: "/admin/schools", required: true, category: "Governance" },
  { id: "reseller", title: "Authorized Reseller Assignment", owner: "admin", route: "/admin/territories/simulate", required: true, category: "Partner" },
  { id: "form", title: "Student Form & Data Template", owner: "school", route: "/school/form-builder", required: true, category: "Configuration" },
  { id: "classes", title: "Classes & Sections Setup", owner: "school", route: "/school/classes", required: true, category: "Configuration" },
  { id: "staff", title: "Staff & Teacher Invitations", owner: "school", route: "/school/staff", required: true, category: "Configuration" },
  { id: "collection", title: "Student Data Collection", owner: "teacher", route: "/teacher", required: true, category: "Data" },
  { id: "consent", title: "Permissions & Parent Consent", owner: "school", route: "/school/students", required: true, category: "Compliance" },
  { id: "sharing", title: "Data-Sharing Authorization", owner: "school", route: "/school/sharing", required: true, category: "Compliance" },
  { id: "review", title: "Complete Setup Review", owner: "school", route: "/school/onboarding", required: true, category: "Confirmation" },
  { id: "complete", title: "Confirmation & First Order Ready", owner: "school", route: "/school", required: true, category: "Confirmation" },
];

export const ORDER_LIFECYCLE_STAGES = [
  { key: "order_created", label: "Order Created", owner: "school", actionRoute: "/school/orders" },
  { key: "teacher_data_entry", label: "Student Data Collection", owner: "teacher", actionRoute: "/teacher" },
  { key: "teacher_submitted", label: "Teacher Submission", owner: "teacher", actionRoute: "/teacher/submit/class-6a" },
  { key: "school_data_approved", label: "School Data Approval", owner: "school", actionRoute: "/school/approvals" },
  { key: "data_sharing_authorized", label: "Data-Sharing Grant", owner: "school", actionRoute: "/school/sharing" },
  { key: "reseller_data_received", label: "Reseller Data Access", owner: "reseller", actionRoute: "/reseller/groups" },
  { key: "proof_generated", label: "Card Proof Generated", owner: "reseller", actionRoute: "/reseller/batches/new" },
  { key: "proof_submitted", label: "Proof Submitted for Sign-Off", owner: "reseller", actionRoute: "/reseller/batches" },
  { key: "proof_approved", label: "School Proof Approval & Freeze", owner: "school", actionRoute: "/school/proofs" },
  { key: "released_to_plant", label: "Released to Manufacturing", owner: "reseller", actionRoute: "/reseller/orders" },
  { key: "prepress_validated", label: "Pre-Press Validation", owner: "plant", actionRoute: "/plant/prepress" },
  { key: "printing_in_progress", label: "Card Printing", owner: "plant", actionRoute: "/plant/queue" },
  { key: "qc_passed", label: "Quality Control & Yield Check", owner: "plant", actionRoute: "/plant/qc" },
  { key: "packaged_dispatched", label: "Class-Wise Packing & Dispatch", owner: "plant", actionRoute: "/plant/dispatch" },
  { key: "delivered", label: "Delivered to Campus", owner: "school", actionRoute: "/school/orders" },
];

/**
 * Inspect existing school records and services to initialize realistic workflow state
 * without discarding completed configuration or historical orders.
 */
export function recognizeExistingSchoolState() {
  const profile = schoolService.profile || {};
  const classes = schoolService.classes || [];
  const staff = schoolService.staff || [];
  const students = schoolService.students || [];
  const formFields = schoolService.formFields || [];
  const sharingGroups = schoolService.sharingGroups || [];
  const proofs = schoolService.proofs || [];
  const schoolOrders = schoolService.orders || [];
  const plantOrders = manufacturerService.orders || [];
  const resellerSchools = resellerService.schools || [];
  const adminSchools = platformService.schools || [];
  const adminResellers = platformService.resellers || [];

  const hasProfile = Boolean(profile.name && profile.udise && profile.pincode);
  const isVerified = profile.verificationStatus === "verified";
  const hasReseller = Boolean(profile.assignedReseller?.id);
  const hasValidForm = formFields.length > 0 && !formFields.some((f) => /aadhaar/i.test(f.key || f.label));
  const hasClasses = classes.length > 0;
  const hasTeachers = staff.some((s) => s.role !== "School Admin");
  const hasStudents = students.length > 0;
  const hasConsent = students.some((s) => s.consentStatus === "verified" || s.consentStatus === "paper_signed");
  const hasActiveSharing = sharingGroups.some((g) => g.status === "active");

  const setupComplete =
    hasProfile &&
    isVerified &&
    hasReseller &&
    hasValidForm &&
    hasClasses &&
    hasTeachers &&
    hasStudents &&
    hasConsent &&
    hasActiveSharing;

  const onboardingSteps = {
    welcome: { status: setupComplete ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: setupComplete ? "Initialized from existing school" : null },
    profile: { status: hasProfile ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: hasProfile ? "UDISE verified record" : null },
    verification: {
      status: isVerified
        ? STEP_STATES.COMPLETED
        : profile.verificationStatus === "rejected"
        ? STEP_STATES.REJECTED
        : hasProfile
        ? STEP_STATES.WAITING
        : STEP_STATES.NOT_STARTED,
      owner: "admin",
      updatedAt: isVerified ? "Platform Admin Verified" : null,
    },
    reseller: {
      status: hasReseller ? STEP_STATES.COMPLETED : isVerified ? STEP_STATES.WAITING : STEP_STATES.BLOCKED,
      owner: "admin",
      updatedAt: hasReseller ? profile.assignedReseller.id : null,
    },
    form: { status: hasValidForm ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: hasValidForm ? `${formFields.length} fields active` : null },
    classes: { status: hasClasses ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: hasClasses ? `${classes.length} grades configured` : null },
    staff: { status: hasTeachers ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: hasTeachers ? `${staff.length} staff members` : null },
    collection: { status: hasStudents ? STEP_STATES.COMPLETED : hasClasses && hasTeachers ? STEP_STATES.IN_PROGRESS : STEP_STATES.BLOCKED, owner: "teacher", updatedAt: hasStudents ? `${students.length} student records` : null },
    consent: { status: hasConsent ? STEP_STATES.COMPLETED : hasStudents ? STEP_STATES.IN_PROGRESS : STEP_STATES.BLOCKED, updatedAt: hasConsent ? "Parent consents active" : null },
    sharing: { status: hasActiveSharing ? STEP_STATES.COMPLETED : hasReseller && hasConsent ? STEP_STATES.NOT_STARTED : STEP_STATES.BLOCKED, updatedAt: hasActiveSharing ? `${sharingGroups.length} grants active` : null },
    review: { status: setupComplete ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: setupComplete ? "Verified existing workspace" : null },
    complete: { status: setupComplete ? STEP_STATES.COMPLETED : STEP_STATES.NOT_STARTED, updatedAt: setupComplete ? "Setup Complete" : null },
  };

  // Preserve all existing orders across school & plant records with exact IDs & lifecycles
  const pendingProof = proofs.find((p) => p.status === "pending_approval");
  const prodOrd = schoolOrders.find((o) => o.id === "ORD-2026-0089");
  const histOrd = schoolOrders.find((o) => o.id === "ORD-2026-0045");
  const plantClarifyOrd = plantOrders.find((o) => o.stage === "clarification");
  const plantIncomingOrd = plantOrders.find((o) => o.stage === "incoming");

  const orders = [];

  if (pendingProof) {
    orders.push({
      id: "ORD-2026-0092",
      batchId: "BAT-2026-092",
      proofId: pendingProof.id,
      orderName: pendingProof.batchName || "Class 6 Annual ID Card Batch",
      academicSession: "2026-27",
      schoolId: profile.id || "SCH-000101",
      schoolName: profile.name || "Delhi Public School, R.K. Puram",
      resellerId: profile.assignedReseller?.id || "ICR-RS-000001",
      resellerName: pendingProof.resellerName || "Apex ID Solutions Pvt Ltd",
      classes: ["Class 6A", "Class 6B", "Class 6C", "Class 6D"],
      studentCount: pendingProof.totalCards || 168,
      templateId: "TPL-APEX-02",
      templateName: pendingProof.templateName || "DPS Modern Premium Vertical (30mil PVC)",
      templateVersion: "v2.4 (Frozen Proof Snapshot)",
      datasetVersion: "v3 (School Verified)",
      sharingGrantId: "GRP-2026-001",
      cardMaterial: "30 mil Composite PVC (CR80)",
      finish: "Matte Anti-Scratch Lamination + QR",
      deliveryMode: "Campus Delivery",
      createdAt: "25 Nov 2026",
      lastActivity: "Reseller submitted watermarked proof PRF-2026-092 for Principal review",
      currentStageKey: "proof_approved",
      nextRole: "school",
      statusCategory: "awaiting_approval",
      blocker: null,
      frozen: false,
      history: [
        { stage: "order_created", actor: "Dr. Sunita Rao (School Admin)", timestamp: "25 Nov 2026, 09:30 AM", note: "Order created from existing Class 6 setup" },
        { stage: "school_data_approved", actor: "Dr. Sunita Rao (School Admin)", timestamp: "26 Nov 2026, 11:00 AM", note: "Locked Class 6 roster snapshot v3" },
        { stage: "data_sharing_authorized", actor: "Dr. Sunita Rao (School Admin)", timestamp: "26 Nov 2026, 11:15 AM", note: "Grant GRP-2026-001 authorized" },
        { stage: "proof_submitted", actor: "Rajesh Singhania (Reseller)", timestamp: "28 Nov 2026, 12:40 PM", note: "Submitted watermarked proof PRF-2026-092" },
      ],
    });
  }

  if (prodOrd) {
    orders.push({
      id: prodOrd.id,
      batchId: "BAT-2026-089",
      orderName: prodOrd.batchName,
      academicSession: "2026-27",
      schoolId: profile.id || "SCH-000101",
      schoolName: profile.name || "Delhi Public School, R.K. Puram",
      resellerId: profile.assignedReseller?.id || "ICR-RS-000001",
      resellerName: prodOrd.resellerName || "Apex ID Solutions Pvt Ltd",
      classes: ["Class 6", "Class 7"],
      studentCount: prodOrd.totalCards || 520,
      templateId: "TPL-APEX-01",
      templateName: "Elite CR80 Standard Horizontal",
      templateVersion: "v1.2 (Locked)",
      datasetVersion: "v2 (Frozen)",
      sharingGrantId: "GRP-2026-002",
      cardMaterial: "Solid Core CR80 PVC",
      finish: "Gloss Lamination + Anti-Counterfeit QR",
      deliveryMode: "Campus Delivery",
      createdAt: prodOrd.submittedAt || "26 Nov 2026",
      lastActivity: "Press Line #1 actively printing batch at NCR-NOIDA-01",
      currentStageKey: "qc_passed",
      nextRole: "plant",
      statusCategory: "manufacturing",
      blocker: null,
      frozen: true,
      history: [
        { stage: "order_created", actor: "Dr. Sunita Rao (School Admin)", timestamp: "22 Nov 2026", note: "Existing order recognized" },
        { stage: "proof_approved", actor: "Dr. Sunita Rao (School Admin)", timestamp: "25 Nov 2026", note: "Proof signed off & frozen for print" },
        { stage: "prepress_validated", actor: "Anil Verma (Plant Operator)", timestamp: "26 Nov 2026", note: "300 DPI & bleed check passed" },
      ],
    });
  }

  if (histOrd) {
    orders.push({
      id: histOrd.id,
      batchId: "BAT-2026-045",
      orderName: histOrd.batchName,
      academicSession: "2026-27",
      schoolId: profile.id || "SCH-000101",
      schoolName: profile.name || "Delhi Public School, R.K. Puram",
      resellerId: profile.assignedReseller?.id || "ICR-RS-000001",
      resellerName: histOrd.resellerName || "Apex ID Solutions Pvt Ltd",
      classes: ["Class 10", "Class 12"],
      studentCount: histOrd.totalCards || 317,
      templateId: "TPL-APEX-01",
      templateName: "Senior Wing RFID Smart CR80",
      templateVersion: "v1.0 (Archived)",
      datasetVersion: "v1 (Archived)",
      sharingGrantId: "GRP-2026-045",
      cardMaterial: "Contactless RFID Smart Card",
      finish: "Matte Security Finish",
      deliveryMode: "Campus Delivery",
      trackingNumber: histOrd.trackingNumber || "BLU-90218491",
      createdAt: histOrd.submittedAt || "10 Oct 2026",
      lastActivity: `Delivered to campus (AWB: ${histOrd.trackingNumber || "BLU-90218491"})`,
      currentStageKey: "delivered",
      nextRole: null,
      statusCategory: "delivered",
      blocker: null,
      frozen: true,
      history: [
        { stage: "order_created", actor: "Dr. Sunita Rao", timestamp: "10 Oct 2026", note: "Senior wing annual order" },
        { stage: "packaged_dispatched", actor: "Anil Verma (Plant Operator)", timestamp: "16 Oct 2026", note: "Dispatched via BlueDart Express" },
        { stage: "delivered", actor: "Dr. Sunita Rao (School Admin)", timestamp: "18 Oct 2026", note: "Signed delivery confirmed" },
      ],
    });
  }

  if (plantIncomingOrd) {
    orders.push({
      id: plantIncomingOrd.id,
      batchId: plantIncomingOrd.batchId,
      orderName: plantIncomingOrd.batchName,
      academicSession: "2026-27",
      schoolId: plantIncomingOrd.schoolId,
      schoolName: plantIncomingOrd.schoolName,
      resellerId: plantIncomingOrd.resellerId,
      resellerName: plantIncomingOrd.resellerName,
      classes: (plantIncomingOrd.classesBreakdown || []).map((c) => c.classGrade),
      studentCount: plantIncomingOrd.totalQuantity,
      templateId: plantIncomingOrd.templateId,
      templateName: plantIncomingOrd.templateName,
      templateVersion: "v1.0 (Locked)",
      datasetVersion: "v1 (Frozen)",
      sharingGrantId: "GRP-2026-083",
      cardMaterial: plantIncomingOrd.cardType,
      finish: "Standard 30mil PVC",
      deliveryMode: "Campus Delivery",
      createdAt: plantIncomingOrd.receivedAt,
      lastActivity: "School proof signed off; awaiting pre-press validation at plant",
      currentStageKey: "prepress_validated",
      nextRole: "plant",
      statusCategory: "manufacturing",
      blocker: null,
      frozen: true,
      history: [
        { stage: "proof_approved", actor: plantIncomingOrd.schoolApprovalSignOff || "School Principal", timestamp: plantIncomingOrd.receivedAt, note: "Principal proof sign-off verified" },
      ],
    });
  }

  if (plantClarifyOrd) {
    orders.push({
      id: plantClarifyOrd.id,
      batchId: plantClarifyOrd.batchId,
      orderName: plantClarifyOrd.batchName,
      academicSession: "2026-27",
      schoolId: plantClarifyOrd.schoolId,
      schoolName: plantClarifyOrd.schoolName,
      resellerId: plantClarifyOrd.resellerId,
      resellerName: plantClarifyOrd.resellerName,
      classes: (plantClarifyOrd.classesBreakdown || []).map((c) => c.classGrade),
      studentCount: plantClarifyOrd.totalQuantity,
      templateId: plantClarifyOrd.templateId,
      templateName: plantClarifyOrd.templateName,
      templateVersion: "v1.1 (Pre-press Hold)",
      datasetVersion: "v1 (Frozen)",
      sharingGrantId: "GRP-2026-084",
      cardMaterial: plantClarifyOrd.cardType,
      finish: "Standard 30mil PVC",
      deliveryMode: "Campus Delivery",
      createdAt: plantClarifyOrd.receivedAt,
      lastActivity: plantClarifyOrd.clarificationSummary || "Pre-press bleed validation failed",
      currentStageKey: "prepress_validated",
      nextRole: "reseller",
      statusCategory: "blocked",
      blocker: {
        type: "prepress_clarification",
        title: "Pre-Press Bleed Margin Exception",
        reason: plantClarifyOrd.clarificationSummary || "Outer 3mm bleed margin clips into school crest banner.",
        responsibleRole: "reseller",
        actionLabel: "Resolve Clarification & Re-upload",
        actionRoute: `/plant/orders/${plantClarifyOrd.id}/clarification`,
      },
      frozen: true,
      history: [
        { stage: "prepress_validated", actor: "Anil Verma (Plant Operator)", timestamp: plantClarifyOrd.receivedAt, note: "Held at Pre-Press: 3mm bleed clipping" },
      ],
    });
  }

  // Track teacher cohort readiness from live teacherService students
  const teacherStudents = teacherService.students || [];
  const incompleteTeacherStudents = teacherStudents.filter((s) => s.completionStatus === "incomplete").length;

  return {
    scenario: "existing_school",
    accountOnboarding: {
      admin: { verified: true, mfaEnabled: true, label: "Platform Governance Active" },
      school: { verified: isVerified, mfaEnabled: true, termsAccepted: true, label: isVerified ? "Verified School Account" : "Pending Verification" },
      teacher: { verified: true, invitationAccepted: true, classScope: "Class 6A & 6B", label: "Classroom Operator Active" },
      reseller: { verified: true, kycApproved: true, permanentId: "ICR-RS-000001", label: "Authorized Territory Partner" },
      plant: { verified: true, facilityId: "NCR-NOIDA-01", label: "Central Manufacturing Facility" },
    },
    schoolSetupComplete: setupComplete,
    schoolOnboardingSteps: onboardingSteps,
    schoolOnboardingDraft: {
      schoolName: profile.name || "",
      udise: profile.udise || "",
      board: profile.board || "CBSE (Central Board of Secondary Education)",
      affiliationNo: profile.affiliationNo || "",
      address: profile.address || "",
      city: profile.city || "",
      district: profile.district || "",
      state: profile.state || "",
      pincode: profile.pincode || "",
      principalName: profile.principal?.name || "",
      principalEmail: profile.principal?.email || "",
      principalPhone: profile.principal?.phone || "",
      termsAccepted: isVerified,
      verificationDocName: isVerified ? "CBSE_Affiliation_Approval_2026.pdf" : "",
      consentMode: "digital_and_paper",
      consentDefaultExpiryDays: 30,
      blockAadhaar: true,
      sharingDefaultDays: 21,
      selectedSharingFields: ["admissionNo", "name", "classGrade", "section", "rollNo", "bloodGroup", "emergencyContact", "photo"],
    },
    orderDraft: null,
    customClasses: classes,
    customStaff: staff,
    customStudents: students,
    orders: orders.map((ord) => {
      const cost = calculateOrderCost(ord.templateId, ord.studentCount);
      return {
        ...ord,
        unitPrice: cost.unitPrice,
        subtotal: cost.subtotal,
        gstAmount: cost.gstAmount,
        totalCost: cost.totalCost,
        formattedTotal: cost.formattedTotal,
      };
    }),
    orderDrafts: [],
    platformQueues: {
      pendingSchoolVerifications: adminSchools.filter((s) => s.verificationStatus === "pending_verification").length || 1,
      unassignedSchools: adminSchools.filter((s) => s.verificationStatus === "unassigned").length || 1,
      pendingResellerApprovals: adminResellers.filter((r) => r.status === "under_review" || r.status === "pending").length || 2,
      resellerPendingSharing: resellerSchools.filter((s) => s.onboardingStatus === "pending_data_sharing").length || 1,
      incompleteTeacherStudents,
    },
    auditTrail: [
      {
        id: "WF-INIT-1",
        actor: "Workflow Recognition Engine",
        role: "system",
        action: setupComplete
          ? "Recognized verified School Admin workspace (Delhi Public School, R.K. Puram) and active orders."
          : "Initialized incomplete onboarding state.",
        timestamp: "Initialized",
      },
    ],
  };
}

/**
 * Create a clean New School / Partial Setup preset so reviewers & first-time demos
 * can test first-time onboarding end-to-end without losing the default existing school scenario.
 */
export function buildScenarioState(scenario = "existing_school") {
  const base = recognizeExistingSchoolState();
  if (scenario === "existing_school") {
    return base;
  }

  if (scenario === "partial_setup") {
    return {
      ...base,
      scenario: "partial_setup",
      schoolSetupComplete: false,
      accountOnboarding: {
        ...base.accountOnboarding,
        school: { verified: true, mfaEnabled: true, termsAccepted: true, label: "Verified School Account" },
      },
      schoolOnboardingSteps: {
        ...base.schoolOnboardingSteps,
        welcome: { status: STEP_STATES.COMPLETED, updatedAt: "Done" },
        profile: { status: STEP_STATES.COMPLETED, updatedAt: "Saved" },
        verification: { status: STEP_STATES.COMPLETED, owner: "admin", updatedAt: "Verified" },
        reseller: { status: STEP_STATES.COMPLETED, owner: "admin", updatedAt: "ICR-RS-000001" },
        form: { status: STEP_STATES.COMPLETED, updatedAt: "Template ready" },
        classes: { status: STEP_STATES.COMPLETED, updatedAt: "7 grades ready" },
        staff: { status: STEP_STATES.IN_PROGRESS, updatedAt: "1 pending invite" },
        collection: { status: STEP_STATES.IN_PROGRESS, owner: "teacher", updatedAt: "Waiting for student records" },
        consent: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
        sharing: { status: STEP_STATES.BLOCKED, updatedAt: null },
        review: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
        complete: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
      },
      auditTrail: [
        {
          id: "WF-INIT-PARTIAL",
          actor: "Workflow Recognition Engine",
          role: "system",
          action: "Loaded partially onboarded school: profile verified, reseller assigned, classes configured; staff & consent pending.",
          timestamp: "Scenario Switched",
        },
      ],
    };
  }

  // "new_school" — brand new first-time school starting from scratch
  return {
    ...base,
    scenario: "new_school",
    schoolSetupComplete: false,
    accountOnboarding: {
      ...base.accountOnboarding,
      school: { verified: false, mfaEnabled: true, termsAccepted: false, label: "New School Setup Pending" },
    },
    schoolOnboardingSteps: {
      welcome: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
      profile: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
      verification: { status: STEP_STATES.NOT_STARTED, owner: "admin", updatedAt: null },
      reseller: { status: STEP_STATES.BLOCKED, owner: "admin", updatedAt: null },
      form: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
      classes: { status: STEP_STATES.BLOCKED, updatedAt: null },
      staff: { status: STEP_STATES.BLOCKED, updatedAt: null },
      collection: { status: STEP_STATES.BLOCKED, owner: "teacher", updatedAt: null },
      consent: { status: STEP_STATES.BLOCKED, updatedAt: null },
      sharing: { status: STEP_STATES.BLOCKED, updatedAt: null },
      review: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
      complete: { status: STEP_STATES.NOT_STARTED, updatedAt: null },
    },
    schoolOnboardingDraft: {
      ...base.schoolOnboardingDraft,
      schoolName: "",
      udise: "",
      pincode: "",
      city: "",
      district: "",
      state: "",
      address: "",
      principalName: "",
      principalEmail: "",
      principalPhone: "",
      termsAccepted: false,
      verificationDocName: "",
    },
    customClasses: [],
    customStaff: [],
    customStudents: [],
    orders: [],
    platformQueues: {
      ...base.platformQueues,
      incompleteTeacherStudents: 0,
    },
    auditTrail: [
      {
        id: "WF-INIT-NEW",
        actor: "Workflow Engine",
        role: "system",
        action: "Started fresh first-time school onboarding session.",
        timestamp: "Just now",
      },
    ],
  };
}

/**
 * Compute overall setup progress percentage from 12 school onboarding steps.
 */
export function calculateOnboardingProgress(stepsMap = {}) {
  const keys = SCHOOL_ONBOARDING_STEPS.map((s) => s.id);
  const doneCount = keys.filter(
    (k) => stepsMap[k]?.status === STEP_STATES.COMPLETED || stepsMap[k]?.status === STEP_STATES.APPROVED
  ).length;
  return {
    completed: doneCount,
    total: keys.length,
    percent: Math.round((doneCount / keys.length) * 100),
  };
}

/**
 * Compute overall order progress percentage & current stage index cleanly.
 */
export function calculateOrderProgress(order) {
  if (!order) return { index: 0, total: ORDER_LIFECYCLE_STAGES.length, percent: 0 };
  const idx = ORDER_LIFECYCLE_STAGES.findIndex((s) => s.key === order.currentStageKey);
  const safeIdx = idx === -1 ? 0 : idx;
  const completedSteps = order.currentStageKey === "delivered" ? ORDER_LIFECYCLE_STAGES.length : safeIdx;
  return {
    index: safeIdx,
    total: ORDER_LIFECYCLE_STAGES.length,
    percent: Math.round((completedSteps / ORDER_LIFECYCLE_STAGES.length) * 100),
    currentStage: ORDER_LIFECYCLE_STAGES[safeIdx],
  };
}

/**
 * Derive the single highest-priority contextual Next Action for each of the 5 roles
 * directly from the shared live workflow state.
 */
export function computeNextActionForRole(role, state) {
  if (!state) return null;
  const orders = state.orders || [];
  const steps = state.schoolOnboardingSteps || {};
  const setupProg = calculateOnboardingProgress(steps);

  // 1. SCHOOL ADMIN
  if (role === "school") {
    if (!state.schoolSetupComplete) {
      if (steps.verification?.status === STEP_STATES.REJECTED) {
        return {
          role: "school",
          status: "blocked",
          title: "Institutional verification was returned for correction",
          explanation: "Platform Admin requested updated recognition documents before activating reseller matching.",
          responsibleRole: "School Admin",
          pendingCount: 1,
          progress: setupProg.percent,
          actionLabel: "Fix & Resubmit Verification",
          actionRoute: "/school/onboarding",
          isWaitingOnOtherRole: false,
        };
      }
      if (steps.verification?.status === STEP_STATES.WAITING) {
        return {
          role: "school",
          status: "waiting",
          title: "Awaiting Platform Admin verification & reseller assignment",
          explanation: "Your school profile and documents are submitted. You can configure your student form and classes while admin reviews your UDISE credentials.",
          responsibleRole: "Platform Admin",
          pendingCount: 1,
          progress: setupProg.percent,
          actionLabel: "Continue Onboarding Setup",
          actionRoute: "/school/onboarding",
          isWaitingOnOtherRole: true,
        };
      }
      const nextSetupStep = SCHOOL_ONBOARDING_STEPS.find(
        (s) => steps[s.id]?.status !== STEP_STATES.COMPLETED
      );
      return {
        role: "school",
        status: "action_required",
        title: nextSetupStep
          ? `Start using ID Cardo: Complete "${nextSetupStep.title}"`
          : "Complete first-time school onboarding",
        explanation: "Finish your guided campus setup so teachers can collect student records and your authorized reseller can generate proofs.",
        responsibleRole: ROLE_LABELS[nextSetupStep?.owner || "school"],
        pendingCount: setupProg.total - setupProg.completed,
        progress: setupProg.percent,
        actionLabel: setupProg.completed > 0 ? "Resume School Onboarding" : "Start Using ID Cardo",
        actionRoute: "/school/onboarding",
        isWaitingOnOtherRole: nextSetupStep?.owner && nextSetupStep.owner !== "school",
      };
    }

    // Existing verified school -> inspect order states in priority order
    const proofAwait = orders.find((o) => o.currentStageKey === "proof_approved" && !o.blocker);
    if (proofAwait) {
      return {
        role: "school",
        status: "action_required",
        title: "Review the card proofs awaiting your approval",
        explanation: `${proofAwait.resellerName} submitted watermarked CR80 proofs for ${proofAwait.orderName} (${proofAwait.studentCount} cards). Print production cannot begin until you approve and freeze.`,
        responsibleRole: "School Admin (Principal)",
        pendingCount: orders.filter((o) => o.currentStageKey === "proof_approved").length,
        progress: calculateOrderProgress(proofAwait).percent,
        orderId: proofAwait.id,
        actionLabel: "Review & Freeze Proof",
        actionRoute: "/school/proofs",
        secondaryLabel: "View All Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: false,
      };
    }

    const dataApprovalAwait = orders.find((o) => o.currentStageKey === "school_data_approved" && !o.blocker);
    if (dataApprovalAwait) {
      return {
        role: "school",
        status: "action_required",
        title: `Approve teacher-submitted student dataset for ${dataApprovalAwait.orderName}`,
        explanation: "Teachers submitted the student records and portraits. Verify consent compliance and lock the dataset before sharing with your reseller.",
        responsibleRole: "School Admin",
        pendingCount: orders.filter((o) => o.currentStageKey === "school_data_approved").length,
        progress: calculateOrderProgress(dataApprovalAwait).percent,
        orderId: dataApprovalAwait.id,
        actionLabel: "Review Student Approvals",
        actionRoute: "/school/approvals",
        secondaryLabel: "View Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: false,
      };
    }

    const grantAwait = orders.find((o) => o.currentStageKey === "data_sharing_authorized" && !o.blocker);
    if (grantAwait) {
      return {
        role: "school",
        status: "action_required",
        title: `Authorize data-sharing grant for ${grantAwait.orderName}`,
        explanation: `Your student dataset is approved. Issue a time-bound sharing grant so ${grantAwait.resellerName} can design card proofs.`,
        responsibleRole: "School Admin",
        pendingCount: 1,
        progress: calculateOrderProgress(grantAwait).percent,
        orderId: grantAwait.id,
        actionLabel: "Authorize Sharing Grant",
        actionRoute: "/school/sharing",
        secondaryLabel: "View Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: false,
      };
    }

    const deliveryAwait = orders.find((o) => o.currentStageKey === "packaged_dispatched" && !o.blocker);
    if (deliveryAwait) {
      return {
        role: "school",
        status: "action_required",
        title: `Confirm campus delivery for dispatched order ${deliveryAwait.id}`,
        explanation: `${deliveryAwait.orderName} (${deliveryAwait.studentCount} cards) has shipped from the plant. Verify carton seal and mark order delivered.`,
        responsibleRole: "School Admin",
        pendingCount: 1,
        progress: calculateOrderProgress(deliveryAwait).percent,
        orderId: deliveryAwait.id,
        actionLabel: "Track & Confirm Delivery",
        actionRoute: "/school/orders",
        secondaryLabel: "View Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: false,
      };
    }

    const teacherWaiting = orders.find((o) => o.currentStageKey === "teacher_data_entry" || o.currentStageKey === "teacher_submitted");
    if (teacherWaiting) {
      return {
        role: "school",
        status: "waiting",
        title: "Waiting for teachers to complete student records",
        explanation: "Teachers are completing student details and photo capture for the active order.",
        responsibleRole: "Class Teacher",
        pendingCount: 1,
        progress: calculateOrderProgress(teacherWaiting).percent,
        orderId: teacherWaiting.id,
        actionLabel: "Inspect Order Progress",
        actionRoute: "/school/orders",
        secondaryLabel: "View Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: true,
      };
    }

    const resellerWaiting = orders.find((o) => o.currentStageKey === "proof_generated" || o.currentStageKey === "proof_submitted" || o.currentStageKey === "reseller_data_received");
    if (resellerWaiting) {
      return {
        role: "school",
        status: "waiting",
        title: `Waiting for ${resellerWaiting.resellerName} to submit card proofs`,
        explanation: `Data sharing is active for ${resellerWaiting.orderName}. Your reseller is preparing watermarked CR80 card proofs.`,
        responsibleRole: "Authorized Reseller",
        pendingCount: 1,
        progress: calculateOrderProgress(resellerWaiting).percent,
        orderId: resellerWaiting.id,
        actionLabel: "View Order Timeline",
        actionRoute: "/school/orders",
        isWaitingOnOtherRole: true,
      };
    }

    const plantOrd = orders.find((o) => o.statusCategory === "manufacturing");
    if (plantOrd) {
      return {
        role: "school",
        status: "waiting",
        title: "Your school setup is complete — active order in manufacturing",
        explanation: `Order ${plantOrd.id} (${plantOrd.studentCount} cards) is frozen and printing at NCR Central Print Facility. You can create a new order anytime.`,
        responsibleRole: "Manufacturing Plant",
        pendingCount: orders.filter((o) => o.statusCategory === "manufacturing").length,
        progress: calculateOrderProgress(plantOrd).percent,
        orderId: plantOrd.id,
        actionLabel: "Create New ID Card Order",
        actionRoute: "/school/orders/new",
        secondaryLabel: "Track Orders",
        secondaryRoute: "/school/orders",
        isWaitingOnOtherRole: true,
      };
    }

    return {
      role: "school",
      status: "ready",
      title: "Your school setup is complete",
      explanation: "Your profile, reseller assignment, classes, and teachers are verified. Create a new ID card order to launch a batch.",
      responsibleRole: "School Admin",
      pendingCount: 0,
      progress: 100,
      actionLabel: "Create New ID Card Order",
      actionRoute: "/school/orders/new",
      isWaitingOnOtherRole: false,
    };
  }

  // 2. TEACHER
  if (role === "teacher") {
    const teacherOrder = orders.find(
      (o) => o.currentStageKey === "teacher_data_entry" || o.currentStageKey === "teacher_submitted"
    );
    if (teacherOrder) {
      return {
        role: "teacher",
        status: "action_required",
        title: `Complete & submit student data for order ${teacherOrder.id}`,
        explanation: `School Admin opened ${teacherOrder.orderName} (${teacherOrder.studentCount} cards). Verify missing fields, capture 3:4 photos, and submit your cohort.`,
        responsibleRole: "Teacher",
        pendingCount: teacherOrder.studentCount,
        progress: calculateOrderProgress(teacherOrder).percent,
        orderId: teacherOrder.id,
        actionLabel: "Submit Cohort for Approval",
        actionRoute: "/teacher/submit/class-6a",
        isWaitingOnOtherRole: false,
      };
    }

    const incompleteCount = state.platformQueues?.incompleteTeacherStudents || 0;
    if (incompleteCount > 0) {
      return {
        role: "teacher",
        status: "action_required",
        title: `${incompleteCount} student records are incomplete in your assigned class`,
        explanation: "Missing 300 DPI student portraits or certified blood groups block batch submission to the School Principal.",
        responsibleRole: "Teacher",
        pendingCount: incompleteCount,
        progress: 76,
        actionLabel: "Fix Incomplete Records",
        actionRoute: "/teacher/incomplete",
        secondaryLabel: "Open Camera Studio",
        secondaryRoute: "/teacher/photos",
        isWaitingOnOtherRole: false,
      };
    }

    if (
      state.scenario !== "existing_school" &&
      (state.customStudents || []).length === 0
    ) {
      return {
        role: "teacher",
        status: "action_required",
        title: "Add students to your assigned classroom cohort",
        explanation:
          "Your campus classes are set up. Enroll student records and capture portraits so School Admin can launch an ID card batch.",
        responsibleRole: "Teacher",
        pendingCount: (state.customClasses || []).length || 1,
        progress: 35,
        actionLabel: "Register New Student",
        actionRoute: "/teacher/students/new",
        isWaitingOnOtherRole: false,
      };
    }

    return {
      role: "teacher",
      status: "waiting",
      title: "All assigned classroom cohorts are submitted",
      explanation: "Your class records are complete and under School Admin or reseller processing. You will be notified if corrections are returned.",
      responsibleRole: "School Admin",
      pendingCount: 0,
      progress: 100,
      actionLabel: "View Assigned Cohorts",
      actionRoute: "/teacher/students",
      isWaitingOnOtherRole: true,
    };
  }

  // 3. RESELLER
  if (role === "reseller") {
    const blockedResellerOrd = orders.find((o) => o.blocker && o.blocker.responsibleRole === "reseller");
    if (blockedResellerOrd) {
      return {
        role: "reseller",
        status: "blocked",
        title: blockedResellerOrd.blocker.title,
        explanation: `${blockedResellerOrd.id} (${blockedResellerOrd.schoolName}): ${blockedResellerOrd.blocker.reason}`,
        responsibleRole: "Authorized Reseller",
        pendingCount: 1,
        progress: calculateOrderProgress(blockedResellerOrd).percent,
        orderId: blockedResellerOrd.id,
        actionLabel: blockedResellerOrd.blocker.actionLabel,
        actionRoute: blockedResellerOrd.blocker.actionRoute,
        isWaitingOnOtherRole: false,
      };
    }

    const resellerActionOrd = orders.find(
      (o) =>
        o.currentStageKey === "reseller_data_received" ||
        o.currentStageKey === "proof_generated" ||
        o.currentStageKey === "proof_submitted" ||
        o.currentStageKey === "released_to_plant"
    );
    if (resellerActionOrd) {
      return {
        role: "reseller",
        status: "action_required",
        title:
          resellerActionOrd.currentStageKey === "released_to_plant"
            ? `Release approved order ${resellerActionOrd.id} to manufacturing plant`
            : "Student data is approved. Generate & submit card proofs for pending order",
        explanation: `School ${resellerActionOrd.schoolName} authorized data access for ${resellerActionOrd.orderName} (${resellerActionOrd.studentCount} cards).`,
        responsibleRole: "Authorized Reseller",
        pendingCount: 1,
        progress: calculateOrderProgress(resellerActionOrd).percent,
        orderId: resellerActionOrd.id,
        actionLabel:
          resellerActionOrd.currentStageKey === "released_to_plant"
            ? "Submit Order to Plant"
            : "Generate & Submit Card Proof",
        actionRoute: "/reseller/batches/new",
        isWaitingOnOtherRole: false,
      };
    }

    const pendingSchoolFreeze = orders.find((o) => o.currentStageKey === "proof_approved");
    if (pendingSchoolFreeze) {
      return {
        role: "reseller",
        status: "waiting",
        title: `Waiting for ${pendingSchoolFreeze.schoolName} to approve submitted proof`,
        explanation: `Watermarked proof ${pendingSchoolFreeze.proofId || "PRF-2026-092"} has been submitted. Production files remain locked until Principal sign-off.`,
        responsibleRole: "School Admin",
        pendingCount: 1,
        progress: calculateOrderProgress(pendingSchoolFreeze).percent,
        orderId: pendingSchoolFreeze.id,
        actionLabel: "Inspect Proof Status",
        actionRoute: "/reseller/batches",
        isWaitingOnOtherRole: true,
      };
    }

    return {
      role: "reseller",
      status: "ready",
      title: "Generate batches for authorized school data grants",
      explanation: `${state.platformQueues?.resellerPendingSharing || 1} assigned school is awaiting data-sharing setup; active grants are ready in Shared Groups.`,
      responsibleRole: "Authorized Reseller",
      pendingCount: 1,
      progress: 85,
      actionLabel: "Open Shared School Data",
      actionRoute: "/reseller/groups",
      isWaitingOnOtherRole: false,
    };
  }

  // 4. MANUFACTURING PLANT
  if (role === "plant") {
    const prepressOrd = orders.find((o) => o.currentStageKey === "prepress_validated" && !o.blocker);
    if (prepressOrd) {
      const count = orders.filter((o) => o.currentStageKey === "prepress_validated" && !o.blocker).length;
      return {
        role: "plant",
        status: "action_required",
        title: `${count} approved order${count > 1 ? "s are" : " is"} awaiting pre-press validation`,
        explanation: `Order ${prepressOrd.id} (${prepressOrd.schoolName}, ${prepressOrd.studentCount} cards) has Principal freeze and clean production hash ready for 300 DPI & bleed check.`,
        responsibleRole: "Manufacturing Plant",
        pendingCount: count,
        progress: calculateOrderProgress(prepressOrd).percent,
        orderId: prepressOrd.id,
        actionLabel: "Run Pre-Press Validation",
        actionRoute: "/plant/prepress",
        isWaitingOnOtherRole: false,
      };
    }

    const activeFloorOrd = orders.find(
      (o) =>
        o.currentStageKey === "printing_in_progress" ||
        o.currentStageKey === "qc_passed" ||
        o.currentStageKey === "packaged_dispatched"
    );
    if (activeFloorOrd) {
      return {
        role: "plant",
        status: "action_required",
        title: `Advance manufacturing stage for ${activeFloorOrd.id}`,
        explanation: `${activeFloorOrd.orderName} (${activeFloorOrd.studentCount} cards) is currently at "${ORDER_LIFECYCLE_STAGES.find((s) => s.key === activeFloorOrd.currentStageKey)?.label}".`,
        responsibleRole: "Manufacturing Plant",
        pendingCount: orders.filter((o) => o.statusCategory === "manufacturing").length,
        progress: calculateOrderProgress(activeFloorOrd).percent,
        orderId: activeFloorOrd.id,
        actionLabel:
          activeFloorOrd.currentStageKey === "qc_passed"
            ? "Verify QC & Yield"
            : activeFloorOrd.currentStageKey === "packaged_dispatched"
            ? "Pack & Dispatch Order"
            : "Manage Press Queue",
        actionRoute:
          activeFloorOrd.currentStageKey === "qc_passed"
            ? "/plant/qc"
            : activeFloorOrd.currentStageKey === "packaged_dispatched"
            ? "/plant/dispatch"
            : "/plant/queue",
        isWaitingOnOtherRole: false,
      };
    }

    return {
      role: "plant",
      status: "waiting",
      title: "Manufacturing floor caught up — awaiting next school-approved order",
      explanation: "Only orders with locked Principal proof approval and clean SHA-256 pre-press bundles enter the print queue.",
      responsibleRole: "School Admin / Reseller",
      pendingCount: 0,
      progress: 100,
      actionLabel: "View Production Queue",
      actionRoute: "/plant/queue",
      isWaitingOnOtherRole: true,
    };
  }

  // 5. PLATFORM ADMIN
  const q = state.platformQueues || {};
  if ((q.pendingSchoolVerifications || 0) > 0 || steps.verification?.status === STEP_STATES.WAITING) {
    return {
      role: "admin",
      status: "action_required",
      title: `${q.pendingSchoolVerifications || 1} school verification${(q.pendingSchoolVerifications || 1) > 1 ? "s" : ""} & ${q.pendingResellerApprovals || 2} reseller applications require review`,
      explanation: "New institutions cannot receive deterministic reseller routing or collect student data until UDISE credentials are verified.",
      responsibleRole: "Platform Admin",
      pendingCount: (q.pendingSchoolVerifications || 1) + (q.pendingResellerApprovals || 2),
      progress: 78,
      actionLabel: "Review Verification Queue",
      actionRoute: "/admin/schools",
      secondaryLabel: "Review Resellers",
      secondaryRoute: "/admin/resellers",
      isWaitingOnOtherRole: false,
    };
  }

  return {
    role: "admin",
    status: "ready",
    title: "Platform governance healthy — monitor territory & dual-custody queues",
    explanation: "All institution verifications and deterministic territory rules are operating normally.",
    responsibleRole: "Platform Admin",
    pendingCount: 0,
    progress: 100,
    actionLabel: "Open Territory Simulator",
    actionRoute: "/admin/territories/simulate",
    isWaitingOnOtherRole: false,
  };
}
