"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import resellerService from "@/services/resellerService";
import {
  Palette,
  ArrowLeft,
  Sparkles,
  CreditCard,
  Layers,
  ArrowRight,
} from "lucide-react";

export default function CreateTemplatePage() {
  const router = useRouter();

  const [preset, setPreset] = useState("horizontal");
  const [templateName, setTemplateName] = useState("");
  const [cardType, setCardType] = useState("CR80 PVC (85.60 × 53.98 mm)");
  const [primaryColor, setPrimaryColor] = useState("#1E3A8A");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!templateName) return;

    setIsSubmitting(true);
    resellerService
      .createTemplate({
        name: templateName,
        orientation: preset === "vertical" ? "vertical" : "horizontal",
        cardType: cardType,
        primaryColor: primaryColor,
        accentColor: "#F59E0B",
      })
      .then((created) => {
        router.push(`/reseller/templates/${created.id}/edit`);
      });
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Create New Card Template"
        subtitle="Choose a standardized layout preset or start with a custom blank pre-press canvas."
        actions={
          <Link
            href="/reseller/templates"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </Link>
        }
      >
        <div className="max-w-2xl mx-auto space-y-6">
          {/* PRESET PICKER */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                id: "horizontal",
                title: "Horizontal CR80",
                desc: "Standard landscape card layout with top banner and side photo.",
              },
              {
                id: "vertical",
                title: "Vertical RFID Smart",
                desc: "Modern portrait layout optimized for contactless tap & go.",
              },
              {
                id: "blank",
                title: "Blank Canvas",
                desc: "Start with a clean 300 DPI CMYK template canvas.",
              },
            ].map((opt) => (
              <div
                key={opt.id}
                onClick={() => setPreset(opt.id)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  preset === opt.id
                    ? "border-amber-500 bg-amber-50/40 shadow-xs ring-2 ring-amber-100"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="font-bold text-sm text-slate-900 mb-1">
                  {opt.title}
                </div>
                <div className="text-[11px] text-slate-500 leading-relaxed">
                  {opt.desc}
                </div>
              </div>
            ))}
          </div>

          {/* CONFIGURATION FORM */}
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-3">
              Template Specifications
            </h3>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Template Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Modern School Senior RFID 2026-27"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Card Physical Medium
                </label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="CR80 PVC (85.60 × 53.98 mm)">
                    CR80 Solid-Core PVC (85.60 × 53.98 mm)
                  </option>
                  <option value="CR80 Smart Card with MIFARE 1K">
                    CR80 Contactless Smart Card (MIFARE 1K)
                  </option>
                  <option value="Biodegradable Eco-Composite">
                    Biodegradable Eco-Composite PLA
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Theme Brand Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-9 p-0.5 border border-slate-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
              <Link
                href="/reseller/templates"
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <span>Open in Studio Editor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </PageContainer>
    </AppShell>
  );
}
