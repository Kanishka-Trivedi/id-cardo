"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  GraduationCap,
  Store,
  Factory,
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Sparkles,
  AlertCircle,
  KeyRound,
  MapPin,
  Info,
  RotateCcw,
} from "lucide-react";
import { Boxes } from "@/components/ui/background-boxes";
import platformService from "@/services/platformService";
import { submitMockRegistration } from "@/services/registrationService";
import { useWorkflow } from "@/context/WorkflowContext";

const ROLES = [
  {
    id: "school",
    label: "School Admin",
    roleTitle: "School Administrator",
    tagline: "Enroll an educational institution, verify affiliation & manage card approvals.",
    icon: Building2,
    iconColor: "text-blue-600",
    accentBg: "bg-blue-50 border-blue-200 text-blue-950",
    pillBg: "bg-blue-50 text-blue-700 border-blue-100",
    buttonBg: "bg-blue-600 hover:bg-blue-500",
    steps: ["Institution & Location", "Administrator Details"],
  },
  {
    id: "teacher",
    label: "Teacher",
    roleTitle: "Class Teacher / Faculty",
    tagline: "Request class-scoped roster access and 3:4 student photo capture tools.",
    icon: GraduationCap,
    iconColor: "text-cyan-600",
    accentBg: "bg-cyan-50 border-cyan-200 text-cyan-950",
    pillBg: "bg-cyan-50 text-cyan-700 border-cyan-100",
    buttonBg: "bg-cyan-600 hover:bg-cyan-500",
    steps: ["School & Identity", "Class Assignment"],
  },
  {
    id: "reseller",
    label: "Reseller",
    roleTitle: "Authorized Reseller Partner",
    tagline: "Onboard your design studio to manage territorial school orders and templates.",
    icon: Store,
    iconColor: "text-amber-600",
    accentBg: "bg-amber-50 border-amber-200 text-amber-950",
    pillBg: "bg-amber-50 text-amber-700 border-amber-100",
    buttonBg: "bg-amber-600 hover:bg-amber-500",
    steps: ["Business Identity", "Territory & Address"],
  },
  {
    id: "plant",
    label: "Plant",
    roleTitle: "Manufacturing Plant",
    tagline: "Connect high-speed CR80 PVC printing lines and pre-press validation queues.",
    icon: Factory,
    iconColor: "text-emerald-600",
    accentBg: "bg-emerald-50 border-emerald-200 text-emerald-950",
    pillBg: "bg-emerald-50 text-emerald-700 border-emerald-100",
    buttonBg: "bg-emerald-600 hover:bg-emerald-500",
    steps: ["Facility & Contact", "Production Specs"],
  },
  {
    id: "admin",
    label: "Platform Admin",
    roleTitle: "Platform Administration HQ",
    tagline: "Restricted governance role requiring verified headquarters invitation.",
    icon: Shield,
    iconColor: "text-violet-600",
    accentBg: "bg-violet-50 border-violet-200 text-violet-950",
    pillBg: "bg-violet-50 text-violet-700 border-violet-100",
    buttonBg: "bg-violet-600 hover:bg-violet-500",
    steps: [],
  },
];

const INITIAL_FORMS = {
  school: {
    schoolName: "",
    affiliationNumber: "",
    schoolEmail: "",
    phone: "",
    address: "",
    state: "",
    district: "",
    pincode: "",
    adminName: "",
    adminDesignation: "Principal",
    adminEmail: "",
    adminPhone: "",
    password: "",
    confirmPassword: "",
  },
  teacher: {
    schoolIdOrCode: "",
    fullName: "",
    officialEmail: "",
    phone: "",
    designation: "Class Teacher",
    assignedClass: "",
    department: "",
    password: "",
    confirmPassword: "",
  },
  reseller: {
    businessName: "",
    ownerName: "",
    businessEmail: "",
    phone: "",
    gstin: "",
    address: "",
    state: "",
    district: "",
    pincode: "",
    password: "",
    confirmPassword: "",
  },
  plant: {
    plantName: "",
    authorizedContact: "",
    officialEmail: "",
    phone: "",
    facilityAddress: "",
    dailyCapacity: "",
    printTechnology: "300 DPI CMYK Retransfer + Thermal PVC Lamination",
    supportedSubstrates: "",
    password: "",
    confirmPassword: "",
  },
};

