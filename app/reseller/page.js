"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Store,
  Building2,
  Share2,
  Palette,
  Layers,
  Package,
  Receipt,
  Truck,
  BarChart3,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
} from "lucide-react";

export default function ResellerOverviewPage() {
  const [stats, setStats] = useState(null);
  const [schools, setSchools] = useState([]);
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      resellerService.getOverviewStats(),
      resellerService.getAssignedSchools(),
      resellerService.getBatches(),
      resellerService.getOrders(),
    ]).then(([st, sc, bt, ord]) => {
      setStats(st);
      setSchools(sc);
      setBatches(bt);
      setOrders(ord);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Reseller Overview">
          <div className="p-8 text-center text-xs text-slate-500">
            Loading reseller operations telemetry...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Reseller Partner Command Center"
        subtitle="Manage assigned client schools across your exclusive territory, design card templates, generate production batches, and track manufacturing orders."
        badge={<RoleBadge role="reseller" />}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/templates"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-xs"
            >
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              <span>Template Studio</span>
            </Link>
            <Link
              href="/reseller/batches/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>+ New Batch Wizard</span>
            </Link>
          </div>
        }
      >
        {/* TERRITORY STATUS BANNER */}
        <div className="mb-6 p-4 bg-amber-50/70 border border-amber-200 rounded-xl shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                DEL
              </div>
              <div>
                <span className="font-bold text-amber-900 uppercase tracking-wider text-[11px] block">
                  Exclusive Territory Allocation (§2.2)
                </span>
                <span className="text-slate-700">
                  {stats?.territory} • Mapped to Reseller ID:{" "}
                  <strong className="font-mono text-slate-900">
                    ICR-RS-000001
                  </strong>
                </span>
              </div>
            </div>
            <StatusChip status="active" label="Territory Active (Primary)" />
          </div>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Assigned Schools
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {stats?.assignedSchools} Schools
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              8 in Delhi PIN territory
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Active Batches
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {stats?.activeBatches} Batches
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              In design & proof review
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Live Plant Orders
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">
              {stats?.liveOrders} Orders
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Under thermal printing / transit
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Settled Revenue YTD
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {stats?.revenueSettled}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Direct settlement payout
            </div>
          </div>
        </div>

        {/* QUICK SHORTCUTS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 text-xs">
          <Link
            href="/reseller/schools"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800">Assigned Schools</div>
              <div className="text-[10px] text-slate-400">View Client Portfolio</div>
            </div>
          </Link>

          <Link
            href="/reseller/groups"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800">Shared Data</div>
              <div className="text-[10px] text-slate-400">Scoped Student Data</div>
            </div>
          </Link>

          <Link
            href="/reseller/batches/new"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800">Batch Generator</div>
              <div className="text-[10px] text-slate-400">Wizard Studio</div>
            </div>
          </Link>

          <Link
            href="/reseller/tracking"
            className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800">BlueDart Logistics</div>
              <div className="text-[10px] text-slate-400">Live AWB Tracking</div>
            </div>
          </Link>
        </div>

        {/* TWO-COLUMN WORKFLOW SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ACTIVE CLIENT SCHOOLS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Assigned Schools in Territory
              </h3>
              <Link
                href="/reseller/schools"
                className="text-xs text-amber-700 font-bold hover:underline flex items-center gap-1"
              >
                <span>View All ({schools.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {schools.slice(0, 4).map((school) => (
                <div
                  key={school.id}
                  className="p-4 hover:bg-slate-50 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-slate-900">{school.name}</h4>
                    <span className="text-[11px] text-slate-500 font-mono">
                      UDISE: {school.udiseNumber} • PIN: {school.pinCode}
                    </span>
                    <div className="mt-1 flex gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600">
                        {school.totalStudents} Students
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold border border-blue-100">
                        {school.activeSharingGrants} Shared Grant(s)
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/reseller/schools/${school.id}`}
                    className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 shadow-2xs"
                  >
                    Open School
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE BATCHES & PROOFS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Active Card Batches & Proofs
              </h3>
              <Link
                href="/reseller/batches"
                className="text-xs text-amber-700 font-bold hover:underline flex items-center gap-1"
              >
                <span>View All ({batches.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {batches.map((batch) => {
                const isApproved = batch.status === "proof_approved";

                return (
                  <div
                    key={batch.id}
                    className="p-4 hover:bg-slate-50 flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {batch.batchName}
                        </span>
                        <StatusChip
                          status={isApproved ? "approved" : "pending"}
                          label={
                            isApproved
                              ? "School Approved"
                              : "Proof Review Pending"
                          }
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {batch.schoolName} • {batch.cardCount} Cards
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-1 truncate max-w-xs">
                        Hash: {batch.hashDigest}
                      </div>
                    </div>

                    <Link
                      href={`/reseller/batches/${batch.id}/proof`}
                      className="px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded shadow-2xs whitespace-nowrap"
                    >
                      Inspect Proof
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
