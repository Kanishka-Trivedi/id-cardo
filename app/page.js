"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boxes } from "@/components/ui/background-boxes";
import LifecycleFlow from "@/components/landing/LifecycleFlow";
import EcosystemBento from "@/components/landing/EcosystemBento";
import RadialBurst from "@/components/landing/RadialBurst";
import DitheredFooter from "@/components/landing/DitheredFooter";
import LiquidGlassButton from "@/components/ui/LiquidGlassButton";
import { cn } from "@/lib/utils";
import { useWorkflow } from "@/context/WorkflowContext";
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
  QrCode,
  FileCheck2,
  Camera,
  Layers,
  Truck,
  Check,
  ChevronRight,
  ClipboardCheck,
  UserCheck,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

export default function LandingAndSignInPage() {
  const router = useRouter();
  const { workflowState, activateSchoolByEmail } = useWorkflow();
  const [selectedRole, setSelectedRole] = useState("school");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleProfiles = [
    {
      id: "school",
      label: "School Admin",
      roleTitle: "School Administrator",
      desc: "Manage classes, approve rosters, and review card proofs.",
      demoEmail: "principal@dpsrkp.edu.in",
      targetUrl: "/school",
      accent: "border-[#D9CDB8] bg-[#E9DFCF]/70 text-[#2B2118]",
      activeBg: "bg-[#8A5A2B] text-[#FBF8F3]",
      badgeClass: "bg-[#E9DFCF] text-[#8A5A2B]",
      icon: Building2,
      color: "text-[#8A5A2B]",
    },
    {
      id: "teacher",
      label: "Teacher",
      roleTitle: "Class Teacher / Operator",
      desc: "Collect student details and capture compliant photos.",
      demoEmail: "m.krishnan@dpsrkp.edu.in",
      targetUrl: "/teacher",
      accent: "border-[#D9CDB8] bg-[#E9DFCF]/70 text-[#2B2118]",
      activeBg: "bg-[#8A5A2B] text-[#FBF8F3]",
      badgeClass: "bg-[#E9DFCF] text-[#8A5A2B]",
      icon: GraduationCap,
      color: "text-[#8A5A2B]",
    },
    {
      id: "reseller",
      label: "Reseller",
      roleTitle: "Authorized Reseller Partner",
      desc: "Design templates, generate batches, and coordinate orders.",
      demoEmail: "rajesh@apexidsolutions.in",
      targetUrl: "/reseller",
      accent: "border-[#D9CDB8] bg-[#E9DFCF]/70 text-[#2B2118]",
      activeBg: "bg-[#B5651D] text-[#FBF8F3]",
      badgeClass: "bg-[#E9DFCF] text-[#B5651D]",
      icon: Store,
      color: "text-[#B5651D]",
    },
    {
      id: "plant",
      label: "Plant",
      roleTitle: "Manufacturing Plant Operator",
      desc: "Pre-press checks, industrial queue, QC, and dispatch.",
      demoEmail: "anil.production@idcardo.internal",
      targetUrl: "/plant",
      accent: "border-[#D9CDB8] bg-[#E9DFCF]/70 text-[#2B2118]",
      activeBg: "bg-[#4E6E58] text-[#FBF8F3]",
      badgeClass: "bg-[#E9DFCF] text-[#4E6E58]",
      icon: Factory,
      color: "text-[#4E6E58]",
    },
    {
      id: "admin",
      label: "Admin",
      roleTitle: "ID Cardo Operations HQ",
      desc: "System oversight, territory allocations, and audit logs.",
      demoEmail: "admin@idcardo.internal",
      targetUrl: "/admin",
      accent: "border-[#D9CDB8] bg-[#E9DFCF]/70 text-[#2B2118]",
      activeBg: "bg-[#8A5A2B] text-[#FBF8F3]",
      badgeClass: "bg-[#E9DFCF] text-[#8A5A2B]",
      icon: Shield,
      color: "text-[#8A5A2B]",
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
    setAuthError("");
    const registeredList = workflowState?.registeredAccounts || [];
    const matchedAcc = registeredList.find(
      (acc) => acc.email.toLowerCase() === email.trim().toLowerCase() && acc.role === selectedRole
    );
    if (matchedAcc && matchedAcc.password !== password) {
      setAuthError("Incorrect password for your newly registered account. Please try again.");
      return;
    }

    if (selectedRole === "school" && email.trim()) {
      activateSchoolByEmail(email.trim());
    }

    setSubmitting(true);
    setTimeout(() => {
      router.push(currentRole.targetUrl);
    }, 350);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Solidroad-style Warm Sand Navbar with Inverted Corner Fillets */}
      <header className="fixed top-0 inset-x-0 z-50 flex justify-center pointer-events-none">
        {/* Full-width warm sand top strip running across viewport */}
        <div className="absolute top-0 inset-x-0 h-3 sm:h-3.5 bg-[#F6F1E9] pointer-events-none" />

        <div className="relative w-full max-w-6xl bg-[#F6F1E9] text-[#2B2118] rounded-b-[18px] sm:rounded-b-[24px] shadow-xl shadow-slate-950/20 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between pointer-events-auto">
          {/* Left Inverted Corner Ear (Seamless concave transition from top bar) */}
          <svg
            className="hidden lg:block absolute top-[14px] -left-5 w-5 h-5 fill-[#F6F1E9] pointer-events-none"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="M0,0 L20,0 L20,20 A 20 20 0 0,0 0,0 Z" />
          </svg>

          {/* Right Inverted Corner Ear (Seamless concave transition to top bar) */}
          <svg
            className="hidden lg:block absolute top-[14px] -right-5 w-5 h-5 fill-[#F6F1E9] pointer-events-none"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="M0,20 A 20 20 0 0,1 20,0 L0,0 Z" />
          </svg>

          {/* Desktop Left Nav - Perfectly sized and left-aligned */}
          <nav className="hidden lg:flex flex-1 items-center justify-start gap-5 xl:gap-6 text-[13px] font-medium text-slate-700">
            <a href="#how-it-works" className="hover:text-slate-950 transition-colors whitespace-nowrap">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-slate-950 transition-colors whitespace-nowrap">
              Stakeholder Benefits
            </a>
            <Link
              href="/register/school"
              className="hover:text-slate-950 transition-colors whitespace-nowrap"
            >
              School Sign-Up
            </Link>
          </nav>

          {/* Center Brand Logo (Desktop) - True Mathematical Center */}
          <div className="hidden lg:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <Link href="/" className="flex items-center justify-center cursor-pointer">
              <img
                src="/brand/iCardo ERP Logo.svg"
                alt="iCardo ERP"
                className="h-7 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Mobile & Tablet Header Bar (Logo left, Hamburger right) */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <Link href="/" className="flex items-center cursor-pointer">
              <img
                src="/brand/iCardo ERP Logo.svg"
                alt="iCardo ERP"
                className="h-6 sm:h-7 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="p-1.5 text-slate-700 hover:text-slate-950 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Desktop Right Nav & CTAs - Balanced against left side */}
          <div className="hidden lg:flex flex-1 items-center justify-end gap-4 xl:gap-5">
            <Link
              href="/verify/DEMO-CARD-TOKEN-881"
              className="text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap"
            >
              Verify Card QR
            </Link>
            <a
              href="#signin"
              className="text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign in
            </a>
            <LiquidGlassButton
              label="Register"
              link="/register"
              material="tinted"
              surface="light"
              tint="#16a34a"
              tintStrength={0.74}
              textColor="#FFFFFF"
              textShadow="0 1px 2px rgba(0, 0, 0, 0.25)"
              focusColor="#16a34a"
              icon="arrow"
              padding="8px 18px"
              minHeight={38}
              gap="6px"
              font={{ fontSize: "13px", fontWeight: 600 }}
              glass={{ blur: 5, shoulder: 9, refraction: 75 }}
            />
          </div>
        </div>

        {/* Mobile & Tablet Menu Card */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-start justify-center p-4 sm:p-6 pointer-events-auto overflow-y-auto"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="bg-[#F6F1E9] text-[#2B2118] rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-[#D9CDB8] animate-in fade-in zoom-in-95 duration-200 mt-2 space-y-4 max-h-[calc(100dvh-2rem)] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Card Top: Logo and Close Button */}
              <div className="flex items-center justify-between pb-2">
                <img
                  src="/brand/iCardo ERP Logo.svg"
                  alt="iCardo ERP"
                  className="h-7 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Stacked Links with Dividers - Original links */}
              <div className="space-y-1">
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-slate-900 font-medium text-base hover:text-blue-600 transition-colors"
                >
                  How It Works
                </a>
                <div className="border-b border-slate-100" />

                <a
                  href="#benefits"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-slate-900 font-medium text-base hover:text-blue-600 transition-colors"
                >
                  Stakeholder Benefits
                </a>
                <div className="border-b border-slate-100" />

                <Link
                  href="/register/school"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-slate-900 font-medium text-base hover:text-blue-600 transition-colors"
                >
                  School Sign-Up
                </Link>
                <div className="border-b border-slate-100" />

                <Link
                  href="/verify/DEMO-CARD-TOKEN-881"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-slate-900 font-medium text-base hover:text-blue-600 transition-colors"
                >
                  Verify Card QR
                </Link>
              </div>

              {/* Bottom Action Row: Sign in on left, Register Green Pill Button on right */}
              <div className="pt-4 flex items-center justify-between">
                <a
                  href="#signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-800 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  Sign in
                </a>
                <LiquidGlassButton
                  label="Register"
                  link="/register"
                  onTap={() => setMobileMenuOpen(false)}
                  material="tinted"
                  surface="light"
                  tint="#16a34a"
                  tintStrength={0.74}
                  textColor="#FFFFFF"
                  textShadow="0 1px 2px rgba(0, 0, 0, 0.25)"
                  focusColor="#16a34a"
                  icon="arrow"
                  padding="9px 20px"
                  minHeight={40}
                  gap="6px"
                  font={{ fontSize: "13px", fontWeight: 600 }}
                  glass={{ blur: 5, shoulder: 9, refraction: 75 }}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section with Aceternity Background Boxes & Dashboard Preview Mockup */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950 min-h-[calc(100svh)] lg:min-h-[640px] lg:h-screen flex flex-col justify-between pt-20 pb-0 sm:pt-24 lg:pt-22">
        {/* Radial mask overlay for smooth vignette fade */}
        <div className="absolute inset-0 w-full h-full bg-slate-950 z-10 [mask-image:radial-gradient(transparent,white)] pointer-events-none" />
        <Boxes />

        <div className="relative z-20 max-w-[1400px] mx-auto px-5 sm:px-8 lg:pl-4 xl:pl-6 lg:pr-8 w-full flex flex-col lg:flex-row items-start justify-between gap-6 flex-1 pointer-events-none pb-0">
          {/* Left Column: Clean alignment on mobile/tablet, shifted further left on desktop */}
          <div className="w-full max-w-md lg:max-w-[400px] xl:max-w-[460px] space-y-4 sm:space-y-5 text-left pt-2 sm:pt-3 md:pt-4 lg:pt-1.5 pointer-events-auto self-start z-10 ml-0 lg:-ml-4">
            <h1 className="font-['Boska',Georgia,serif] font-light text-2xl sm:text-3xl md:text-[2rem] lg:text-[2.15rem] text-white tracking-[-0.01em] leading-[1.2] select-none text-left">
              From Student Records to<br />
              <span className="font-['Atavian','Boska',Georgia,serif] font-normal italic text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-200 to-amber-200">
                Delivered ID Cards.
              </span>
            </h1>

            <p className="font-['Boska',Georgia,serif] font-light text-[15px] sm:text-base text-slate-300/90 leading-relaxed max-w-[340px] select-none text-left">
              Manage student information, approvals, card production and delivery — all through one connected platform.
            </p>

            {/* Hero CTA - Liquid Glass Try now button taking to sign in */}
            <div className="pt-1 sm:pt-2 pointer-events-auto">
              <LiquidGlassButton
                label="Try now"
                link="#signin"
                material="tinted"
                surface="dark"
                tint="#3b82f6"
                textColor="#FFFFFF"
                icon="arrow"
                padding="12px 24px"
                gap="8px"
                font={{ fontSize: "14px", fontWeight: 600 }}
                glass={{ blur: 3, shoulder: 10, refraction: 75 }}
              />
            </div>
          </div>
        </div>

        {/* Dashboard Mockup - Anchored neatly on mobile/tablet and pinned bottom-right on desktop */}
        <div className="relative z-20 w-full pl-5 sm:pl-10 lg:pl-0 lg:w-[55%] xl:w-[58%] lg:absolute lg:bottom-0 lg:right-0 pointer-events-auto mt-8 sm:mt-10 lg:mt-0 flex justify-end">
          <div className="w-full relative rounded-tl-xl sm:rounded-tl-2xl md:rounded-tl-3xl border-t border-l border-slate-700/80 bg-slate-900/95 shadow-2xl shadow-black/90 overflow-hidden transition-transform hover:scale-[1.008] duration-300">
            {/* Dashboard image */}
            <img
              src="/screenshots/school-overview.png"
              alt="ID Cardo School Admin Dashboard"
              className="w-full h-auto object-cover object-top max-h-[280px] sm:max-h-[400px] md:max-h-[460px] lg:max-h-[66vh] xl:max-h-[70vh]"
              loading="eager"
            />
          </div>
        </div>
      </section>

      {/* Visual Workflow Section - LifecycleFlow */}
      <LifecycleFlow />

      {/* Stakeholder Value Bento Grid */}
      <EcosystemBento />

      {/* Radial Fibre-Burst Showcase Section */}
      <section className="relative overflow-hidden bg-[#F6F1E9] border-b border-[#D9CDB8]">
        <RadialBurst className="h-[250px] sm:h-[360px] md:h-[480px] lg:h-[600px]" />
      </section>

      {/* Multi-Role Portal Sign-In Section (At End of Page) */}
      <section id="signin" className="py-16 sm:py-24 md:py-32 border-b border-slate-800 bg-slate-950 relative overflow-hidden">
        {/* Radial mask overlay for smooth vignette fade */}
        <div className="absolute inset-0 w-full h-full bg-slate-950 z-10 [mask-image:radial-gradient(transparent,white)] pointer-events-none" />
        <Boxes />

        {/* Ambient radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[750px] h-[550px] bg-blue-600/15 blur-[140px] rounded-full pointer-events-none z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-20 space-y-8 sm:space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3 px-2">
            <h2 className="font-['Boska',Georgia,serif] font-normal text-3xl sm:text-4xl md:text-5xl text-white tracking-[-0.015em] leading-[1.2]">
              Sign In to Your <span className="font-['Atavian','Boska',Georgia,serif] italic font-normal text-[#38bdf8]">Workspace</span>
            </h2>
            <p className="font-['Atavian',Georgia,serif] text-sm sm:text-base md:text-lg text-slate-400 leading-relaxed max-w-xl mx-auto">
              Select your operational role below to access your dedicated dashboard. Use the instant demo credentials toggle for functional evaluation.
            </p>
          </div>

          {/* Centered Sign-In Card - Responsive Width & Padding */}
          <div className="w-full max-w-xl mx-auto pointer-events-auto">
            <div className="bg-[#FBF8F3] text-[#2B2118] rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-9 shadow-2xl border border-[#D9CDB8] space-y-5 sm:space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-[#2B2118]">Sign In to ID Cardo</h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#E9DFCF] text-[#8A5A2B] border border-[#D9CDB8]">
                    MULTI-ROLE PORTAL
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#7A6A58] mt-1.5">
                  Select your operational role below to enter your dedicated environment.
                </p>
              </div>

              {/* Role Tabs - 3-col on mobile, 5-col on sm+ so labels never truncate */}
              <div>
                <label className="block text-[11px] font-bold text-[#7A6A58] uppercase tracking-wider mb-2.5">
                  Select Your Role
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 p-1.5 bg-[#E9DFCF] border border-[#D9CDB8] rounded-2xl">
                  {roleProfiles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => handleSelectRole(role)}
                        className={`py-2.5 px-1.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${isSelected
                          ? "bg-[#FBF8F3] shadow-sm ring-2 ring-[#8A5A2B] text-[#2B2118]"
                          : "text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#FBF8F3]/60"
                          }`}
                        title={role.roleTitle}
                      >
                        <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? role.color : ""}`} />
                        <span className="text-[10px] sm:text-[11px] font-bold leading-tight">
                          {role.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Role Summary Card */}
              <div className={`p-3.5 sm:p-4 rounded-2xl border text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${currentRole.accent}`}>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-[#2B2118]">{currentRole.roleTitle}</div>
                  <div className="text-xs text-[#7A6A58] mt-0.5 leading-snug">{currentRole.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleDemoMode}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${isDemoMode
                    ? "bg-[#2B2118] text-[#FBF8F3]"
                    : "bg-[#FBF8F3] hover:bg-[#F6F1E9] text-[#2B2118] border border-[#D9CDB8] shadow-xs"
                    }`}
                >
                  {isDemoMode ? "Demo Mode ON" : "Fill Demo Info"}
                </button>
              </div>

              {/* Credentials Form */}
              <form onSubmit={handleSignIn} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1.5">
                    Email / User Identifier
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7A6A58] absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your registered email address"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F6F1E9] border border-[#D9CDB8] rounded-xl text-xs sm:text-sm text-[#2B2118] placeholder:text-[#7A6A58]/70 focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/40 focus:bg-[#FBF8F3] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-semibold text-[#2B2118]">Password</label>
                    <Link
                      href="/auth/reset-password"
                      className="text-xs text-[#8A5A2B] hover:text-[#B5651D] hover:underline font-medium"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7A6A58] absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F6F1E9] border border-[#D9CDB8] rounded-xl text-xs sm:text-sm text-[#2B2118] placeholder:text-[#7A6A58]/70 focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/40 focus:bg-[#FBF8F3] transition-all"
                      required
                    />
                  </div>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-[#F5E4E1] border border-[#E0C2BC] text-xs font-medium text-[#A84A3A]">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50 cursor-pointer mt-2"
                >
                  <span>
                    {submitting
                      ? "Opening Dashboard..."
                      : `Sign In to ${currentRole.roleTitle}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Public Gateway Quick Access */}
              <div className="pt-3 border-t border-[#D9CDB8] flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs text-[#7A6A58]">
                <Link href="/register" className="hover:text-[#B5651D] flex items-center gap-1.5 font-semibold text-[#8A5A2B] transition-colors">
                  <Building2 className="w-4 h-4 text-[#8A5A2B]" />
                  <span>Create / Register Account</span>
                </Link>
                <span className="hidden sm:inline">•</span>
                <Link href="/register/school" className="hover:text-[#2B2118] font-medium transition-colors">
                  <span>School Wizard</span>
                </Link>
                <span className="hidden sm:inline">•</span>
                <Link href="/verify/DEMO-CARD-TOKEN-881" className="hover:text-[#2B2118] flex items-center gap-1.5 font-medium transition-colors">
                  <QrCode className="w-4 h-4 text-[#4E6E58]" />
                  <span>Card QR Verification</span>
                </Link>
              </div>
            </div>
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

      {/* Dithered Footer with Electric Blue field and site data */}
      <DitheredFooter accent="#00d2ff" />
    </div>
  );
}
