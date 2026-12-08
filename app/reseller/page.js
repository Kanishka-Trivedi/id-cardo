"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import resellerService from "@/services/resellerService";
import { Palette, Layers, ChevronRight, AlertCircle } from "@/components/ui/icons";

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
        <PageContainer title="Reseller Operations">
          <div className="py-10 text-center text-xs text-[var(--text-muted)]">
            Loading partner workspace...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const clarificationOrder = orders.find((o) => o.stage === "clarification");

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Reseller Operations"
        subtitle={stats?.territory || "Delhi Central & South PINs"}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/reseller/templates">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Palette className="w-3.5 h-3.5" />}
              >
                Template Studio
              </Button>
            </Link>
            <Link href="/reseller/batches/new">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Layers className="w-3.5 h-3.5" />}
              >
                New Batch
              </Button>
            </Link>
          </div>
        }
      >
        <div className="space-y-5">
          {clarificationOrder && (
            <div className="px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                <span>
                  Pre-press clarification required on {clarificationOrder.id} ({clarificationOrder.schoolName})
                </span>
              </div>
              <Link
                href={`/reseller/orders/${clarificationOrder.id}`}
                className="font-medium text-[var(--text-primary)] hover:underline shrink-0"
              >
                Resolve →
              </Link>
            </div>
          )}

          {/* Compact Partner Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 px-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Assigned Schools</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.assignedSchools || schools.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Active Batches</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {batches.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Live Orders</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {orders.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Settled YTD</div>
              <div className="text-lg font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                {stats?.revenueSettled || "₹4,15,125"}
              </div>
            </div>
          </div>

          {/* Card Batches & Proof Approvals */}
          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Batches & Proof Approvals
              </h2>
              <Link
                href="/reseller/batches"
                className="text-xs font-medium text-[var(--text-primary)] hover:underline"
              >
                All batches →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="px-4 py-2.5">Batch</th>
                    <th className="px-4 py-2.5">School</th>
                    <th className="px-4 py-2.5">Cards</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 w-24 text-right">Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {batches.map((batch) => {
                    const isApproved = batch.status === "proof_approved";
                    return (
                      <tr
                        key={batch.id}
                        className="hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                          {batch.batchName}
                        </td>
                        <td className="px-4 py-3 text-[var(--text-muted)]">
                          {batch.schoolName}
                        </td>
                        <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums">
                          {batch.cardCount}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              isApproved ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isApproved ? "bg-emerald-600" : "bg-amber-500"
                              }`}
                            />
                            <span>
                              {isApproved ? "Approved" : "Pending Proof"}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link
                            href={`/reseller/batches/${batch.id}/proof`}
                            className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] hover:underline"
                          >
                            <span>Inspect</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Clean Borderless Client Schools List */}
          <section className="pt-1 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium text-[var(--text-muted)]">
                Assigned Client Schools
              </h2>
              <Link
                href="/reseller/schools"
                className="text-xs font-medium text-[var(--text-primary)] hover:underline"
              >
                All schools →
              </Link>
            </div>
            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {schools.map((school) => (
                <Link
                  key={school.id}
                  href={`/reseller/schools/${school.id}`}
                  className="py-2.5 flex items-center justify-between gap-4 text-xs hover:bg-[var(--bg-hover)] px-1 transition-colors"
                >
                  <div>
                    <span className="font-medium text-[var(--text-primary)]">
                      {school.name}
                    </span>
                    <span className="text-[var(--text-muted)] ml-2">
                      PIN {school.pinCode} · {school.totalStudents} students
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                    {school.activeSharingGrants} active grant
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </PageContainer>
    </AppShell>
  );
}
