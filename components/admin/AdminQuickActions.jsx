"use client";

import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Store, MapPin, Building2, ShieldCheck, Download, Sliders, ExternalLink, Activity } from "lucide-react";
import Link from "next/link";

export default function AdminQuickActions({ onSimulateTrigger, onInspectUnassigned }) {
  const actions = [
    {
      title: "Reseller Management",
      desc: "Register reseller, issue permanent ID, map service territories.",
      actionText: "+ Create Reseller",
      icon: Store,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      href: "/admin/resellers",
    },
    {
      title: "Territory Allocation",
      desc: "Simulate PIN code matching or configure district fallback rules.",
      actionText: "Run Simulator",
      icon: MapPin,
      color: "text-violet-600 bg-violet-50 border-violet-200",
      onClick: onSimulateTrigger,
    },
    {
      title: "Unassigned Queue",
      desc: "Review schools in uncovered areas for manual reseller allocation.",
      actionText: "Inspect Queue (2)",
      icon: Building2,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      onClick: onInspectUnassigned,
    },
    {
      title: "Platform Compliance",
      desc: "Export tamper-evident audit records and DPDP consent logs.",
      actionText: "Audit Export",
      icon: ShieldCheck,
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
      href: "/admin/audit",
    },
  ];

  return (
    <Card className="border-slate-200/90 bg-white">
      <Card.Header>
        <div className="flex items-center justify-between">
          <div>
            <Card.Title>Administrative Operations & Quick Actions</Card.Title>
            <Card.Description>Core governance workflows for platform operations engineers.</Card.Description>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-400 bg-slate-50 px-2 py-1 rounded">
            Level 1-3 Controls
          </span>
        </div>
      </Card.Header>

      <Card.Body className="p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
          {actions.map((act, i) => {
            const Icon = act.icon;
            const content = (
              <div className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between h-full group cursor-pointer">
                <div>
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 border ${act.color}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                    {act.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {act.desc}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-blue-600">
                  <span>{act.actionText}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
            );

            if (act.href) {
              return (
                <Link key={i} href={act.href}>
                  {content}
                </Link>
              );
            }

            return (
              <div key={i} onClick={act.onClick}>
                {content}
              </div>
            );
          })}
        </div>
      </Card.Body>
    </Card>
  );
}
