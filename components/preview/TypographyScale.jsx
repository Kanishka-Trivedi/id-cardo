"use client";

import React from "react";
import Card from "../ui/Card";

export default function TypographyScale() {
  const typeScales = [
    {
      level: "text-3xl",
      size: "30px / 36px",
      weight: "font-bold",
      useCase: "Dashboard overview hero numbers & key metrics",
      example: "2,450 Cards Active",
    },
    {
      level: "text-2xl",
      size: "24px / 32px",
      weight: "font-semibold",
      useCase: "Page headings on desktop",
      example: "Student Records & Identity Roster",
    },
    {
      level: "text-xl",
      size: "20px / 28px",
      weight: "font-semibold",
      useCase: "Section hero & mobile page headings",
      example: "Class: 6A Section B",
    },
    {
      level: "text-lg",
      size: "18px / 28px",
      weight: "font-semibold",
      useCase: "Card titles & modal headers",
      example: "Student Name: Riya Sharma",
    },
    {
      level: "text-base",
      size: "16px / 24px",
      weight: "font-normal",
      useCase: "Body descriptions & modal explanations",
      example: "Verified parent consent registered on 28 Nov 2026 via OTP verification.",
    },
    {
      level: "text-sm",
      size: "14px / 20px",
      weight: "font-normal / font-medium",
      useCase: "Table rows, form inputs, navigation items — Primary reading size",
      example: "Student Name: Riya Sharma · Class: 6A Section B · Roll #24",
    },
    {
      level: "text-xs",
      size: "12px / 16px",
      weight: "font-semibold uppercase tracking-wide",
      useCase: "Table headers, timestamps, badges, status chips & audit metadata",
      example: "ICR-2026-0914 · LAST UPDATED: 28 NOV 2026, 11:15 AM",
    },
  ];

  return (
    <Card className="overflow-hidden">
      <Card.Header>
        <Card.Title>2. Typography Scale Tokens (§2.2)</Card.Title>
        <Card.Description>
          Inter font family, structured across 7 functional scale levels with mandatory sample text.
        </Card.Description>
      </Card.Header>

      <Card.Body className="p-0 divide-y divide-slate-100">
        {typeScales.map((item, idx) => (
          <div key={idx} className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="w-full md:w-64 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                  {item.level}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {item.size}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1">{item.useCase}</div>
            </div>

            <div className="flex-1 overflow-hidden">
              <div className={`${item.level} ${item.weight} text-slate-900 truncate`}>
                {item.example}
              </div>
            </div>
          </div>
        ))}
      </Card.Body>
    </Card>
  );
}
