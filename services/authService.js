/**
 * ID Cardo - Unified Mock Authentication, Session & Authorization Service
 *
 * Development-only client emulation of backend authentication and RBAC resolution.
 * IMPORTANT PRODUCTION NOTE:
 * A real backend must handle password hashing (Argon2id/bcrypt), HTTP-only signed
 * session cookies/JWTs, server-side role/permission verification, and audit logging.
 * Client-side state here never supplies production security.
 */

export const AUTH_SESSION_STORAGE_KEY = "id_cardo_auth_session_v1";
export const AUTH_ACCOUNTS_STORAGE_KEY = "id_cardo_auth_accounts_v1";
export const AUTH_CHANGED_EVENT = "idcardo:auth-changed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ROLE_DASHBOARD_MAP = {
  admin: "/admin",
  school: "/school",
  teacher: "/teacher",
  reseller: "/reseller",
  plant: "/plant",
};

export const DEMO_SCHOOL_ADMIN = {
  email: "principal@dpsrkp.edu.in",
  role: "school",
  name: "Dr. Sunita Rao",
  schoolId: "SCH-000101",
  schoolName: "Delhi Public School, R.K. Puram",
  demoPassword: "demo-password-2026",
  acceptedDemoPasswords: ["demo-password-2026", "DemoUser@2026"],
};

// Authorized internal/mock accounts across all 5 roles.
// Never surfaced in any public role selector UI; used strictly for credential authentication.
const INTERNAL_MOCK_DIRECTORY = [
  {
    userId: "USR-SCH-001",
    role: "school",
    name: "Dr. Sunita Rao",
    email: "principal@dpsrkp.edu.in",
    altEmails: ["principal@dpsrkp.net"],
    schoolId: "SCH-000101",
    schoolName: "Delhi Public School, R.K. Puram",
    passwords: ["demo-password-2026", "DemoUser@2026"],
  },
  {
    userId: "USR-TCH-001",
    role: "teacher",
    name: "Meera Krishnan",
    email: "m.krishnan@dpsrkp.edu.in",
    phone: "+91 98104 77210",
    schoolId: "SCH-000101",
    schoolName: "Delhi Public School, R.K. Puram",
    designation: "Class Teacher",
    assignedClasses: [
      { id: "class-6a", label: "Class 6 - A", grade: "Class 6", section: "A" },
      { id: "class-6b", label: "Class 6 - B", grade: "Class 6", section: "B" },
    ],
    permissions: [
      "view_assigned_roster",
      "edit_student_records",
      "capture_photos",
      "submit_for_approval",
      "resolve_corrections",
    ],
    passwords: ["demo-password-2026", "Teacher@2026", "DemoUser@2026"],
  },
  {
    userId: "USR-RES-001",
    role: "reseller",
    name: "Rajesh Singhania",
    email: "rajesh@apexidsolutions.in",
    organization: "Apex ID Solutions Pvt Ltd",
    passwords: ["demo-password-2026", "Reseller@2026", "DemoUser@2026"],
  },
  {
    userId: "USR-PLT-001",
    role: "plant",
    name: "Anil Kumar Verma",
    email: "anil.production@idcardo.internal",
    organization: "ID Cardo NCR Central Print Hub",
    passwords: ["demo-password-2026", "Plant@2026", "DemoUser@2026"],
  },
  {
    userId: "USR-ADM-001",
    role: "admin",
    name: "Vikram Malhotra",
    email: "admin@idcardo.internal",
    altEmails: ["v.malhotra@idcardo.internal"],
    organization: "ID Cardo Central Headquarters",
    passwords: ["demo-password-2026", "Admin@2026", "DemoUser@2026"],
  },
];

let memoryAccounts = [];
let memorySession = null;

export function normalizeIdentifier(val) {
  return String(val || "").trim().toLowerCase();
}

export function normalizePhoneDigits(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return digits.slice(-10);
  }
  return digits;
}

export function resolveDashboardRoute(role) {
  return ROLE_DASHBOARD_MAP[role] || "/school";
}

function readStorageJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key, value) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota errors in mock environment
  }
}

function emitAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}

export function getStoredAccounts() {
  const list = readStorageJson(AUTH_ACCOUNTS_STORAGE_KEY, null);
  return Array.isArray(list) ? list : memoryAccounts;
}

function saveStoredAccounts(accounts) {
  memoryAccounts = accounts;
  writeStorageJson(AUTH_ACCOUNTS_STORAGE_KEY, accounts);
}

