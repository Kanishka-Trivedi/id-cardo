"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Share2,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Search,
  ArrowRight,
  Database,
} from "@/components/ui/icons";

export default function ResellerSharedGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getSharedGroups().then((data) => {
      setGroups(data);
      setIsLoading(false);
    });
  }, []);

  const filtered = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.schoolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Shared Student Data Groups"
        subtitle="Time-bound, tokenized student dataset grants explicitly shared by client schools for card printing (Aadhaar & sensitive PII excluded)."
      >
        {/* SEARCH */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-5 shadow-2xs flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search shared groups or school name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
          </div>

          <span className="text-xs text-[var(--text-muted)]">
            Active Scoped Grants: <strong>{groups.length} Groups</strong>
          </span>
        </div>

        {/* GROUPS LIST */}
        <div className="space-y-4">
          {filtered.map((group) => (
            <div
              key={group.id}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs hover:border-[var(--text-muted)]/60 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold text-[var(--text-primary)]">
                      {group.name}
                    </span>
                    <span className="tabular-nums text-xs px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded">
                      {group.id}
                    </span>
                    <StatusChip status="active" label="Grant Token Active" />
                  </div>

                  <div className="mt-1 text-xs text-[var(--text-muted)]">
                    School: <strong className="text-[var(--text-secondary)]">{group.schoolName}</strong> • Cohorts:{" "}
                    <strong>{group.cohorts?.join(", ")}</strong>
                  </div>

                  {/* PERMITTED SCOPE */}
                  <div className="mt-3 flex flex-wrap gap-1 text-[11px]">
                    <span className="text-[var(--text-muted)] font-semibold mr-1">
                      Permitted Fields:
                    </span>
                    {group.permittedFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-medium border border-[var(--border-subtle)]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  {/* EXCLUDED SENSITIVE FIELDS */}
                  <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
                    <span className="text-[var(--text-muted)] font-semibold mr-1">
                      Statutorily Excluded:
                    </span>
                    {group.hiddenFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-muted)] line-through"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1 text-amber-700 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      Expires: {group.expiresAt}
                    </span>
                    <span>•</span>
                    <span>Authorized Token Hits: {group.tokenCalls}</span>
                  </div>
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/reseller/groups/${group.id}`}
                    className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white rounded-lg font-bold text-xs inline-flex items-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <span>Browse Authorized Student Records</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </PageContainer>
    </AppShell>
  );
}
