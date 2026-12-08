/**
 * ID Cardo - Private Teacher Invitation & Account Activation Service
 *
 * Development-only frontend state layer backing School Admin WhatsApp teacher
 * invitations, single-use token validation, OTP verification, and teacher activation.
 *
 * SECURITY & BACKEND READINESS (PRODUCTION REQUIREMENTS):
 * - Invitations & tokens MUST be stored server-side; only a cryptographic hash of the
 *   token (e.g., SHA-256) should sit in the database.
 * - Tokens must use a backend CSPRNG, enforce TTL expiration & single-use atomic
 *   acceptance in a DB transaction, and support immediate revocation.
 * - WhatsApp dispatch must happen via an integrated provider (e.g., WhatsApp Business API)
 *   which emits webhooks for actual sent/delivered/read states. Opening `wa.me` links
 *   manually does NOT confirm delivery or read receipts.
 * - Phone OTP generation, rate limits, attempt caps, expiry, password hashing, and
 *   audit logs MUST execute on the backend before production deployment.
 */

import {
  normalizeIdentifier,
  normalizePhoneDigits,
  upsertActivatedTeacherAccount,
} from "@/services/authService";

export const INVITATIONS_STORAGE_KEY = "id_cardo_teacher_invitations_v1";
export const INVITATIONS_CHANGED_EVENT = "idcardo:invitations-changed";

export const INVITATION_STATUSES = {
  DRAFT: "draft",
  PENDING: "pending",
  SENT: "sent",
  LINK_OPENED: "link_opened",
  PHONE_VERIFICATION_PENDING: "phone_verification_pending",
  ACCOUNT_ACTIVATION_PENDING: "account_activation_pending",
  ACCEPTED: "accepted",
  EXPIRED: "expired",
  REVOKED: "revoked",
};

export const INVITATION_STATUS_LABELS = {
  draft: "Draft",
  pending: "Pending",
  sent: "Sent",
  link_opened: "Link Opened",
  phone_verification_pending: "Phone Verification Pending",
  account_activation_pending: "Account Activation Pending",
  accepted: "Accepted",
  expired: "Expired",
  revoked: "Revoked",
};

export const TEACHER_PERMISSION_OPTIONS = [
  {
    key: "view_assigned_roster",
    label: "View Assigned Roster",
    description: "Read student roster strictly within assigned classes",
  },
  {
    key: "edit_student_records",
    label: "Add & Edit Student Records",
    description: "Create student entries and update incomplete fields",
  },
  {
    key: "capture_photos",
    label: "Capture & Upload Photos",
    description: "Use 3:4 passport camera studio & bulk photo matching",
  },
  {
    key: "submit_for_approval",
    label: "Submit Class Approvals",
    description: "Submit verified class batches to School Admin",
  },
  {
    key: "resolve_corrections",
    label: "Resolve Returned Corrections",
    description: "Correct student records flagged by School Admin",
  },
];

export const DEFAULT_TEACHER_PERMISSIONS = TEACHER_PERMISSION_OPTIONS.map((p) => p.key);

// Pre-seeded demo invitation so static preview link `/auth/invite/INV-DEMO-2026` remains functional
const SEEDED_DEMO_INVITATION = {
  id: "INV-SEED-2026",
  token: "INV-DEMO-2026",
  schoolId: "SCH-000101",
  schoolName: "Delhi Public School, R.K. Puram",
  invitedByName: "Dr. Sunita Rao",
  fullName: "Meera Krishnan",
  phone: "+91 98104 77210",
  normalizedPhone: "9810477210",
  email: "m.krishnan@dpsrkp.edu.in",
  designation: "Class Teacher",
  assignedClasses: [
    { id: "class-6a", label: "Class 6 - A", grade: "Class 6", section: "A" },
    { id: "class-6b", label: "Class 6 - B", grade: "Class 6", section: "B" },
  ],
  permissions: DEFAULT_TEACHER_PERMISSIONS,
  status: INVITATION_STATUSES.PENDING,
  createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
  expiresAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
  whatsappOpenedAt: null,
  sentConfirmedAt: null,
  openedAt: null,
  phoneVerifiedAt: null,
  acceptedAt: null,
  revokedAt: null,
  otpState: null,
  deliveryStatus: "not_tracked",
};

let memoryInvitations = [SEEDED_DEMO_INVITATION];

function emitChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(INVITATIONS_CHANGED_EVENT));
  }
}