export function getAuthSession() {
  const saved = readStorageJson(AUTH_SESSION_STORAGE_KEY, null);
  return saved || memorySession;
}

export function setAuthSession(sessionPayload) {
  memorySession = sessionPayload;
  writeStorageJson(AUTH_SESSION_STORAGE_KEY, sessionPayload);
  emitAuthChanged();
  return sessionPayload;
}

export function clearAuthSession() {
  memorySession = null;
  writeStorageJson(AUTH_SESSION_STORAGE_KEY, null);
  emitAuthChanged();
}

/**
 * Prevent duplicate teacher accounts by matching existing phone or email.
 * Always locks schoolId, role="teacher", phone, assignedClasses, and permissions
 * from the verified server/mock invitation payload.
 */
export function upsertActivatedTeacherAccount({
  fullName,
  email,
  phone,
  designation,
  schoolId,
  schoolName,
  assignedClasses = [],
  permissions = [],
  password,
  invitationId,
}) {
  const normEmail = email ? normalizeIdentifier(email) : "";
  const normPhone = normalizePhoneDigits(phone);
  const accounts = [...getStoredAccounts()];

  const existingIdx = accounts.findIndex((acc) => {
    if (acc.role !== "teacher") return false;
    const matchPhone = normPhone && normalizePhoneDigits(acc.phone) === normPhone;
    const matchEmail = normEmail && normalizeIdentifier(acc.email) === normEmail;
    return matchPhone || matchEmail;
  });

  const existing = existingIdx >= 0 ? accounts[existingIdx] : null;
  const mergedClassesMap = new Map();
  (existing?.assignedClasses || []).forEach((cls) => mergedClassesMap.set(cls.id || cls.label, cls));
  (assignedClasses || []).forEach((cls) => mergedClassesMap.set(cls.id || cls.label, cls));

  const accountRecord = {
    userId: existing?.userId || `USR-TCH-${Date.now().toString().slice(-6)}`,
    role: "teacher",
    name: fullName || existing?.name || "Class Teacher",
    email: normEmail || existing?.email || "",
    phone: phone || existing?.phone || "",
    normalizedPhone: normPhone,
    designation: designation || existing?.designation || "Class Teacher",
    schoolId,
    schoolName,
    assignedClasses: Array.from(mergedClassesMap.values()),
    permissions: Array.from(new Set([...(existing?.permissions || []), ...(permissions || [])])),
    password,
    status: "active",
    invitationId,
    linkedExistingAccount: Boolean(existing),
    activatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    accounts[existingIdx] = accountRecord;
  } else {
    accounts.unshift(accountRecord);
  }

  saveStoredAccounts(accounts);
  emitAuthChanged();
  return { account: accountRecord, linkedExisting: Boolean(existing) };
}

