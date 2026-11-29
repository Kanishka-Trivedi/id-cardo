"use client";

import React from "react";
import Card from "../ui/Card";

export default function SpacingGrid() {
  const spacingTokens = [
    { label: "Micro gap", px: 4, tw: "gap-1 / p-1", role: "Icon-to-label, badge padding", width: "w-1" },
    { label: "Tight gap", px: 8, tw: "gap-2 / p-2", role: "Form field internal padding, icon button padding", width: "w-2" },
    { label: "Normal gap", px: 12, tw: "gap-3 / p-3", role: "Between form fields, table cell gap", width: "w-3" },
    { label: "Section gap", px: 16, tw: "gap-4 / p-4", role: "Between card sections, modal padding", width: "w-4" },
    { label: "Module gap", px: 24, tw: "gap-6 / p-6", role: "Standard card padding, between stacked cards", width: "w-6" },
    { label: "Page gap", px: 32, tw: "gap-8 / p-8", role: "Between major page sections, container gutters", width: "w-8" },
    { label: "Layout gap", px: 48, tw: "gap-12 / p-12", role: "Sidebar-to-content distance on wide screens", width: "w-12" },
  ];

  return (
    <Card className="overflow-hidden">
      <Card.Header>
        <Card.Title>3. Spacing Grid & Rhythm Ruler (§2.3)</Card.Title>
        <Card.Description>
          Multiples of 4px locking rhythm across micro gaps, form fields, cards, and page layout.
        </Card.Description>
      </Card.Header>

      <Card.Body className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {spacingTokens.map((token, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-900">{token.label}</span>
                  <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    {token.px}px
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-500">{token.tw}</div>
                <div className="text-[10px] text-slate-400 mt-1">{token.role}</div>
              </div>

              {/* Visual Bar Indicator */}
              <div className="mt-3 pt-2 border-t border-slate-200/60">
                <div className="h-2 rounded bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded"
                    style={{ width: `${Math.min(100, (token.px / 48) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}