export function generateSecureToken() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `inv_${hex}`;
  }
  return `inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

function generateMockOtpCode() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

function readAllRaw() {
  if (typeof window === "undefined") return memoryInvitations;
  try {
    const raw = window.localStorage.getItem(INVITATIONS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify([SEEDED_DEMO_INVITATION]));
      return [SEEDED_DEMO_INVITATION];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [SEEDED_DEMO_INVITATION];
  } catch {
    return memoryInvitations;
  }
}

function writeAllRaw(list) {
  memoryInvitations = list;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }
  emitChanged();
}

function syncExpiryStates(list) {
  const now = Date.now();
  let changed = false;
  const next = list.map((inv) => {
    const canExpire =
      inv.status !== INVITATION_STATUSES.ACCEPTED &&
      inv.status !== INVITATION_STATUSES.REVOKED &&
      inv.status !== INVITATION_STATUSES.EXPIRED;
    if (canExpire && inv.expiresAt && new Date(inv.expiresAt).getTime() < now) {
      changed = true;
      return { ...inv, status: INVITATION_STATUSES.EXPIRED };
    }
    return inv;
  });
  if (changed) writeAllRaw(next);
  return next;
}

export function getAllInvitations() {
  return syncExpiryStates(readAllRaw());
}

export function getInvitationsForSchool(schoolId) {
  if (!schoolId) return [];
  return getAllInvitations().filter((inv) => inv.schoolId === schoolId);
}

export function getInvitationUrl(token, originOverride = "") {
  const origin =
    originOverride || (typeof window !== "undefined" ? window.location.origin : "");
  return `${origin}/auth/invite/${encodeURIComponent(token)}`;
}

export function createTeacherInvitation({
  schoolId,
  schoolName,
  invitedByName = "School Administrator",
  fullName,
  phone,
  email = "",
  designation = "Class Teacher",
  assignedClasses = [],
  permissions = DEFAULT_TEACHER_PERMISSIONS,
  expiresInHours = 72,
  saveAsDraft = false,
}) {
  const cleanName = String(fullName || "").trim();
  const cleanPhone = String(phone || "").trim();
  const cleanEmail = email ? normalizeIdentifier(email) : "";
  const normPhone = normalizePhoneDigits(cleanPhone);

  if (!schoolId || !schoolName) {
    return { ok: false, error: "School context is required to create an invitation." };
  }
  if (!cleanName) {
    return { ok: false, error: "Teacher's full name is required." };
  }
  if (normPhone.length < 10) {
    return { ok: false, error: "A valid 10-digit WhatsApp/mobile number is required." };
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Enter a valid email address or leave email blank." };
  }
  if (!Array.isArray(assignedClasses) || assignedClasses.length === 0) {
    return { ok: false, error: "Assign at least one class or section." };
  }

  const normalizedClasses = assignedClasses.map((cls) =>
    typeof cls === "string"
      ? { id: `cls-${cls.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`, label: cls }
      : cls
  );

  const token = generateSecureToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresInHours * 3600 * 1000);

  const invitation = {
    id: `INV-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
    token,
    schoolId,
    schoolName,
    invitedByName,
    fullName: cleanName,
    phone: cleanPhone,
    normalizedPhone: normPhone,
    email: cleanEmail,
    designation: String(designation || "Class Teacher").trim(),
    assignedClasses: normalizedClasses,
    permissions:
      Array.isArray(permissions) && permissions.length > 0
        ? permissions
        : DEFAULT_TEACHER_PERMISSIONS,
    status: saveAsDraft ? INVITATION_STATUSES.DRAFT : INVITATION_STATUSES.PENDING,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    whatsappOpenedAt: null,
    sentConfirmedAt: null,
    openedAt: null,
    phoneVerifiedAt: null,
    acceptedAt: null,
    revokedAt: null,
    otpState: null,
    // Explicitly never assume delivery/read from wa.me clicks
    deliveryStatus: "unconfirmed_no_provider",
  };

  const list = getAllInvitations();
  writeAllRaw([invitation, ...list]);
  return { ok: true, invitation };
}

export function buildWhatsAppInvite({ invitation, origin = "" }) {
  if (!invitation) return null;
  const link = getInvitationUrl(invitation.token, origin);
  const expiryStr = new Date(invitation.expiresAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const classSummary = (invitation.assignedClasses || [])
    .map((c) => c.label || c.grade || c.id)
    .join(", ");

  const message = [
    `Hello ${invitation.fullName},`,
    ``,
    `You have been invited by *${invitation.schoolName}* to activate your Teacher account on ID Cardo.`,
    classSummary ? `Assigned Classes: ${classSummary}` : null,
    ``,
    `Activate your account using this private link:`,
    link,
    ``,
    `This single-use link expires on ${expiryStr}.`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const rawDigits = String(invitation.phone || "").replace(/\D/g, "");
  const waNumber = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  return {
    waUrl,
    message,
    link,
    expiresAtLabel: expiryStr,
    deliveryNote:
      "Opening WhatsApp prepares the message locally. Delivery & read status are only tracked when a WhatsApp Business API provider is integrated.",
  };
}

export function recordWhatsAppComposerOpened(invitationId, schoolId) {
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== invitationId || (schoolId && inv.schoolId !== schoolId)) return inv;
    if (inv.status === INVITATION_STATUSES.REVOKED || inv.status === INVITATION_STATUSES.EXPIRED) {
      return inv;
    }
    const nextStatus =
      inv.status === INVITATION_STATUSES.DRAFT ? INVITATION_STATUSES.PENDING : inv.status;
    updated = {
      ...inv,
      status: nextStatus,
      whatsappOpenedAt: new Date().toISOString(),
      deliveryStatus: "composer_opened_unconfirmed",
    };
    return updated;
  });
  if (updated) writeAllRaw(next);
  return updated;
}

