"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Building2,
  Share2,
  Layers,
  Receipt,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus,
} from "lucide-react";

function SchoolDetailContent() {
  const params = useParams();
  const schoolId = params?.schoolId || "SCH-DEL-001";

  const [school, setSchool] = useState(null);
  const [activeTab, setActiveTab] = useState("groups"); // "groups", "batches", "quotes"
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getSchoolById(schoolId).then((data) => {
      setSchool(data);
      setIsLoading(false);
    });
  }, [schoolId]);

  if (isLoading || !school) {
    return (
      <AppShell role="reseller">
        <PageContainer title="School Detail">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading school dossier...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title={school.name}
        subtitle={`UDISE: ${school.udiseNumber} • Board: ${school.board} • ${school.totalStudents} Students`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/schools"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Schools</span>
            </Link>

            <Link
              href={`/reseller/batches/new?school=${school.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Create Card Batch</span>
            </Link>
          </div>
        }
      >
        {/* HEADER INFORMATION CARD */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="text-slate-500 flex items-center gap-2">
              <span>Principal: <strong>{school.principalName}</strong></span>
              <span>•</span>
              <span>PIN: {school.pinCode}</span>
            </div>
            <div className="text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{school.address}</span>
            </div>
            <div className="text-slate-500 flex items-center gap-3 pt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {school.phone}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {school.email}
              </span>
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold text-center">
              {school.sharedGroups?.length || 0}
              <div className="text-[10px] text-blue-600 font-normal">Active Grants</div>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold text-center">
              {school.batches?.length || 0}
              <div className="text-[10px] text-amber-600 font-normal">Batches</div>
            </span>
          </div>
        </div>

        {/* TABS HEADER */}
        <div className="flex items-center gap-4 border-b border-slate-200 mb-6 text-xs">
          <button
            onClick={() => setActiveTab("groups")}
            className={`pb-3 font-bold transition-colors flex items-center gap-2 border-b-2 ${
              activeTab === "groups"
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Share2 className="w-4 h-4" />
            Shared Data Groups ({school.sharedGroups?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("batches")}
            className={`pb-3 font-bold transition-colors flex items-center gap-2 border-b-2 ${
              activeTab === "batches"
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Layers className="w-4 h-4" />
            Card Batches ({school.batches?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("quotes")}
            className={`pb-3 font-bold transition-colors flex items-center gap-2 border-b-2 ${
              activeTab === "quotes"
                ? "border-amber-600 text-amber-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Receipt className="w-4 h-4" />
            Quotations ({school.quotes?.length || 0})
          </button>
        </div>

        {/* TAB 1: SHARED GROUPS */}
        {activeTab === "groups" && (
          <div className="space-y-4">
            {school.sharedGroups?.map((group) => (
              <div
                key={group.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {group.name}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {group.id}
                    </span>
                    <StatusChip status="active" label="Grant Active" />
                  </div>

                  <div className="mt-2 text-slate-600">
                    Cohorts:{" "}
                    <strong>{group.cohorts?.join(", ")}</strong> •{" "}
                    {group.studentCount} Students
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
                    <span className="text-slate-400 mr-1">Permitted:</span>
                    {group.permittedFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2 text-[10px] text-amber-700 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Token Expires: {group.expiresAt}</span>
                  </div>
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/reseller/groups/${group.id}`}
                    className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Inspect Student Records</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {(!school.sharedGroups || school.sharedGroups.length === 0) && (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-xs">
                No active data sharing grants yet from {school.name}.
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BATCHES */}
        {activeTab === "batches" && (
          <div className="space-y-4">
            {school.batches?.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {b.batchName}
                    </span>
                    <StatusChip
                      status={
                        b.status === "proof_approved" ? "approved" : "pending"
                      }
                      label={
                        b.status === "proof_approved"
                          ? "Proof Approved"
                          : "Pending Proof Approval"
                      }
                    />
                  </div>
                  <div className="mt-1 text-slate-500">
                    {b.templateName} • {b.cardCount} Cards
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-400">
                    Hash: {b.hashDigest}
                  </div>
                </div>

                <Link
                  href={`/reseller/batches/${b.id}`}
                  className="px-3 py-1.5 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 font-semibold"
                >
                  View Batch
                </Link>
              </div>
            ))}

            {(!school.batches || school.batches.length === 0) && (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-xs">
                No batches created for this school yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: QUOTES */}
        {activeTab === "quotes" && (
          <div className="space-y-4">
            {school.quotes?.map((q) => (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-xs space-y-2"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-slate-400 text-[10px]">
                      {q.id}
                    </span>
                    <h4 className="font-bold text-slate-900">{q.title}</h4>
                    <span className="text-slate-500">
                      Quantity: {q.cardQuantity} Sets
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-slate-900">
                      {q.grandTotal}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Incl. 18% GST
                    </span>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded text-[11px] text-slate-600">
                  {q.directInvoicingNotice}
                </div>
              </div>
            ))}
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerSchoolDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500">
          Loading school dossier...
        </div>
      }
    >
      <SchoolDetailContent />
    </React.Suspense>
  );
}
