"use client";

import React, { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import {
  Sparkles,
  ShieldCheck,
  Eye,
  Copy,
  ExternalLink,
  Layers,
  Filter,
  CheckCircle2,
  Lock,
  ArrowRight,
  Palette,
  QrCode,
  Wifi,
  Share2,
} from "@/components/ui/icons";

// Synthetic demo cards for portfolio presentation (DPDP Act compliant - no live student records)
const PORTFOLIO_SAMPLES = [
  {
    id: "SAMP-01",
    title: "Vedic International Academy - Platinum Horizontal",
    category: "Public School",
    cardType: "CR80 PVC (85.60 × 53.98 mm)",
    orientation: "horizontal",
    primaryColor: "from-blue-900 to-indigo-950",
    accentColor: "bg-amber-400",
    features: ["Dynamic Encrypted QR", "Anti-Scratch Lamination", "Microtext Security Border"],
    chipType: "Barcode / QR Only",
    demoStudent: {
      name: "Aaditya Vikram Verma",
      grade: "Grade 11 - Science",
      admNo: "VIA-2026-8801",
      blood: "O+",
      dob: "14/05/2009",
      photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=400&fit=crop",
    },
    schoolName: "VEDIC INTERNATIONAL ACADEMY",
    schoolSubtitle: "Affiliated to CBSE, New Delhi • Estd. 1994",
    designedBy: "Apex ID Solutions",
    views: 342,
  },
  {
    id: "SAMP-02",
    title: "Apex Institute of Technology - Vertical Smart RFID",
    category: "Smart Campus",
    cardType: "CR80 Contactless Smart Card",
    orientation: "vertical",
    primaryColor: "from-slate-900 to-cyan-950",
    accentColor: "bg-cyan-400",
    features: ["MIFARE Classic 1K RFID", "Turnstile Gate Access", "Library / Cafeteria Wallet"],
    chipType: "13.56 MHz RFID",
    demoStudent: {
      name: "Rhea Ananya Sen",
      grade: "B.Tech Computer Engineering",
      admNo: "AIT-2026-CS042",
      blood: "B+",
      dob: "02/11/2004",
      photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=400&fit=crop",
    },
    schoolName: "APEX INSTITUTE OF TECH",
    schoolSubtitle: "Autonomous Engineering Campus • NAAC A++",
    designedBy: "Apex ID Solutions",
    views: 512,
  },
  {
    id: "SAMP-03",
    title: "St. Xavier's Heritage Senior Secondary - Maroon Classic",
    category: "Heritage",
    cardType: "Composite PETG Long-Life Card",
    orientation: "horizontal",
    primaryColor: "from-rose-950 to-red-900",
    accentColor: "bg-yellow-400",
    features: ["Metallic Foil Hot-Stamping", "High-Coercivity Magnetic Stripe", "UV Fluorescent Seal"],
    chipType: "Dual Magstripe + QR",
    demoStudent: {
      name: "Kabir Dev Mukherjee",
      grade: "Class 8-B",
      admNo: "SXH-2026-1049",
      blood: "AB+",
      dob: "19/08/2012",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop",
    },
    schoolName: "ST. XAVIER'S HERITAGE SCHOOL",
    schoolSubtitle: "Excellence in Education Since 1968",
    designedBy: "Apex ID Solutions",
    views: 289,
  },
  {
    id: "SAMP-04",
    title: "Bloomfield Montessori & Kindergarten - Cheerful ID",
    category: "Junior / Primary",
    cardType: "Soft Edge CR80 Biodegradable PVC",
    orientation: "vertical",
    primaryColor: "from-emerald-900 to-teal-950",
    accentColor: "bg-emerald-400",
    features: ["Guardian Emergency QR", "Color Coded Bus Route", "Non-Toxic Rounded Edges"],
    chipType: "Guardian Quick-Scan NFC",
    demoStudent: {
      name: "Ananya Tanya Iyer",
      grade: "Kindergarten - Sunflower",
      admNo: "BMK-2026-0312",
      blood: "A+",
      dob: "08/03/2021",
      photo: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop",
    },
    schoolName: "BLOOMFIELD MONTESSORI",
    schoolSubtitle: "Early Childhood Excellence Campus",
    designedBy: "Apex ID Solutions",
    views: 198,
  },
];

export default function ResellerPortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [previewSample, setPreviewSample] = useState(null);
  const [clientViewMode, setClientViewMode] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const categories = [
    { id: "all", label: "All Designs" },
    { id: "Public School", label: "CBSE / ICSE Schools" },
    { id: "Smart Campus", label: "RFID & Smart Campuses" },
    { id: "Heritage", label: "Heritage & Prestigious" },
    { id: "Junior / Primary", label: "Kindergarten & Primary" },
  ];

  const filteredSamples =
    selectedCategory === "all"
      ? PORTFOLIO_SAMPLES
      : PORTFOLIO_SAMPLES.filter((s) => s.category === selectedCategory);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2500);
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Design Portfolio Showcase"
        subtitle="Curated synthetic identity card designs for demonstration to prospective client schools (DPDP-compliant)"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setClientViewMode(!clientViewMode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                clientViewMode
                  ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white border-transparent shadow-2xs"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {clientViewMode ? "Viewing as School Client" : "Preview as Client"}
            </button>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              {copyFeedback ? "Link Copied!" : "Share Showcase"}
            </button>
            <Link
              href="/reseller/templates/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
            >
              <Palette className="w-3.5 h-3.5" />
              New Design
            </Link>
          </div>
        }
      >
        {/* Client View Simulation Banner if Active */}
        {clientViewMode && (
          <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Client Pitch Mode Active: Partner branding and sample order CTAs highlighted.</span>
            </div>
            <button
              onClick={() => setClientViewMode(false)}
              className="text-amber-400 hover:underline text-xs"
            >
              Exit Pitch Mode
            </button>
          </div>
        )}

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? "bg-slate-900 text-white font-semibold shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Portfolio Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSamples.map((card) => (
            <div
              key={card.id}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-2xs hover:shadow-2xs transition-colors flex flex-col justify-between"
            >
              {/* Header Info */}
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{card.title}</span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 font-medium rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                      {card.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{card.cardType}</p>
                </div>
                <button
                  onClick={() => setPreviewSample(card)}
                  className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
                  title="Full Card Inspection"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>

              {/* Visual Card Canvas Rendering */}
              <div className="p-6 bg-[var(--bg-workspace)] flex items-center justify-center">
                {card.orientation === "horizontal" ? (
                  // Horizontal CR80 Card Preview
                  <div
                    className={`w-[320px] h-[200px] rounded-xl bg-gradient-to-br ${card.primaryColor} text-white p-4 shadow-lg flex flex-col justify-between relative overflow-hidden border border-white/20`}
                  >
                    {/* Top Stripe Accent */}
                    <div className={`absolute top-0 left-0 right-0 h-1.5 ${card.accentColor}`} />

                    {/* School Header */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-card)]/20 backdrop-blur-md flex items-center justify-center text-[10px] font-bold border border-white/30">
                        VIA
                      </div>
                      <div className="leading-tight">
                        <div className="text-[11px] font-bold tracking-wide">{card.schoolName}</div>
                        <div className="text-[8px] text-white/70">{card.schoolSubtitle}</div>
                      </div>
                    </div>

                    {/* Student Identity Block */}
                    <div className="flex items-center gap-3 my-auto">
                      <img
                        src={card.demoStudent.photo}
                        alt="Demo Photo"
                        className="w-14 h-16 rounded-md object-cover border-2 border-white/40 shadow-2xs"
                      />
                      <div className="text-left space-y-0.5">
                        <div className="text-[12px] font-bold text-amber-200 tracking-tight">
                          {card.demoStudent.name}
                        </div>
                        <div className="text-[10px] text-white/90 font-medium">
                          {card.demoStudent.grade}
                        </div>
                        <div className="text-[9px] text-white/70">
                          Adm No: <span className="tabular-nums text-white">{card.demoStudent.admNo}</span>
                        </div>
                        <div className="text-[8px] text-white/70">
                          Blood: <span className="font-semibold text-rose-300">{card.demoStudent.blood}</span> • DOB: {card.demoStudent.dob}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Security Row */}
                    <div className="flex items-center justify-between text-[8px] text-white/70 pt-1 border-t border-white/10">
                      <div className="flex items-center gap-1">
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-300" />
                        <span>SYNTHETIC DEMO SAMPLE</span>
                      </div>
                      <div className="flex items-center gap-1 bg-[var(--bg-card)]/10 px-1.5 py-0.5 rounded">
                        <QrCode className="w-2.5 h-2.5" />
                        <span>SECURE-QR</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Vertical Smart Card Preview
                  <div
                    className={`w-[200px] h-[300px] rounded-xl bg-gradient-to-b ${card.primaryColor} text-white p-4 shadow-lg flex flex-col justify-between items-center text-center relative overflow-hidden border border-white/20`}
                  >
                    {/* Top Accent */}
                    <div className={`absolute top-0 left-0 right-0 h-1.5 ${card.accentColor}`} />

                    {/* School Header */}
                    <div>
                      <div className="w-10 h-10 mx-auto rounded-full bg-[var(--bg-card)]/20 backdrop-blur-md flex items-center justify-center text-xs font-bold border border-white/30 mb-1">
                        AIT
                      </div>
                      <div className="text-[10px] font-bold tracking-tight">{card.schoolName}</div>
                      <div className="text-[7px] text-white/70">{card.schoolSubtitle}</div>
                    </div>

                    {/* Student Photo */}
                    <img
                      src={card.demoStudent.photo}
                      alt="Demo Photo"
                      className="w-16 h-20 rounded-md object-cover border-2 border-white/40 shadow-2xs my-1"
                    />

                    {/* Student Details */}
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-cyan-200">
                        {card.demoStudent.name}
                      </div>
                      <div className="text-[9px] text-white/90 font-medium">
                        {card.demoStudent.grade}
                      </div>
                      <div className="text-[8px] text-white/70">
                        ID: <span className="tabular-nums text-white">{card.demoStudent.admNo}</span>
                      </div>
                    </div>

                    {/* RFID Chip Indicator */}
                    <div className="w-full pt-1.5 border-t border-white/10 flex items-center justify-between text-[7px] text-white/70">
                      <div className="flex items-center gap-0.5">
                        <Wifi className="w-2.5 h-2.5 text-cyan-300" />
                        <span>MIFARE 1K</span>
                      </div>
                      <div className="text-amber-300 font-semibold">VALID 2026-27</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Specification & Features Footer */}
              <div className="p-4 bg-[var(--bg-card)] border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {card.features.map((feat, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded-md"
                    >
                      {feat}
                    </span>
                  ))}
                  <span className="text-[10px] font-medium px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded-md">
                    {card.chipType}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-[var(--text-muted)] font-medium">
                    Studio Template: <span className="text-[var(--text-primary)] font-semibold">{card.orientation === "horizontal" ? "CR80 Standard" : "Smart Vertical"}</span>
                  </span>
                  <Link
                    href={`/reseller/templates/new?base=${card.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Use as Base</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Card Inspection Dialog */}
        {previewSample && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--bg-card)] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[var(--border-subtle)] space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{previewSample.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{previewSample.cardType}</p>
                </div>
                <button
                  onClick={() => setPreviewSample(null)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs text-[var(--text-secondary)]">
                <div className="p-3 bg-[var(--bg-workspace)] rounded-xl space-y-2">
                  <div className="font-semibold text-[var(--text-primary)]">Pre-Press Specifications:</div>
                  <div className="grid grid-cols-2 gap-2 text-[var(--text-secondary)]">
                    <div>Card Stock: <span className="font-semibold text-[var(--text-primary)]">Solid Core CR80</span></div>
                    <div>Dimensions: <span className="font-semibold text-[var(--text-primary)]">85.6 × 53.98 mm</span></div>
                    <div>Print Resolution: <span className="font-semibold text-[var(--text-primary)]">300 DPI Dye-Sub</span></div>
                    <div>Bleed Margin: <span className="font-semibold text-[var(--text-primary)]">3.0 mm Outer</span></div>
                  </div>
                </div>

                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">Direct Invoicing</span>
                  <p className="text-[var(--text-muted)] mt-1">
                    Card manufacturing is billed directly to the school by ID Cardo at ₹45/card base. You invoice the school directly for customized lanyards, holders, and RFID programming.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setPreviewSample(null)}
                  className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href="/reseller/templates/new"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] rounded-lg shadow-2xs"
                >
                  Open in Studio
                </Link>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