export function confirmInvitationSent(invitationId, schoolId) {
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== invitationId || (schoolId && inv.schoolId !== schoolId)) return inv;
    if (
      inv.status === INVITATION_STATUSES.ACCEPTED ||
      inv.status === INVITATION_STATUSES.REVOKED ||
      inv.status === INVITATION_STATUSES.EXPIRED
    ) {
      return inv;
    }
    updated = {
      ...inv,
      status: INVITATION_STATUSES.SENT,
      sentConfirmedAt: new Date().toISOString(),
      deliveryStatus: "sent_confirmed_manual",
    };
    return updated;
  });
  if (updated) writeAllRaw(next);
  return updated;
}

export function resendTeacherInvitation(invitationId, schoolId, expiresInHours = 72) {
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== invitationId || (schoolId && inv.schoolId !== schoolId)) return inv;
    if (inv.status === INVITATION_STATUSES.ACCEPTED) return inv;
    const now = new Date();
    updated = {
      ...inv,
      token: generateSecureToken(),
      status: INVITATION_STATUSES.PENDING,
      expiresAt: new Date(now.getTime() + expiresInHours * 3600 * 1000).toISOString(),
      revokedAt: null,
      openedAt: null,
      phoneVerifiedAt: null,
      otpState: null,
      resentAt: now.toISOString(),
      deliveryStatus: "unconfirmed_no_provider",
    };
    return updated;
  });
  if (updated) writeAllRaw(next);
  return updated;
}

export function revokeTeacherInvitation(invitationId, schoolId) {
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== invitationId || (schoolId && inv.schoolId !== schoolId)) return inv;
    if (inv.status === INVITATION_STATUSES.ACCEPTED) return inv;
    updated = {
      ...inv,
      status: INVITATION_STATUSES.REVOKED,
      revokedAt: new Date().toISOString(),
      otpState: null,
    };
    return updated;
  });
  if (updated) writeAllRaw(next);
  return updated;
}

export function markInvitationExpired(invitationId, schoolId) {
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== invitationId || (schoolId && inv.schoolId !== schoolId)) return inv;
    if (inv.status === INVITATION_STATUSES.ACCEPTED) return inv;
    updated = {
      ...inv,
      status: INVITATION_STATUSES.EXPIRED,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
      otpState: null,
    };
    return updated;
  });
  if (updated) writeAllRaw(next);
  return updated;
}

/**
 * Validates a private invitation token and marks it Link Opened when valid.
 */
export function validateInvitationToken(token, { markOpened = true } = {}) {
  const cleanToken = decodeURIComponent(String(token || "")).trim();
  if (!cleanToken) {
    return { valid: false, reason: "invalid", error: "Missing invitation token." };
  }

  const list = getAllInvitations();
  const idx = list.findIndex((inv) => inv.token === cleanToken);
  if (idx === -1) {
    return {
      valid: false,
      reason: "not_found",
      error: "This invitation link is invalid or could not be found.",
    };
  }

  const inv = list[idx];
  if (inv.status === INVITATION_STATUSES.REVOKED) {
    return {
      valid: false,
      reason: "revoked",
      error: "This invitation has been revoked by your School Administrator.",
      invitation: inv,
    };
  }
  if (inv.status === INVITATION_STATUSES.ACCEPTED) {
    return {
      valid: false,
      reason: "accepted",
      error:
        "This single-use invitation has already been accepted and cannot be reused. Please sign in with your activated account.",
      invitation: inv,
    };
  }
  if (
    inv.status === INVITATION_STATUSES.EXPIRED ||
    (inv.expiresAt && new Date(inv.expiresAt).getTime() < Date.now())
  ) {
    const expiredInv = { ...inv, status: INVITATION_STATUSES.EXPIRED };
    const next = [...list];
    next[idx] = expiredInv;
    writeAllRaw(next);
    return {
      valid: false,
      reason: "expired",
      error: "This invitation link has expired. Ask your School Administrator to resend a fresh link.",
      invitation: expiredInv,
    };
  }

  if (
    markOpened &&
    (inv.status === INVITATION_STATUSES.DRAFT ||
      inv.status === INVITATION_STATUSES.PENDING ||
      inv.status === INVITATION_STATUSES.SENT)
  ) {
    const openedInv = {
      ...inv,
      status: INVITATION_STATUSES.LINK_OPENED,
      openedAt: inv.openedAt || new Date().toISOString(),
    };
    const next = [...list];
    next[idx] = openedInv;
    writeAllRaw(next);
    return { valid: true, invitation: openedInv };
  }

  return { valid: true, invitation: inv };
}

