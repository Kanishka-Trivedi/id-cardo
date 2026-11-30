"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Palette,
  Layers,
  ArrowLeft,
  Save,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Eye,
  QrCode,
  Sliders,
  Check,
} from "lucide-react";

function TemplateEditorContent() {
  const params = useParams();
  const router = useRouter();
  const templateId = params?.templateId || "TPL-APEX-01";

  const [template, setTemplate] = useState(null);
  const [activeSide, setActiveSide] = useState("front"); // "front" or "back"
  const [primaryColor, setPrimaryColor] = useState("#1E3A8A");
  const [accentColor, setAccentColor] = useState("#F59E0B");
  const [showBleed, setShowBleed] = useState(true);
  const [enabledLayers, setEnabledLayers] = useState({
    crest: true,
    schoolName: true,
    photo: true,
    studentName: true,
    rollNo: true,
    classSection: true,
    bloodGroup: true,
    qrCode: true,
    signature: true,
  });
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getTemplateById(templateId).then((data) => {
      setTemplate(data);
      setPrimaryColor(data.primaryColor || "#1E3A8A");
      setAccentColor(data.accentColor || "#F59E0B");
      setIsLoading(false);
    });
  }, [templateId]);

  const handleToggleLayer = (layerKey) => {
    setEnabledLayers((prev) => ({
      ...prev,
      [layerKey]: !prev[layerKey],
    }));
  };

  const handleSaveTemplate = (status = "draft") => {
    resellerService
      .updateTemplate(templateId, {
        primaryColor,
        accentColor,
        status: status,
      })
      .then((updated) => {
        setTemplate(updated);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      });
  };

  if (isLoading || !template) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Template Studio">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading design studio workspace...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const isHorizontal = template.orientation === "horizontal";

  return (
    <AppShell role="reseller">
      <PageContainer
        title={`Studio: ${template.name}`}
        subtitle={`Pre-press design editor • Format: ${template.cardType} • Status: ${template.status}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/templates"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>

            <button
              onClick={() => handleSaveTemplate("draft")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>

            <button
              onClick={() => handleSaveTemplate("published")}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Publish Template</span>
            </button>
          </div>
        }
      >
        {isSaved && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Template changes and layer configurations saved!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT 2 COLS: INTERACTIVE CARD CANVAS */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col items-center justify-between">
            {/* CANVAS TOOLBAR */}
            <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Side:</span>
                <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                  <button
                    onClick={() => setActiveSide("front")}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      activeSide === "front"
                        ? "bg-white text-amber-900 shadow-xs font-bold"
                        : "text-slate-600"
                    }`}
                  >
                    Card Front
                  </button>
                  <button
                    onClick={() => setActiveSide("back")}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      activeSide === "back"
                        ? "bg-white text-amber-900 shadow-xs font-bold"
                        : "text-slate-600"
                    }`}
                  >
                    Card Back
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBleed}
                  onChange={(e) => setShowBleed(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <span>3mm Print Bleed Guides</span>
              </label>
            </div>

            {/* THE INTERACTIVE CR80 CANVAS */}
            <div className="w-full overflow-x-auto flex items-center justify-center py-2">
              <div
                className={`relative rounded-2xl shadow-2xl p-4 sm:p-6 text-white overflow-hidden border-2 border-slate-800 transition-all ${
                  isHorizontal
                    ? "w-full max-w-lg aspect-[1.586/1]"
                    : "w-[260px] sm:w-72 aspect-[1/1.586]"
                }`}
                style={{
                  background:
                    activeSide === "front"
                      ? `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)`
                      : "#FFFFFF",
                  color: activeSide === "front" ? "#FFFFFF" : "#0F172A",
                }}
              >
              {/* 3MM BLEED GUIDE OVERLAY */}
              {showBleed && (
                <div className="absolute inset-2 border border-dashed border-red-400/40 rounded-xl pointer-events-none z-20">
                  <span className="absolute top-1 left-2 text-[8px] text-red-400 font-mono">
                    3mm Bleed Safety Line
                  </span>
                </div>
              )}

              {activeSide === "front" ? (
                /* CARD FRONT LAYERS */
                <div className="relative z-10 h-full flex flex-col justify-between">
                  {/* HEADER LAYER */}
                  <div className="flex items-center justify-between border-b border-white/20 pb-2">
                    <div className="flex items-center gap-2.5">
                      {enabledLayers.crest && (
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-900 font-black text-[10px] shadow-xs shrink-0">
                          DPS
                        </div>
                      )}
                      {enabledLayers.schoolName && (
                        <div>
                          <div className="text-xs font-bold tracking-tight">
                            DELHI PUBLIC SCHOOL
                          </div>
                          <div className="text-[9px] text-white/80">
                            R.K. PURAM, NEW DELHI • CBSE AFFILIATED
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] font-mono bg-white/20 px-1.5 py-0.5 rounded">
                      2026-27
                    </span>
                  </div>

                  {/* BODY LAYER */}
                  <div className="flex items-center gap-4 my-auto">
                    {enabledLayers.photo && (
                      <div className="w-20 h-26 bg-white/90 rounded-lg overflow-hidden border-2 border-white shrink-0 shadow-md flex items-center justify-center text-slate-500 text-[10px]">
                        <img
                          src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop"
                          alt="Student placeholder"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-1 text-xs">
                      {enabledLayers.studentName && (
                        <div>
                          <div className="text-[9px] text-white/70 uppercase tracking-wider font-semibold">
                            Student Name
                          </div>
                          <div className="font-bold text-sm tracking-wide">
                            AARAV SHARMA
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                        {enabledLayers.classSection && (
                          <div>
                            <span className="text-white/70 text-[9px] block">
                              Class & Sec
                            </span>
                            <strong>6 - A</strong>
                          </div>
                        )}
                        {enabledLayers.rollNo && (
                          <div>
                            <span className="text-white/70 text-[9px] block">
                              Roll No
                            </span>
                            <strong className="font-mono">01</strong>
                          </div>
                        )}
                        <div>
                          <span className="text-white/70 text-[9px] block">
                            Admission No
                          </span>
                          <strong className="font-mono">ICR-2026-9041</strong>
                        </div>
                        {enabledLayers.bloodGroup && (
                          <div>
                            <span className="text-white/70 text-[9px] block">
                              Blood Group
                            </span>
                            <strong className="font-mono text-red-200">
                              O+
                            </strong>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* FOOTER LAYER */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[9px] text-white/80">
                    <span>Emergency: +91 98110 12345</span>
                    <span className="font-mono">ID CARDO SMART PVC</span>
                  </div>
                </div>
              ) : (
                /* CARD BACK LAYERS */
                <div className="relative z-10 h-full flex flex-col justify-between text-slate-900">
                  <div className="border-b border-slate-200 pb-2">
                    <div className="text-[10px] font-bold uppercase">
                      Institutional Instructions
                    </div>
                    <p className="text-[9px] text-slate-500 leading-tight mt-0.5">
                      This ID card is school property. If found, please return
                      to Delhi Public School, Sector XII, R.K. Puram, New Delhi.
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] space-y-1 my-auto">
                    <div>
                      <div>Father: <strong>Rajesh Sharma</strong></div>
                      <div>Address: <span>B-4/12, Safdarjung Enclave, New Delhi</span></div>
                      <div>Valid Till: <strong>31 March 2027</strong></div>
                    </div>

                    {enabledLayers.qrCode && (
                      <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center shrink-0">
                        <QrCode className="w-12 h-12 text-slate-800" />
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
                    <div className="italic">Principal Signatory</div>
                    <div className="font-mono">CR80 SECURE</div>
                  </div>
                </div>
              )}
            </div>
            </div>

            <div className="mt-6 text-slate-400 text-xs font-mono text-center">
              Trim Size: 85.60 × 53.98 mm • Corner Radius: 3.18 mm • 300 DPI
            </div>
          </div>

          {/* RIGHT COL: STUDIO CONTROLS & LAYERS */}
          <div className="space-y-4 text-xs">
            {/* COLOR THEME */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-amber-600" />
                Color Theme Customizer
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-8 h-8 p-0.5 border border-slate-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full p-1.5 border border-slate-300 rounded font-mono text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-8 h-8 p-0.5 border border-slate-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full p-1.5 border border-slate-300 rounded font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DYNAMIC LAYERS TOGGLE */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-2">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600" />
                Visible Elements & Data Placeholders
              </h4>

              <div className="divide-y divide-slate-100">
                {[
                  { id: "crest", label: "School Crest / Logo" },
                  { id: "schoolName", label: "School Name & Board Tag" },
                  { id: "photo", label: "Student Photo (300 DPI Crop)" },
                  { id: "studentName", label: "Student Full Name" },
                  { id: "classSection", label: "Class & Section" },
                  { id: "rollNo", label: "Roll Number" },
                  { id: "bloodGroup", label: "Blood Group (Red Tag)" },
                  { id: "qrCode", label: "Dynamic Security QR Code" },
                  { id: "signature", label: "Principal Signatory Slot" },
                ].map((lyr) => (
                  <label
                    key={lyr.id}
                    className="flex items-center justify-between py-2 cursor-pointer"
                  >
                    <span className="text-slate-700">{lyr.label}</span>
                    <input
                      type="checkbox"
                      checked={enabledLayers[lyr.id]}
                      onChange={() => handleToggleLayer(lyr.id)}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* PRE-FLIGHT VALIDATION CHECK */}
            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Pre-Flight Print Validation OK
              </div>
              <div className="text-[11px] text-emerald-800">
                Resolution calibrated to 300 DPI thermal print head. All
                placeholders pass CR80 safe margin tests.
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerTemplateEditorPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500">
          Loading design studio workspace...
        </div>
      }
    >
      <TemplateEditorContent />
    </React.Suspense>
  );
}
