"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Shield,
  Building2,
  GraduationCap,
  Store,
  Factory,
  ArrowRight,
  Lock,
  Mail,
  CheckCircle2,
  Sparkles,
  QrCode,
  FileCheck2,
  Camera,
  Layers,
  Truck,
  Check,
  ChevronRight,
  ClipboardCheck,
  UserCheck,
} from "lucide-react";

export default function LandingAndSignInPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("school");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const roleProfiles = [
    {
      id: "school",
      label: "School Admin",
      roleTitle: "School Administrator",
      desc: "Manage classes, approve rosters, and review card proofs.",
      demoEmail: "principal@dpsrkp.edu.in",
      targetUrl: "/school",
      accent: "border-blue-600 bg-blue-50 text-blue-900",
      activeBg: "bg-blue-600 text-white",
      badgeClass: "bg-blue-100 text-blue-800",
      icon: Building2,
      color: "text-blue-600",
    },
    {
      id: "teacher",
      label: "Teacher",
      roleTitle: "Class Teacher / Operator",
      desc: "Collect student details and capture compliant photos.",
      demoEmail: "m.krishnan@dpsrkp.edu.in",
      targetUrl: "/teacher",
      accent: "border-cyan-600 bg-cyan-50 text-cyan-900",
      activeBg: "bg-cyan-600 text-white",
      badgeClass: "bg-cyan-100 text-cyan-800",
      icon: GraduationCap,
      color: "text-cyan-600",
    },
    {
      id: "reseller",
      label: "Reseller",
      roleTitle: "Authorized Reseller Partner",
      desc: "Design templates, generate batches, and coordinate orders.",
      demoEmail: "rajesh@apexidsolutions.in",
      targetUrl: "/reseller",
      accent: "border-amber-600 bg-amber-50 text-amber-900",
      activeBg: "bg-amber-600 text-white",
      badgeClass: "bg-amber-100 text-amber-800",
      icon: Store,
      color: "text-amber-600",
    },
    {
      id: "plant",
      label: "Plant",
      roleTitle: "Manufacturing Plant Operator",
      desc: "Pre-press checks, industrial queue, QC, and dispatch.",
      demoEmail: "anil.production@idcardo.internal",
      targetUrl: "/plant",
      accent: "border-emerald-600 bg-emerald-50 text-emerald-900",
      activeBg: "bg-emerald-600 text-white",
      badgeClass: "bg-emerald-100 text-emerald-800",
      icon: Factory,
      color: "text-emerald-600",
    },
    {
      id: "admin",
      label: "Platform Admin",
      roleTitle: "ID Cardo Operations HQ",
      desc: "System oversight, territory allocations, and audit logs.",
      demoEmail: "admin@idcardo.internal",
      targetUrl: "/admin",
      accent: "border-violet-600 bg-violet-50 text-violet-900",
      activeBg: "bg-violet-600 text-white",
      badgeClass: "bg-violet-100 text-violet-800",
      icon: Shield,
      color: "text-violet-600",
    },
  ];

  const currentRole = roleProfiles.find((r) => r.id === selectedRole) || roleProfiles[0];

  const handleSelectRole = (role) => {
    setSelectedRole(role.id);
    if (isDemoMode) {
      setEmail(role.demoEmail);
      setPassword("demo-password-2026");
    }
  };

  const handleToggleDemoMode = () => {
    const nextMode = !isDemoMode;
    setIsDemoMode(nextMode);
    if (nextMode) {
      setEmail(currentRole.demoEmail);
      setPassword("demo-password-2026");
    } else {
      setEmail("");
      setPassword("");
    }
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      router.push(currentRole.targetUrl);
    }, 350);
  };

  const workflowSteps = [
    {
      step: "01",
      title: "School Registration",
      desc: "Schools register with verified institutional details and affiliation credentials.",
      icon: Building2,
    },
    {
      step: "02",
      title: "Student Data & Photos",
      desc: "Teachers collect rosters and capture photos using guided 3:4 passport camera framing.",
      icon: Camera,
    },
    {
      step: "03",
      title: "Card Design Studio",
      desc: "Resellers apply approved school branding, color themes, and dynamic field layouts.",
      icon: Layers,
    },
    {
      step: "04",
      title: "School Proof Review",
      desc: "Principals inspect watermarked digital proofs and request revisions before print sign-off.",
      icon: FileCheck2,
    },
    {
      step: "05",
      title: "Industrial Production",
      desc: "Orders flow to certified print plants with 300 DPI pre-flight and quality control checks.",
      icon: Factory,
    },
    {
      step: "06",
      title: "Packaged Delivery",
      desc: "Cards are packaged by class and section, then dispatched with express carrier tracking.",
      icon: Truck,
    },
  ];

  const stakeholderBenefits = [
    {
      role: "Schools & Principals",
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50 border-blue-200",
      benefits: [
        "Eliminate error-prone manual spreadsheets and photo mix-ups.",
        "Review and approve digital card proofs before mass printing.",
        "Maintain strict control over student data sharing permissions.",
      ],
    },
    {
      role: "Teachers & Staff",
      icon: GraduationCap,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50 border-cyan-200",
      benefits: [
        "Mobile camera studio with built-in 3:4 passport alignment guides.",
        "Quick class roster management with missing field indicators.",
        "Offline draft saving for seamless classroom data collection.",
      ],
    },
    {
      role: "Reseller Partners",
      icon: Store,
      color: "text-amber-600",
      bgColor: "bg-amber-50 border-amber-200",
      benefits: [
        "Protected territorial assignments to prevent duplicate outreach.",
        "Powerful drag-and-drop template editor and 10-step batch generator.",
        "Transparent order tracking, margin views, and direct plant routing.",
      ],
    },
    {
      role: "Manufacturing Plants",
      icon: Factory,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 border-emerald-200",
      benefits: [
        "Automated 6-point pre-press validation (DPI, bleed, CMYK, barcodes).",
        "Clear floor queue scheduling across high-speed press lines.",
        "Systematic class-wise carton packing and shipping label generation.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 cursor-pointer">
            <div className="bg-white rounded-lg px-2.5 py-1.5 flex items-center justify-center shadow-xs">
              <img
                src="/brand/iCardo ERP Logo.svg"
                alt="iCardo ERP"
                className="h-7 w-auto object-contain"
              />
            </div>
            <span className="hidden sm:inline-block text-[10px] font-semibold text-slate-400 border border-slate-700 bg-slate-800 px-2 py-0.5 rounded-full">
              School ID Lifecycle Platform
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-white transition-colors">
              Stakeholder Benefits
            </a>
            <Link href="/register/school" className="hover:text-blue-400 transition-colors">
              School Sign-Up
            </Link>
            <Link href="/verify/DEMO-CARD-TOKEN-881" className="hover:text-emerald-400 transition-colors">
              Verify Card QR
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/register/school"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition-all"
            >
              <span>Register School</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section & Sign-In Grid */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Business Value Proposition */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-950/60 border border-blue-800/60 rounded-full text-xs text-blue-300 font-medium mx-auto lg:mx-0">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>Complete School ID Card Lifecycle Management</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                From Student Registration to Delivered ID Cards,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-amber-300">
                  Fully Streamlined.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
                ID Cardo connects schools, classroom teachers, authorized design partners, and
                manufacturing plants on a single operational platform. Replace scattered
                spreadsheets and physical proof cycles with structured digital approvals and
                organized production.
              </p>

              {/* Highlights List */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
                <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <div className="font-bold text-white text-xs mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    Zero Photo Confusion
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Class-wise photo capture with real-time passport framing.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <div className="font-bold text-white text-xs mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    School-Approved Proofs
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Principals inspect digital proofs before cards are printed.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  <div className="font-bold text-white text-xs mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    Factory Direct Fulfillment
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Pre-press verified files sent directly to printing presses.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Role-Based Sign-In Panel */}
            <div className="lg:col-span-5 w-full max-w-md mx-auto">
              <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">Sign In to ID Cardo</h2>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      Multi-Role Portal
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Select your operational role to access your dedicated workspace.
                  </p>
                </div>

                {/* Role Tabs */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Select Your Role
                  </label>
                  <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-xl">
                    {roleProfiles.map((role) => {
                      const Icon = role.icon;
                      const isSelected = selectedRole === role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => handleSelectRole(role)}
                          className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all text-center cursor-pointer ${isSelected
                            ? "bg-white shadow-sm ring-2 ring-slate-900"
                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/60"
                            }`}
                          title={role.roleTitle}
                        >
                          <Icon className={`w-4 h-4 ${isSelected ? role.color : ""}`} />
                          <span className="text-[10px] font-bold truncate max-w-full leading-tight">
                            {role.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Role Summary Card */}
                <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${currentRole.accent}`}>
                  <div className="min-w-0 flex-1 mr-2">
                    <div className="font-bold truncate">{currentRole.roleTitle}</div>
                    <div className="text-[11px] opacity-85 truncate">{currentRole.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleDemoMode}
                    className={`text-[10px] font-semibold px-2 py-1 rounded transition-colors shrink-0 cursor-pointer ${isDemoMode
                      ? "bg-slate-900 text-white font-bold"
                      : "bg-white/80 hover:bg-white text-slate-700 border border-slate-300"
                      }`}
                  >
                    {isDemoMode ? "Demo Mode ON" : "Fill Demo Info"}
                  </button>
                </div>

                {/* Credentials Form */}
                <form onSubmit={handleSignIn} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Email / User Identifier
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your registered email address"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Password</label>
                      <Link
                        href="/auth/reset-password"
                        className="text-[11px] text-blue-600 hover:underline font-medium"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50 cursor-pointer"
                  >
                    <span>
                      {submitting
                        ? "Opening Dashboard..."
                        : `Sign In to ${currentRole.roleTitle}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>

                {/* Public Gateway Quick Access */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <Link href="/register/school" className="hover:text-blue-600 flex items-center gap-1 font-medium">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    <span>School Registration</span>
                  </Link>
                  <span>•</span>
                  <Link href="/verify/DEMO-CARD-TOKEN-881" className="hover:text-emerald-600 flex items-center gap-1 font-medium">
                    <QrCode className="w-3 h-3 text-emerald-600" />
                    <span>Card QR Verification</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Workflow Section */}
      <section id="how-it-works" className="py-14 sm:py-20 border-b border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Step-by-Step Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              The Complete School ID Card Lifecycle
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              How ID Cardo orchestrates data collection, template design, institutional sign-off,
              and plant fulfillment in one continuous workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflowSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative group hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-blue-400 flex items-center justify-center font-bold">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      STEP {step.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stakeholder Benefits Section */}
      <section id="benefits" className="py-14 sm:py-20 border-b border-slate-800 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Stakeholder Value
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Built for Every Partner in the Ecosystem
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Clear responsibilities, shared visibility, and zero operational friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stakeholderBenefits.map((stakeholder) => {
              const Icon = stakeholder.icon;
              return (
                <div
                  key={stakeholder.role}
                  className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stakeholder.bgColor}`}>
                      <Icon className={`w-5 h-5 ${stakeholder.color}`} />
                    </div>
                    <h3 className="text-base font-bold text-white">{stakeholder.role}</h3>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {stakeholder.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust & Transparency Note */}
      <section className="py-10 bg-slate-950 border-b border-slate-800 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-200">
            Enterprise Integrity & Responsible Data Handling
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            ID Cardo is engineered to support Indian educational institutions with structured
            parental consent workflows, institutional data-sharing boundaries, and encrypted
            storage. Fictional demonstration data is provided across sample dashboards for
            functional evaluation.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/90 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            © 2026-27 ID Cardo Technologies Pvt Ltd. All rights reserved. Registered Indian SaaS Platform.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/maintenance" className="hover:text-slate-300">
              System Telemetry
            </Link>
            <span>•</span>
            <Link href="/register/school" className="hover:text-slate-300">
              School Sign-Up
            </Link>
            <span>•</span>
            <Link href="/verify/DEMO-CARD-TOKEN-881" className="hover:text-slate-300">
              QR Verification Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
