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
} from "@/components/ui/icons";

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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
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
                className={`p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                  preset === opt.id
                    ? "border-[#18181B] dark:border-[#F4F4F5] bg-[var(--bg-workspace)]"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="font-bold text-sm text-[var(--text-primary)] mb-1">
                  {opt.title}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {opt.desc}
                </div>
              </div>
            ))}
          </div>

          {/* CONFIGURATION FORM */}
          <form
            onSubmit={handleCreate}
            className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-2xs space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold text-[var(--text-primary)] pb-3">
              Template Specifications
            </h3>

            <div>
              <label className="block font-medium text-[var(--text-secondary)] mb-1">
                Template Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Modern School Senior RFID 2026-27"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Card Physical Medium
                </label>
                <select
                  value={cardType}
                  onChange={(e) => setCardType(e.target.value)}
                  className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)]"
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
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Theme Brand Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-9 p-0.5 border border-[var(--border-subtle)] rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full p-2 border border-[var(--border-subtle)] rounded-lg tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-2">
              <Link
                href="/reseller/templates"
                className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--bg-workspace)]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white rounded-lg font-bold inline-flex items-center gap-1.5 shadow-2xs"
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
