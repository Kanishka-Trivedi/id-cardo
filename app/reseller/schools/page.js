"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Building2,
  Search,
  Share2,
  Layers,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
} from "@/components/ui/icons";

export default function ResellerAssignedSchoolsPage() {
  const [schools, setSchools] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getAssignedSchools({ search: searchQuery }).then((data) => {
      setSchools(data);
      setIsLoading(false);
    });
  }, [searchQuery]);

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Assigned Client Schools"
        subtitle="Educational institutions allocated to your business territory by ID Cardo Platform Admin."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/batches/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Create Card Batch</span>
            </Link>
          </div>
        }
      >
        {/* SEARCH & FILTERS */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-5 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search school by name, UDISE, or principal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
          </div>

          <span className="text-xs text-[var(--text-muted)]">
            Total Allocated: <strong>{schools.length} Schools</strong> in Delhi
            Central/South PINs
          </span>
        </div>

        {/* SCHOOLS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schools.map((school) => {
            const hasGrants = school.activeSharingGrants > 0;

            return (
              <div
                key={school.id}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs flex flex-col justify-between hover:border-[var(--text-muted)]/60 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="tabular-nums text-[10px] text-[var(--text-muted)]">
                        UDISE: {school.udiseNumber} • PIN: {school.pinCode}
                      </span>
                      <h3 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                        {school.name}
                      </h3>
                    </div>
                    <StatusChip
                      status={hasGrants ? "active" : "pending"}
                      label={hasGrants ? "Data Shared" : "Pending Grants"}
                    />
                  </div>

                  <div className="mt-3 text-xs text-[var(--text-secondary)] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--text-muted)]">Head of Institution:</span>
                      <strong>{school.principalName}</strong>
                    </div>
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="truncate">{school.address}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[var(--text-muted)] text-[11px] pt-1">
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

                  <div className="mt-4 pt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-medium">
                      {school.totalStudents} Students
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-semibold border border-[var(--border-subtle)]">
                      {school.activeSharingGrants} Active Shared Groups
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-medium border border-[var(--border-subtle)]">
                      {school.activeBatches} Print Batches
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3 flex items-center justify-between">
                  <Link
                    href={`/reseller/schools/${school.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-[var(--text-secondary)]"
                  >
                    <span>Inspect School Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  {hasGrants ? (
                    <Link
                      href={`/reseller/batches/new?school=${school.id}`}
                      className="px-3 py-1 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white rounded text-xs font-semibold shadow-2xs"
                    >
                      Generate Batch
                    </Link>
                  ) : (
                    <span className="text-[11px] text-[var(--text-muted)] italic">
                      Awaiting Data Grant
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </AppShell>
  );
}