/**
 * Generates a development-mock OTP for the invitation's locked phone number.
 */
export function sendInvitationOtp(token) {
  const check = validateInvitationToken(token, { markOpened: false });
  if (!check.valid) return { ok: false, error: check.error };

  const code = generateMockOtpCode();
  const list = getAllInvitations();
  let updated = null;
  const next = list.map((inv) => {
    if (inv.id !== check.invitation.id) return inv;
    updated = {
      ...inv,
      status: INVITATION_STATUSES.PHONE_VERIFICATION_PENDING,
      otpState: {
        code,
        expiresAt: Date.now() + 5 * 60 * 1000,
        attemptsLeft: 5,
        verified: false,
      },
    };
    return updated;
  });
  writeAllRaw(next);

  return {
    ok: true,
    invitation: updated,
    devMockOtp: code,
    expiresInSeconds: 300,
    isMockOtpProvider: true,
  };
}

export function verifyInvitationOtp(token, enteredCode) {
  const check = validateInvitationToken(token, { markOpened: false });
  if (!check.valid) return { ok: false, error: check.error };

  const inv = check.invitation;
  const otp = inv.otpState;
  if (!otp || !otp.code) {
    return { ok: false, error: "Request an OTP first to verify your phone number." };
  }
  if (Date.now() > otp.expiresAt) {
    return { ok: false, error: "OTP has expired. Request a new verification code." };
  }
  if ((otp.attemptsLeft || 0) <= 0) {
    return { ok: false, error: "Maximum OTP attempts reached. Request a fresh OTP." };
  }

  const list = getAllInvitations();
  if (String(enteredCode || "").trim() !== otp.code) {
    const remaining = Math.max(0, (otp.attemptsLeft || 1) - 1);
    const next = list.map((item) =>
      item.id === inv.id
        ? { ...item, otpState: { ...item.otpState, attemptsLeft: remaining } }
        : item
    );
    writeAllRaw(next);
    return {
      ok: false,
      error:
        remaining > 0
          ? `Incorrect OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
          : "Incorrect OTP. Maximum attempts reached; please resend OTP.",
    };
  }

  let updated = null;
  const next = list.map((item) => {
    if (item.id !== inv.id) return item;
    updated = {
      ...item,
      status: INVITATION_STATUSES.ACCOUNT_ACTIVATION_PENDING,
      phoneVerifiedAt: new Date().toISOString(),
      otpState: { ...item.otpState, verified: true, attemptsLeft: 0 },
    };
    return updated;
  });
  writeAllRaw(next);

  return { ok: true, invitation: updated };
}

/**
 * Atomically activates/links the teacher account ONLY after OTP & policy acceptance,
 * and marks the invitation Accepted so it can never be reused.
 */
export function activateTeacherFromInvitation({
  token,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const check = validateInvitationToken(token, { markOpened: false });
  if (!check.valid) return { ok: false, error: check.error };

  const inv = check.invitation;
  if (!inv.otpState?.verified) {
    return { ok: false, error: "Verify your phone number via OTP before activating." };
  }
  if (!password || String(password).length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: "Passwords do not match." };
  }
  if (!acceptTerms) {
    return { ok: false, error: "Please accept the Terms and DPDP Privacy safeguards." };
  }

  // Upsert/link teacher account using strictly invitation-locked attributes
  const { account, linkedExisting } = upsertActivatedTeacherAccount({
    fullName: inv.fullName,
    email: inv.email,
    phone: inv.phone,
    designation: inv.designation,
    schoolId: inv.schoolId,
    schoolName: inv.schoolName,
    assignedClasses: inv.assignedClasses,
    permissions: inv.permissions,
    password,
    invitationId: inv.id,
  });

  const list = getAllInvitations();
  let acceptedInv = null;
  const next = list.map((item) => {
    if (item.id !== inv.id) return item;
    acceptedInv = {
      ...item,
      status: INVITATION_STATUSES.ACCEPTED,
      acceptedAt: new Date().toISOString(),
      activatedUserId: account.userId,
      otpState: null,
    };
    return acceptedInv;
  });
  writeAllRaw(next);

  return {
    ok: true,
    invitation: acceptedInv,
    account,
    linkedExisting,
  };
}