const SAMPLE_FORMS = {
  school: {
    schoolName: "Bal Bharati Public School, GRH",
    affiliationNumber: "CBSE/AFF/2730048",
    schoolEmail: "office@bbpsgr.edu.in",
    phone: "+91 11 2578 2419",
    address: "Sir Ganga Ram Hospital Marg, Rajinder Nagar",
    state: "Delhi NCR",
    district: "Central Delhi",
    pincode: "110060",
    adminName: "Dr. Rekha Sharma",
    adminDesignation: "Principal & Head of Institution",
    adminEmail: "principal@bbpsgr.edu.in",
    adminPhone: "+91 98112 44019",
    password: "DemoUser@2026",
    confirmPassword: "DemoUser@2026",
  },
  teacher: {
    schoolIdOrCode: "SCH-000101 (DPS R.K. Puram)",
    fullName: "Meera Krishnan",
    officialEmail: "m.krishnan@dpsrkp.edu.in",
    phone: "+91 98104 77210",
    designation: "Class Teacher",
    assignedClass: "Class 6 - Section A",
    department: "Middle School Humanities",
    password: "DemoUser@2026",
    confirmPassword: "DemoUser@2026",
  },
  reseller: {
    businessName: "Apex ID Solutions Pvt Ltd",
    ownerName: "Rajesh Singhania",
    businessEmail: "rajesh@apexidsolutions.in",
    phone: "+91 98110 12345",
    gstin: "07AABCA8921K1Z5",
    address: "402, Nehru Place Commercial Complex",
    state: "Delhi NCR",
    district: "South Delhi",
    pincode: "110019",
    password: "DemoUser@2026",
    confirmPassword: "DemoUser@2026",
  },
  plant: {
    plantName: "ID Cardo NCR Central Print Hub",
    authorizedContact: "Anil Kumar Verma",
    officialEmail: "anil.production@ncrhub.in",
    phone: "+91 98188 55201",
    facilityAddress: "Plot B-42, Sector 63, Noida, Uttar Pradesh - 201301",
    dailyCapacity: "15,000 – 25,000 CR80 Cards / Day",
    printTechnology: "300 DPI CMYK Retransfer + Dual-Side Thermal Lamination",
    supportedSubstrates: "0.76mm Solid PVC, MIFARE RFID, Foil Holograms",
    password: "DemoUser@2026",
    confirmPassword: "DemoUser@2026",
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_RE = /^\d{6}$/;
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

function validateStepFields(roleId, step, values) {
  const errs = {};
  const req = (key, label) => {
    if (!String(values[key] || "").trim()) {
      errs[key] = `${label} is required.`;
    }
  };
  const checkEmail = (key, label) => {
    const v = String(values[key] || "").trim();
    if (!v) errs[key] = `${label} is required.`;
    else if (!EMAIL_RE.test(v)) errs[key] = `Enter a valid email address.`;
  };
  const checkPhone = (key, label) => {
    const digits = String(values[key] || "").replace(/\D/g, "");
    if (!digits) errs[key] = `${label} is required.`;
    else if (digits.length < 10) errs[key] = `Enter at least 10 phone digits.`;
  };
  const checkPin = (key) => {
    const v = String(values[key] || "").trim();
    if (!v) errs[key] = "6-digit PIN code is required.";
    else if (!PIN_RE.test(v)) errs[key] = "PIN code must be exactly 6 digits.";
  };

  if (roleId === "school") {
    if (step === 1) {
      req("schoolName", "School name");
      req("affiliationNumber", "Affiliation or UDISE number");
      checkEmail("schoolEmail", "School email");
      checkPhone("phone", "School phone");
      req("address", "Campus address");
      req("state", "State");
      req("district", "District");
      checkPin("pincode");
    } else {
      req("adminName", "Administrator name");
      req("adminDesignation", "Designation");
      checkEmail("adminEmail", "Administrator email");
      checkPhone("adminPhone", "Administrator phone");
    }
  } else if (roleId === "teacher") {
    if (step === 1) {
      req("schoolIdOrCode", "School identification / code");
      req("fullName", "Full name");
      checkEmail("officialEmail", "Official email");
      checkPhone("phone", "Phone number");
    } else {
      req("designation", "Designation");
      req("assignedClass", "Assigned class / section");
    }
  } else if (roleId === "reseller") {
    if (step === 1) {
      req("businessName", "Business name");
      req("ownerName", "Owner name");
      checkEmail("businessEmail", "Business email");
      checkPhone("phone", "Phone number");
      const g = String(values.gstin || "").trim().toUpperCase();
      if (g && !GSTIN_RE.test(g)) {
        errs.gstin = "Enter a valid 15-character GSTIN (or leave blank).";
      }
    } else {
      req("address", "Business address");
      req("state", "State");
      req("district", "District");
      checkPin("pincode");
    }
  } else if (roleId === "plant") {
    if (step === 1) {
      req("plantName", "Plant / company name");
      req("authorizedContact", "Authorized contact");
      checkEmail("officialEmail", "Official email");
      checkPhone("phone", "Phone number");
      req("facilityAddress", "Facility address");
    } else {
      req("dailyCapacity", "Daily production capacity");
      req("printTechnology", "Print technology");
      req("supportedSubstrates", "Supported substrates");
    }
  }

  if (step === 2) {
    const pw = String(values.password || "");
    const cpw = String(values.confirmPassword || "");
    if (!pw) errs.password = "Create an account password (min 8 characters).";
    else if (pw.length < 8) errs.password = "Password must be at least 8 characters.";
    if (!cpw) errs.confirmPassword = "Please confirm your password.";
    else if (pw && cpw !== pw) errs.confirmPassword = "Passwords do not match.";
  }

  return errs;
}

export default function MultiRoleRegistration({ initialRole = "school" }) {
  const { switchScenario, submitVerificationForAdmin, registerUserAccount } = useWorkflow();
  const [selectedRole, setSelectedRole] = useState(
    ROLES.some((r) => r.id === initialRole) ? initialRole : "school"
  );
  const [step, setStep] = useState(1);
  const [forms, setForms] = useState(INITIAL_FORMS);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [territoryPreview, setTerritoryPreview] = useState(null);
  const [isSampleFilled, setIsSampleFilled] = useState(false);

  const currentRole = ROLES.find((r) => r.id === selectedRole) || ROLES[0];
  const currentValues = forms[selectedRole] || {};

  // Support optional ?role= query parameter on client without Suspense bailout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    if (roleParam && ROLES.some((r) => r.id === roleParam)) {
      setSelectedRole(roleParam);
    }
  }, []);

  // Live territory preview when School Admin enters 6-digit PIN
  useEffect(() => {
    if (selectedRole !== "school") {
      setTerritoryPreview(null);
      return;
    }
    const pin = String(forms.school.pincode || "").trim();
    if (!PIN_RE.test(pin)) {
      setTerritoryPreview(null);
      return;
    }
    let active = true;
    platformService
      .simulateAllocation(pin, forms.school.district, forms.school.state)
      .then((res) => {
        if (active) setTerritoryPreview(res);
      });
    return () => {
      active = false;
    };
  }, [selectedRole, forms.school.pincode, forms.school.district, forms.school.state]);

  const handleRoleSwitch = (roleId) => {
    setSelectedRole(roleId);
    setStep(1);
    setErrors({});
    setReceipt(null);
    setIsSampleFilled(false);
  };

  const handleFieldChange = (field, value) => {
    setForms((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [field]: value,
      },
    }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFillSample = () => {
    if (selectedRole === "admin") return;
    setForms((prev) => ({
      ...prev,
      [selectedRole]: { ...SAMPLE_FORMS[selectedRole] },
    }));
    setErrors({});
    setIsSampleFilled(true);
  };

  const handleNextOrSubmit = async (e) => {
    e.preventDefault();
    if (selectedRole === "admin") return;

    const stepErrors = validateStepFields(selectedRole, step, currentValues);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    if (step === 1) {
      setErrors({});
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitMockRegistration(selectedRole, currentValues);
      const accountEmail =
        currentValues.adminEmail ||
        currentValues.officialEmail ||
        currentValues.businessEmail ||
        currentValues.schoolEmail;
      if (accountEmail && currentValues.password) {
        registerUserAccount({
          role: selectedRole,
          email: accountEmail,
          password: currentValues.password,
          name:
            currentValues.adminName ||
            currentValues.fullName ||
            currentValues.ownerName ||
            currentValues.authorizedContact,
          schoolName: currentValues.schoolName || "",
        });
      }
      if (selectedRole === "school") {
        switchScenario("new_school");
        await submitVerificationForAdmin({
          schoolName: currentValues.schoolName,
          udise: currentValues.affiliationNumber,
          board: "CBSE",
          address: currentValues.address,
          pincode: currentValues.pincode,
          city: currentValues.district,
          district: currentValues.district,
          state: currentValues.state,
          principalName: currentValues.adminName,
          principalEmail: currentValues.adminEmail,
          principalPhone: currentValues.adminPhone,
          termsAccepted: true,
          verificationDocName: "Registration_Application_Document.pdf",
        });
      }
      setReceipt(result);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForms((prev) => ({
      ...prev,
      [selectedRole]: { ...INITIAL_FORMS[selectedRole] },
    }));
    setStep(1);
    setErrors({});
    setReceipt(null);
    setIsSampleFilled(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Subtle Background Boxes & Radial Vignette matching Hero/Sign-In */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-slate-950 z-10 [mask-image:radial-gradient(transparent,white)]" />
        <Boxes className="opacity-65" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[820px] h-[520px] bg-blue-600/15 blur-[140px] rounded-full z-10" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-30 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm">
              <img
                src="/brand/iCardo ERP Logo.svg"
                alt="iCardo ERP"
                className="h-5 sm:h-6 w-auto object-contain"
              />
            </div>
            <span className="hidden sm:inline-block text-xs font-medium text-slate-400 border-l border-slate-800 pl-3">
              Partner & Institutional Onboarding
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/register/school"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800/70 transition-colors"
            >
              <span>School Document Wizard</span>
            </Link>
            <Link
              href="/#signin"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-3.5 sm:px-4 py-2 rounded-full transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-sky-400" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-20 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        {/* Editorial Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/70 border border-blue-800/60 text-[11px] font-semibold text-sky-300 tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>FRONTEND ONBOARDING DEMONSTRATION</span>
          </div>
          <h1 className="font-['Boska',Georgia,serif] font-normal text-3xl sm:text-4xl md:text-5xl text-white tracking-[-0.015em] leading-[1.15]">
            Register Your{" "}
            <span className="font-['Atavian','Boska',Georgia,serif] italic font-normal text-[#38bdf8]">
              Workspace
            </span>
          </h1>
          <p className="font-['Atavian',Georgia,serif] text-sm sm:text-base md:text-lg text-slate-400 leading-relaxed">
            Choose your operational role below to preview the tailored onboarding workflow.
            Submissions run strictly in local demonstration mode.
          </p>
        </div>

        {/* Registration Card */}
        <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl shadow-blue-950/50 border border-slate-200/90 space-y-6">
          {/* Role Selector Tabs */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                1. Select Registration Role
              </label>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${currentRole.pillBg}`}
              >
                {currentRole.roleTitle}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-1.5 bg-slate-100 rounded-2xl">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleSwitch(role.id)}
                    className={`py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                      isSelected
                        ? "bg-white shadow-md ring-2 ring-slate-900 text-slate-950"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? role.iconColor : ""}`} />
                    <span className="text-[11px] font-bold leading-tight">{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Context Banner + Sample Autofill */}
          <div
            className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${currentRole.accentBg}`}
          >
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm">{currentRole.roleTitle}</div>
              <div className="text-xs opacity-85 mt-0.5 leading-snug">{currentRole.tagline}</div>
            </div>

            {selectedRole !== "admin" && !receipt && (
              <button
                type="button"
                onClick={handleFillSample}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  isSampleFilled
                    ? "bg-slate-900 text-white"
                    : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs"
                }`}
              >
                {isSampleFilled ? "Sample Data Filled" : "Fill Sample Info"}
              </button>
            )}
          </div>

          {/* PLATFORM ADMIN: INVITATION / ACCESS-ONLY VIEW */}
          {selectedRole === "admin" ? (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-6 sm:p-8 text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-violet-600 text-white flex items-center justify-center mx-auto shadow-md shadow-violet-600/20">
                <Shield className="w-6 h-6" />
              </div>

              <div className="max-w-lg mx-auto space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 border border-violet-200">
                  <Lock className="w-3 h-3" />
                  Restricted Governance Access
                </span>
                <h2 className="font-['Boska',Georgia,serif] text-2xl sm:text-3xl text-slate-900">
                  Invitation & Access-Only Role
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Platform Admin accounts oversee multi-tenant territories, cryptographic keys, and
                  settlement audits across the network. Public self-registration is intentionally
                  disabled for security compliance.
                </p>
              </div>

              <div className="max-w-md mx-auto bg-white border border-violet-200/80 rounded-2xl p-4 text-left text-xs text-slate-600 space-y-2">
                <div className="font-bold text-slate-900">How authorized HQ staff onboard:</div>
                <ul className="space-y-1.5 list-disc list-inside text-[11.5px]">
                  <li>Two-person approval from existing Operations HQ Directors.</li>
                  <li>Cryptographic invite link issued to an `@idcardo.internal` identity.</li>
                  <li>Hardware FIDO2 / OTP enrollment prior to workspace activation.</li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/auth/invite/INV-DEMO-2026"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-sm transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Preview Invite Acceptance Flow</span>
                </Link>
                <Link
                  href="/#signin"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <span>Go to Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : receipt ? (
            /* MOCK SUBMISSION SUCCESS RECEIPT */
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 sm:p-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  <Info className="w-3 h-3" />
                  Mock Demo Submission • No Real Account Created
                </span>
                <h2 className="font-['Boska',Georgia,serif] text-2xl sm:text-3xl text-slate-900 pt-1">
                  Onboarding Request Preview Ready
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Demo Reference:{" "}
                  <span className="font-mono font-bold text-slate-900">{receipt.referenceId}</span>{" "}
                  • {receipt.submittedAt}
                </p>
              </div>

              {/* Submitted Summary Table */}
              <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-left text-xs space-y-2.5 shadow-xs">
                <div className="flex justify-between gap-4 pb-2 border-b border-slate-100">
                  <span className="text-slate-500">Selected Role</span>
                  <span className="font-bold text-slate-900">{currentRole.roleTitle}</span>
                </div>
                {Object.entries(receipt.payload)
                  .filter(([key, val]) => key !== "password" && key !== "confirmPassword" && String(val || "").trim() !== "")
                  .slice(0, 6)
                  .map(([key, val]) => (
                    <div key={key} className="flex justify-between gap-4">
                      <span className="text-slate-500 capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className="font-semibold text-slate-800 text-right truncate max-w-[240px]">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                {receipt.territoryPreview && (
                  <div className="pt-2 mt-2 border-t border-slate-100 flex items-start justify-between gap-3">
                    <span className="text-slate-500">Territory Check</span>
                    <span className="font-semibold text-blue-700 text-right">
                      {receipt.territoryPreview.resellerName} ({receipt.territoryPreview.level})
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[11.5px] text-slate-500 max-w-md mx-auto leading-relaxed">
                This is a frontend demonstration preview only—no account or database entry was
                created. You can evaluate the workspace immediately from the Sign In portal using
                demo credentials.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {selectedRole === "school" ? (
                  <>
                    <Link
                      href="/school/onboarding"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors"
                    >
                      <span>Start School Guided Setup</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/admin/schools"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-sm transition-colors"
                    >
                      <span>Approve in Platform Admin Queue</span>
                    </Link>
                    <Link
                      href="/#signin"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <span>Sign In with Created Password</span>
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/#signin"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-colors"
                  >
                    <span>Proceed to Sign In Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Form</span>
                </button>
              </div>
            </div>
          ) : (
            /* MULTI-STEP ROLE REGISTRATION FORM */
            <form onSubmit={handleNextOrSubmit} noValidate className="space-y-6">
              {/* Step Progress Bar */}
              <div className="space-y-3 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                      Step {step} of {currentRole.steps.length}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      {currentRole.steps[step - 1]}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {currentRole.steps.map((label, idx) => {
                      const num = idx + 1;
                      const isActive = step === num;
                      const isDone = step > num;
                      return (
                        <div key={label} className="flex items-center gap-1.5">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                              isActive
                                ? "bg-slate-900 text-white"
                                : isDone
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {isDone ? "✓" : num}
                          </span>
                          <span
                            className={`hidden md:inline text-xs font-semibold ${
                              isActive ? "text-slate-900" : "text-slate-400"
                            }`}
                          >
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                    style={{ width: `${(step / currentRole.steps.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Error Banner if validation failed */}
              {Object.keys(errors).length > 0 && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs text-rose-800 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Please review the highlighted required fields below before continuing.</span>
                </div>
              )}

              {/* DYNAMIC ROLE FIELDS */}
              {selectedRole === "school" && (
                <SchoolFormFields
                  step={step}
                  values={currentValues}
                  errors={errors}
                  onChange={handleFieldChange}
                  territoryPreview={territoryPreview}
                />
              )}

              {selectedRole === "teacher" && (
                <TeacherFormFields
                  step={step}
                  values={currentValues}
                  errors={errors}
                  onChange={handleFieldChange}
                />
              )}

              {selectedRole === "reseller" && (
                <ResellerFormFields
                  step={step}
                  values={currentValues}
                  errors={errors}
                  onChange={handleFieldChange}
                />
              )}

              {selectedRole === "plant" && (
                <PlantFormFields
                  step={step}
                  values={currentValues}
                  errors={errors}
                  onChange={handleFieldChange}
                />
              )}

              {/* Account Password Setup on Step 2 */}
              {step === 2 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Set Account Login Credentials</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Create Password (min 8 chars)"
                      name="password"
                      type="password"
                      value={currentValues.password}
                      onChange={handleFieldChange}
                      error={errors.password}
                      placeholder="••••••••••••"
                    />
                    <Field
                      label="Confirm Password"
                      name="confirmPassword"
                      type="password"
                      value={currentValues.confirmPassword}
                      onChange={handleFieldChange}
                      error={errors.confirmPassword}
                      placeholder="••••••••••••"
                    />
                  </div>
                </div>
              )}

              {/* Demo Mode Notice */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Frontend Demo Notice:</strong> Submitting previews the validated
                  onboarding summary using mock services. Existing school document onboarding
                  remains available at{" "}
                  <Link href="/register/school" className="text-blue-600 font-semibold hover:underline">
                    /register/school
                  </Link>
                  .
                </span>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setStep(step - 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous Step</span>
                  </button>
                ) : (
                  <Link
                    href="/#signin"
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    Already registered? <span className="text-blue-600">Sign In</span>
                  </Link>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-md transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>
                    {step < currentRole.steps.length
                      ? "Continue to Next Step"
                      : submitting
                      ? "Validating Demo Submission..."
                      : "Submit Demo Registration"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 border-t border-slate-800/80 bg-slate-950/90 py-5 px-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026-2027 ID Cardo Technologies Pvt Ltd • Onboarding Portal</span>
          <div className="flex items-center gap-4">
            <Link href="/#signin" className="hover:text-slate-300 transition-colors">
              Portal Sign In
            </Link>
            <span>•</span>
            <Link href="/register/school" className="hover:text-slate-300 transition-colors">
              Legacy School Wizard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* --- Reusable Accessible Form Input --- */
function Field({
  label,
  name,
  value,
  onChange,
  error,
  required = true,
  type = "text",
  placeholder = "",
  mono = false,
  className = "",
}) {
  const inputId = `reg-${name}`;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value || ""}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 ${
          mono ? "font-mono" : ""
        } ${
          error
            ? "bg-rose-50/40 border-rose-400 focus:ring-rose-400"
            : "bg-slate-50 border-slate-200 focus:ring-blue-500 focus:bg-white"
        }`}
      />
      {error && <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>}
    </div>
  );
}

/* --- Role 1: School Admin --- */
function SchoolFormFields({ step, values, errors, onChange, territoryPreview }) {
  if (step === 1) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="School Name"
          name="schoolName"
          value={values.schoolName}
          onChange={onChange}
          error={errors.schoolName}
          placeholder="e.g. Delhi Public School, R.K. Puram"
          className="sm:col-span-2"
        />
        <Field
          label="Affiliation / Registration Number"
          name="affiliationNumber"
          value={values.affiliationNumber}
          onChange={onChange}
          error={errors.affiliationNumber}
          placeholder="e.g. CBSE/AFF/2730012"
          mono
        />
        <Field
          label="Official School Email"
          name="schoolEmail"
          type="email"
          value={values.schoolEmail}
          onChange={onChange}
          error={errors.schoolEmail}
          placeholder="office@school.edu.in"
        />
        <Field
          label="School Phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={onChange}
          error={errors.phone}
          placeholder="+91 11 4911 5555"
        />
        <Field
          label="Postal PIN Code"
          name="pincode"
          value={values.pincode}
          onChange={onChange}
          error={errors.pincode}
          placeholder="110022"
          mono
        />
        <Field
          label="Campus Street Address"
          name="address"
          value={values.address}
          onChange={onChange}
          error={errors.address}
          placeholder="Sector 12, R.K. Puram"
          className="sm:col-span-2"
        />
        <Field
          label="State"
          name="state"
          value={values.state}
          onChange={onChange}
          error={errors.state}
          placeholder="Delhi NCR"
        />
        <Field
          label="District / City"
          name="district"
          value={values.district}
          onChange={onChange}
          error={errors.district}
          placeholder="South West Delhi"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Administrator / Principal Full Name"
          name="adminName"
          value={values.adminName}
          onChange={onChange}
          error={errors.adminName}
          placeholder="Dr. Sunita Rao"
        />
        <Field
          label="Administrator Designation"
          name="adminDesignation"
          value={values.adminDesignation}
          onChange={onChange}
          error={errors.adminDesignation}
          placeholder="Principal & Head of Institution"
        />
        <Field
          label="Administrator Email"
          name="adminEmail"
          type="email"
          value={values.adminEmail}
          onChange={onChange}
          error={errors.adminEmail}
          placeholder="principal@school.edu.in"
        />
        <Field
          label="Administrator Mobile / WhatsApp"
          name="adminPhone"
          type="tel"
          value={values.adminPhone}
          onChange={onChange}
          error={errors.adminPhone}
          placeholder="+91 98110 12345"
        />
      </div>

      {territoryPreview && (
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-950">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              Territory Routing Preview ({territoryPreview.level})
            </div>
            <div className="text-[11px] text-blue-800 mt-0.5">
              {territoryPreview.explanation}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* --- Role 2: Teacher --- */
function TeacherFormFields({ step, values, errors, onChange }) {
  if (step === 1) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="School Identification (School ID or UDISE Code)"
          name="schoolIdOrCode"
          value={values.schoolIdOrCode}
          onChange={onChange}
          error={errors.schoolIdOrCode}
          placeholder="e.g. SCH-000101 or 07040200101"
          className="sm:col-span-2"
          mono
        />
        <Field
          label="Full Name"
          name="fullName"
          value={values.fullName}
          onChange={onChange}
          error={errors.fullName}
          placeholder="Meera Krishnan"
        />
        <Field
          label="Official School Email"
          name="officialEmail"
          type="email"
          value={values.officialEmail}
          onChange={onChange}
          error={errors.officialEmail}
          placeholder="m.krishnan@dpsrkp.edu.in"
        />
        <Field
          label="Phone Number"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={onChange}
          error={errors.phone}
          placeholder="+91 98104 77210"
          className="sm:col-span-2"
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field
        label="Designation"
        name="designation"
        value={values.designation}
        onChange={onChange}
        error={errors.designation}
        placeholder="Class Teacher / Department Operator"
      />
      <Field
        label="Assigned Class & Section"
        name="assignedClass"
        value={values.assignedClass}
        onChange={onChange}
        error={errors.assignedClass}
        placeholder="e.g. Class 6 - Section A"
      />
      <Field
        label="Department / Subject Scope"
        name="department"
        value={values.department}
        onChange={onChange}
        error={errors.department}
        required={false}
        placeholder="e.g. Middle School Science (Optional)"
        className="sm:col-span-2"
      />
    </div>
  );
}

/* --- Role 3: Reseller --- */
function ResellerFormFields({ step, values, errors, onChange }) {
  if (step === 1) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Business / Agency Name"
          name="businessName"
          value={values.businessName}
          onChange={onChange}
          error={errors.businessName}
          placeholder="Apex ID Solutions Pvt Ltd"
        />
        <Field
          label="Owner / Director Full Name"
          name="ownerName"
          value={values.ownerName}
          onChange={onChange}
          error={errors.ownerName}
          placeholder="Rajesh Singhania"
        />
        <Field
          label="Business Email"
          name="businessEmail"
          type="email"
          value={values.businessEmail}
          onChange={onChange}
          error={errors.businessEmail}
          placeholder="contact@apexidsolutions.in"
        />
        <Field
          label="Business Phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={onChange}
          error={errors.phone}
          placeholder="+91 98110 12345"
        />
        <Field
          label="GSTIN (Optional)"
          name="gstin"
          value={values.gstin}
          onChange={(k, v) => onChange(k, v.toUpperCase())}
          error={errors.gstin}
          required={false}
          placeholder="e.g. 07AABCA8921K1Z5"
          className="sm:col-span-2"
          mono
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field
        label="Business Office Address"
        name="address"
        value={values.address}
        onChange={onChange}
        error={errors.address}
        placeholder="402, Nehru Place Commercial Complex"
        className="sm:col-span-2"
      />
      <Field
        label="State"
        name="state"
        value={values.state}
        onChange={onChange}
        error={errors.state}
        placeholder="Delhi NCR"
      />
      <Field
        label="District / City"
        name="district"
        value={values.district}
        onChange={onChange}
        error={errors.district}
        placeholder="South Delhi"
      />
      <Field
        label="Primary Territory PIN Code"
        name="pincode"
        value={values.pincode}
        onChange={onChange}
        error={errors.pincode}
        placeholder="110019"
        className="sm:col-span-2"
        mono
      />
    </div>
  );
}

/* --- Role 4: Manufacturing Plant --- */
function PlantFormFields({ step, values, errors, onChange }) {
  if (step === 1) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Plant / Company Name"
          name="plantName"
          value={values.plantName}
          onChange={onChange}
          error={errors.plantName}
          placeholder="ID Cardo NCR Central Print Hub"
        />
        <Field
          label="Authorized Contact Person"
          name="authorizedContact"
          value={values.authorizedContact}
          onChange={onChange}
          error={errors.authorizedContact}
          placeholder="Anil Kumar Verma"
        />
        <Field
          label="Official Plant Email"
          name="officialEmail"
          type="email"
          value={values.officialEmail}
          onChange={onChange}
          error={errors.officialEmail}
          placeholder="production@facility.in"
        />
        <Field
          label="Facility Phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={onChange}
          error={errors.phone}
          placeholder="+91 98188 55201"
        />
        <Field
          label="Manufacturing Facility Address"
          name="facilityAddress"
          value={values.facilityAddress}
          onChange={onChange}
          error={errors.facilityAddress}
          placeholder="Plot B-42, Sector 63, Noida, UP - 201301"
          className="sm:col-span-2"
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field
        label="Daily Card Production Capacity"
        name="dailyCapacity"
        value={values.dailyCapacity}
        onChange={onChange}
        error={errors.dailyCapacity}
        placeholder="e.g. 15,000 – 25,000 CR80 Cards / Day"
      />
      <Field
        label="Print & Lamination Technology"
        name="printTechnology"
        value={values.printTechnology}
        onChange={onChange}
        error={errors.printTechnology}
        placeholder="300 DPI CMYK + Thermal Lamination"
      />
      <Field
        label="Supported Card Substrates & Security Features"
        name="supportedSubstrates"
        value={values.supportedSubstrates}
        onChange={onChange}
        error={errors.supportedSubstrates}
        placeholder="0.76mm CR80 PVC, RFID / NFC, Holographic Seals, Dynamic QR"
        className="sm:col-span-2"
      />
    </div>
  );
}
