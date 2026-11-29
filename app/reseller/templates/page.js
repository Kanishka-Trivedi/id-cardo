"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Palette,
  Plus,
  Layers,
  Sparkles,
  QrCode,
  Share2,
  ExternalLink,
  Edit3,
} from "lucide-react";

export default function ResellerTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [activeTab, setActiveTab] = useState("my"); // "my", "shared"
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getTemplates().then((data) => {
      setTemplates(data);
      setIsLoading(false);
    });
  }, []);

  const myTemplates = templates.filter((t) => !t.isShared);
  const sharedTemplates = templates.filter((t) => t.isShared);

  return (
    <AppShell role="reseller">
      <PageContainer
        title="ID Card Template Studio & Library"
        subtitle="Design, publish, and manage physical CR80 and RFID smart card templates for client schools."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/portfolio"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Portfolio Showcase</span>
            </Link>

            <Link
              href="/reseller/templates/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Template</span>
            </Link>
          </div>
        }
      >
        {/* TABS HEADER */}
        <div className="flex items-center gap-4 border-b border-slate-200 mb-6 text-xs">
          <button
            onClick={() => setActiveTab("my")}
            className={`pb-3 font-bold transition-colors flex items-center gap-2 border-b-2 ${
              activeTab === "my"
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Palette className="w-4 h-4" />
            My Templates ({myTemplates.length})
          </button>

          <button
            onClick={() => setActiveTab("shared")}
            className={`pb-3 font-bold transition-colors flex items-center gap-2 border-b-2 ${
              activeTab === "shared"
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Share2 className="w-4 h-4" />
            Shared Network Templates ({sharedTemplates.length})
          </button>
        </div>

        {/* TEMPLATE GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeTab === "my" ? myTemplates : sharedTemplates).map((tpl) => {
            const isHorizontal = tpl.orientation === "horizontal";
            const isPublished = tpl.status === "published";

            return (
              <div
                key={tpl.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="p-4">
                  {/* CARD CANVAS PREVIEW (CR80 ASPECT RATIO) */}
                  <div
                    className={`relative mx-auto rounded-xl shadow-inner border border-slate-200 p-3 flex flex-col justify-between text-white overflow-hidden ${
                      isHorizontal ? "w-full aspect-[1.586/1]" : "w-48 aspect-[1/1.586]"
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${tpl.primaryColor}, ${tpl.primaryColor}dd)`,
                    }}
                  >
                    <div className="flex items-center justify-between border-b border-white/20 pb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[8px] font-black text-slate-900">
                          DPS
                        </div>
                        <span className="text-[9px] font-bold tracking-tight truncate">
                          DEMO INSTITUTION
                        </span>
                      </div>
                      <span className="text-[7px] font-mono bg-white/20 px-1 rounded">
                        CR80
                      </span>
                    </div>

                    <div className="flex items-center gap-3 my-auto">
                      <div className="w-12 h-16 bg-white/90 rounded border border-white shrink-0 flex items-center justify-center text-slate-400 text-[8px]">
                        Photo
                      </div>
                      <div className="space-y-0.5 text-[8px]">
                        <div className="font-bold text-[10px]">AARAV SHARMA</div>
                        <div>Class: 6 - A</div>
                        <div>Roll: 01</div>
                        <div>Blood: O+</div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-1 border-t border-white/20 text-[7px] text-white/80">
                      <span>Dynamic Security QR</span>
                      <span className="font-mono">ID CARDO SMART</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-400">
                        {tpl.id}
                      </span>
                      <StatusChip
                        status={isPublished ? "approved" : "pending"}
                        label={isPublished ? "Published" : "Draft"}
                      />
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 mt-1">
                      {tpl.name}
                    </h3>
                    <p className="text-slate-500 text-xs mt-0.5">{tpl.cardType}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Used for {tpl.usageCount} cards
                  </span>
                  <Link
                    href={`/reseller/templates/${tpl.id}/edit`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Open in Studio</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </AppShell>
  );
}
