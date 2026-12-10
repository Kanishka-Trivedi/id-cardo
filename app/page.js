"use client";

import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Boxes } from "@/components/ui/background-boxes";
import LifecycleFlow from "@/components/landing/LifecycleFlow";
import EcosystemBento from "@/components/landing/EcosystemBento";
import RadialBurst from "@/components/landing/RadialBurst";
import DitheredFooter from "@/components/landing/DitheredFooter";
import LiquidGlassButton from "@/components/ui/LiquidGlassButton";
import { Menu, X } from "@/components/ui/icons";
import { useOverlay, useClientMounted } from "@/lib/useOverlay";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const mounted = useClientMounted();

  useOverlay({
    isOpen: mobileMenuOpen,
    onClose: () => setMobileMenuOpen(false),
    panelRef: mobileMenuRef,
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Solidroad-style Warm Sand Navbar with Inverted Corner Fillets */}
      <header data-landing-navbar className="fixed top-0 inset-x-0 z-50 flex justify-center pointer-events-none">
        {/* Full-width warm sand top strip running across viewport */}
        <div data-navbar-surface className="absolute top-0 inset-x-0 h-3 sm:h-3.5 bg-[#F6F1E9] pointer-events-none" />

        <div data-navbar-surface className="relative w-full max-w-6xl bg-[#F6F1E9] text-[#2B2118] rounded-b-[18px] sm:rounded-b-[24px] shadow-xl shadow-slate-950/20 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between pointer-events-auto">
          {/* Left Inverted Corner Ear (Seamless concave transition from top bar) */}
          <svg
            data-navbar-ear
            className="hidden lg:block absolute top-[14px] -left-5 w-5 h-5 fill-[#F6F1E9] pointer-events-none"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="M0,0 L20,0 L20,20 A 20 20 0 0,0 0,0 Z" />
          </svg>

          {/* Right Inverted Corner Ear (Seamless concave transition to top bar) */}
          <svg
            data-navbar-ear
            className="hidden lg:block absolute top-[14px] -right-5 w-5 h-5 fill-[#F6F1E9] pointer-events-none"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="M0,20 A 20 20 0 0,1 20,0 L0,0 Z" />
          </svg>

          {/* Desktop Left Nav - Perfectly sized and left-aligned */}
          <nav className="hidden lg:flex flex-1 items-center justify-start gap-5 xl:gap-6 text-[13px] font-medium text-slate-700">
            <a data-navbar-link href="#how-it-works" className="hover:text-slate-950 transition-colors whitespace-nowrap">
              How It Works
            </a>
            <a data-navbar-link href="#benefits" className="hover:text-slate-950 transition-colors whitespace-nowrap">
              Stakeholder Benefits
            </a>
            <Link
              data-navbar-link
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
              data-navbar-link
              href="/verify/DEMO-CARD-TOKEN-881"
              className="text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap"
            >
              Verify Card QR
            </Link>
            <Link
              data-navbar-link
              href="/signin"
              className="text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign in
            </Link>
            <LiquidGlassButton
              label="Register"
              link="/register/school"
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
        {mounted && mobileMenuOpen && createPortal(
          <div
            className="fixed inset-0 bg-black/55 z-[60] flex items-start justify-center p-4 sm:p-6 pointer-events-auto overflow-y-auto animate-in fade-in duration-150"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              ref={mobileMenuRef}
              tabIndex={-1}
              data-navbar-mobile-card
              className="bg-[#F6F1E9] text-[#2B2118] rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-[#D9CDB8] animate-in fade-in zoom-in-95 duration-200 mt-2 space-y-4 max-h-[calc(100dvh-2rem)] overflow-y-auto focus:outline-none"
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
                <Link
                  href="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-800 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  Sign in
                </Link>
                <LiquidGlassButton
                  label="Register"
                  link="/register/school"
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
          </div>,
          document.body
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
            <h1 className="font-sans font-semibold text-2xl sm:text-3xl md:text-[2rem] lg:text-[2.15rem] text-white tracking-[-0.025em] leading-[1.18] select-none text-left">
              From Student Records to<br />
              <span className="font-['Atavian',var(--font-sans),serif] font-normal italic text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-200 to-amber-200">
                Delivered ID Cards.
              </span>
            </h1>

            <p className="font-sans font-normal text-[15px] sm:text-base text-slate-300/90 leading-relaxed max-w-[360px] select-none text-left">
              Manage student information, approvals, card production and delivery — all through one connected platform.
            </p>

            {/* Hero CTA - Liquid Glass Try now button taking to sign in */}
            <div className="pt-1 sm:pt-2 pointer-events-auto">
              <LiquidGlassButton
                label="Try now"
                link="/signin"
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
