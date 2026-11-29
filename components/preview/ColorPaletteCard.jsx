"use client";

import React from "react";
import Card from "../ui/Card";

export default function ColorPaletteCard() {
  const brandColors = [
    { name: "Ink", hex: "#0F172A", tailwind: "slate-900", role: "Primary text & sidebar canvas", bg: "bg-slate-900", text: "text-white" },
    { name: "Surface", hex: "#F8FAFC", tailwind: "slate-50", role: "Page & content background", bg: "bg-slate-50 border border-slate-200", text: "text-slate-900" },
    { name: "White", hex: "#FFFFFF", tailwind: "white", role: "Cards, modals, tables", bg: "bg-white border border-slate-200", text: "text-slate-900" },
    { name: "Cardo Blue", hex: "#2563EB", tailwind: "blue-600", role: "Primary brand accent & CTAs", bg: "bg-blue-600", text: "text-white" },
    { name: "Blue Light", hex: "#EFF6FF", tailwind: "blue-50", role: "Hover & selected backgrounds", bg: "bg-blue-50 border border-blue-200", text: "text-blue-900" },
    { name: "Blue Mid", hex: "#DBEAFE", tailwind: "blue-100", role: "Information badges & borders", bg: "bg-blue-100 border border-blue-300", text: "text-blue-900" },
  ];

  const semanticColors = [
    { name: "Success", hex: "#16A34A / #DCFCE7", tailwind: "green-600 / green-100", role: "Approved, completed, active", bg: "bg-green-600", text: "text-white" },
    { name: "Warning", hex: "#D97706 / #FEF3C7", tailwind: "amber-600 / amber-100", role: "Pending review, attention", bg: "bg-amber-600", text: "text-white" },
    { name: "Danger", hex: "#DC2626 / #FEE2E2", tailwind: "red-600 / red-100", role: "Suspended, errors, destructive", bg: "bg-red-600", text: "text-white" },
    { name: "Info", hex: "#0891B2 / #CFFAFE", tailwind: "cyan-600 / cyan-100", role: "Operational, sync, notices", bg: "bg-cyan-600", text: "text-white" },
    { name: "Neutral", hex: "#64748B / #F1F5F9", tailwind: "slate-500 / slate-100", role: "Drafts, secondary tags", bg: "bg-slate-500", text: "text-white" },
  ];

  const roleAccentColors = [
    { role: "Platform Admin", hex: "#7C3AED", tailwind: "violet-600", desc: "Authority & platform-wide controls", bg: "bg-violet-600" },
    { role: "School Admin", hex: "#2563EB", tailwind: "blue-600", desc: "Institutional authority & data owner", bg: "bg-blue-600" },
    { role: "Teacher / Dept", hex: "#0891B2", tailwind: "cyan-600", desc: "Mobile-first classroom operations", bg: "bg-cyan-600" },
    { role: "Reseller Partner", hex: "#D97706", tailwind: "amber-600", desc: "Commercial studio & printing orders", bg: "bg-amber-600" },
    { role: "Plant Operator", hex: "#16A34A", tailwind: "green-600", desc: "Manufacturing & quality packaging", bg: "bg-emerald-600" },
  ];

  return (
    <Card className="overflow-hidden">
      <Card.Header>
        <Card.Title>1. Color Palette Tokens (§2.1)</Card.Title>
        <Card.Description>
          Three-tiered palette: Brand identity, semantic feedback tokens, and 4px role top-stripe accents.
        </Card.Description>
      </Card.Header>

      <Card.Body className="space-y-6">
        {/* Brand Palette */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Primary Brand Palette
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {brandColors.map((color) => (
              <div
                key={color.name}
                className="rounded-xl border border-slate-200/80 p-3 bg-white shadow-2xs flex flex-col justify-between"
              >
                <div className={`h-12 w-full rounded-lg ${color.bg} mb-2.5 flex items-end p-1.5`}>
                  <span className={`text-[10px] font-mono font-medium ${color.text} opacity-90`}>
                    {color.hex}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-900">{color.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">{color.tailwind}</div>
                  <div className="text-[10px] text-slate-500 mt-1 leading-tight">{color.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Semantic Colors */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Semantic Status Colors
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {semanticColors.map((color) => (
              <div
                key={color.name}
                className="rounded-xl border border-slate-200/80 p-3 bg-white shadow-2xs"
              >
                <div className={`h-10 w-full rounded-lg ${color.bg} mb-2 flex items-center justify-center`}>
                  <span className="text-xs font-semibold text-white tracking-wide">
                    {color.name}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-700 font-semibold">{color.hex}</div>
                <div className="text-[10px] font-mono text-slate-400">{color.tailwind}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{color.role}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Role Accent Colors */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Role Accent Colors (4px Top-Stripe §2.1)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {roleAccentColors.map((role) => (
              <div
                key={role.role}
                className="rounded-xl border border-slate-200/80 p-3 bg-white shadow-2xs overflow-hidden relative"
              >
                <div className={`h-1.5 w-full ${role.bg} absolute top-0 left-0 right-0`} />
                <div className="pt-1.5">
                  <div className="text-xs font-semibold text-slate-900">{role.role}</div>
                  <div className="text-[11px] font-mono text-slate-600 font-medium">{role.hex}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{role.tailwind}</div>
                  <div className="text-[10px] text-slate-500 mt-1 leading-tight">{role.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