export function registerAccountRecord(account) {
  const normEmail = normalizeIdentifier(account.email);
  if (!normEmail || !account.password) return null;
  const accounts = [...getStoredAccounts()];
  const filtered = accounts.filter(
    (a) => !(normalizeIdentifier(a.email) === normEmail && a.role === account.role)
  );
  const record = {
    userId: `USR-${String(account.role || "SCH").slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`,
    role: account.role || "school",
    name: account.name || normEmail,
    email: normEmail,
    phone: account.phone || "",
    normalizedPhone: normalizePhoneDigits(account.phone),
    schoolId: account.schoolId || null,
    schoolName: account.schoolName || "",
    password: account.password,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  saveStoredAccounts([record, ...filtered]);
  return record;
}

export function hasTeacherPermission(session, permissionKey) {
  if (!session || session.role !== "teacher") return true;
  if (!Array.isArray(session.permissions) || session.permissions.length === 0) return false;
  return session.permissions.includes(permissionKey);
}

/**
 * Normal credential authentication for ALL roles via one role-free Sign In form.
 * Role is determined exclusively from the authenticated user record — never from client input.
 */
export function authenticateUser({
  identifier,
  email,
  password,
  registeredAccounts = [],
  invitations = [],
}) {
  const rawIdentifier = String(identifier ?? email ?? "").trim();
  const rawPassword = String(password || "");

  if (!rawIdentifier) {
    return { ok: false, error: "Please enter your email address or registered phone number." };
  }

  const looksLikePhone = !rawIdentifier.includes("@") && /^\+?[\d\s\-()]{8,}$/.test(rawIdentifier);
  if (!looksLikePhone && !EMAIL_RE.test(rawIdentifier)) {
    return { ok: false, error: "Please enter a valid email address or mobile number." };
  }
  if (!rawPassword) {
    return { ok: false, error: "Please enter your password." };
  }

  const normEmail = looksLikePhone ? "" : normalizeIdentifier(rawIdentifier);
  const normPhone = normalizePhoneDigits(rawIdentifier);

  // 1. Check persisted activated accounts (invited teachers + registered users)
  const storedAccounts = getStoredAccounts();
  const combinedAccounts = [
    ...storedAccounts,
    ...(registeredAccounts || []).map((acc) => ({
      ...acc,
      userId: acc.userId || `USR-${String(acc.role || "USR").toUpperCase()}-${acc.email}`,
      status: acc.status || "active",
    })),
  ];

  const matchedStored = combinedAccounts.find((acc) => {
    const emailMatch = normEmail && normalizeIdentifier(acc.email) === normEmail;
    const phoneMatch =
      normPhone && normPhone.length >= 10 && normalizePhoneDigits(acc.phone || acc.normalizedPhone) === normPhone;
    return emailMatch || phoneMatch;
  });

  if (matchedStored) {
    if (matchedStored.password !== rawPassword) {
      return { ok: false, error: "Incorrect email or password. Please verify your credentials." };
    }
    if (matchedStored.status && matchedStored.status !== "active") {
      return {
        ok: false,
        error: "Your account is not active yet. Complete activation from your invitation link.",
      };
    }

    const session = setAuthSession({
      userId: matchedStored.userId,
      role: matchedStored.role,
      name: matchedStored.name || "Authorized User",
      email: matchedStored.email || "",
      phone: matchedStored.phone || "",
      designation: matchedStored.designation || "",
      schoolId: matchedStored.schoolId || null,
      schoolName: matchedStored.schoolName || "",
      organization: matchedStored.schoolName || matchedStored.organization || "",
      assignedClasses: matchedStored.assignedClasses || [],
      permissions: matchedStored.permissions || [],
      authenticatedAt: new Date().toISOString(),
    });

    return {
      ok: true,
      user: session,
      redirectTo: resolveDashboardRoute(session.role),
    };
  }

  // 2. Check internal authorized directory (all 5 roles, server-resolved)
  const matchedDir = INTERNAL_MOCK_DIRECTORY.find((acc) => {
    const emails = [acc.email, ...(acc.altEmails || [])].map(normalizeIdentifier);
    const emailMatch = normEmail && emails.includes(normEmail);
    const phoneMatch = normPhone && normPhone.length >= 10 && normalizePhoneDigits(acc.phone) === normPhone;
    return emailMatch || phoneMatch;
  });

  if (matchedDir) {
    if (!matchedDir.passwords.includes(rawPassword)) {
      return { ok: false, error: "Incorrect email or password. Please verify your credentials." };
    }

    const session = setAuthSession({
      userId: matchedDir.userId,
      role: matchedDir.role,
      name: matchedDir.name,
      email: matchedDir.email,
      phone: matchedDir.phone || "",
      designation: matchedDir.designation || "",
      schoolId: matchedDir.schoolId || null,
      schoolName: matchedDir.schoolName || "",
      organization: matchedDir.schoolName || matchedDir.organization || "",
      assignedClasses: matchedDir.assignedClasses || [],
      permissions: matchedDir.permissions || [],
      authenticatedAt: new Date().toISOString(),
    });

    return {
      ok: true,
      user: session,
      redirectTo: resolveDashboardRoute(session.role),
    };
  }

  // 3. Check if credentials belong to an unactivated teacher invitation
  const pendingInvite = (invitations || []).find((inv) => {
    if (inv.status === "accepted") return false;
    const emailMatch = normEmail && inv.email && normalizeIdentifier(inv.email) === normEmail;
    const phoneMatch = normPhone && normPhone.length >= 10 && normalizePhoneDigits(inv.phone) === normPhone;
    return emailMatch || phoneMatch;
  });

  if (pendingInvite) {
    if (pendingInvite.status === "revoked") {
      return {
        ok: false,
        error: "Your invitation was revoked by the School Administrator. Request a new invitation.",
      };
    }
    return {
      ok: false,
      error: "Your account is pending activation. Open your private WhatsApp invitation link to activate it first.",
    };
  }

  return {
    ok: false,
    error: "Invalid credentials. Check your email or phone number and password, or register your school.",
  };
}

// Keep backward-compatible export name if referenced elsewhere
export const authenticateSchoolAdmin = authenticateUser;
