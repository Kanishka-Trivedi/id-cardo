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
} from "lucide-react";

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
        subtitle="Time-bound, tokenized student dataset grants explicitly shared by client schools for card printing."
      >
        {/* DPDP STATUTORY NOTICE */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800 font-semibold">
              Principle of Data Minimization (§1.1 DPDP Act 2023):
            </strong>{" "}
            You only receive access to the fields strictly necessary to design
            and print the approved physical ID card. Unnecessary sensitive
            attributes (parent income, national Aadhaar numbers, religious
            affiliations) are stripped from the API payload at the database
            boundary.
          </div>
        </div>

        {/* SEARCH */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search shared groups or school name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          <span className="text-xs text-slate-500">
            Active Scoped Grants: <strong>{groups.length} Groups</strong>
          </span>
        </div>

        {/* GROUPS LIST */}
        <div className="space-y-4">
          {filtered.map((group) => (
            <div
              key={group.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-amber-300 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold text-slate-900">
                      {group.name}
                    </span>
                    <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {group.id}
                    </span>
                    <StatusChip status="active" label="Grant Token Active" />
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    School: <strong className="text-slate-700">{group.schoolName}</strong> • Cohorts:{" "}
                    <strong>{group.cohorts?.join(", ")}</strong>
                  </div>

                  {/* PERMITTED SCOPE */}
                  <div className="mt-3 flex flex-wrap gap-1 text-[11px]">
                    <span className="text-slate-400 font-semibold mr-1">
                      Permitted Fields:
                    </span>
                    {group.permittedFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium border border-blue-100"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  {/* EXCLUDED SENSITIVE FIELDS */}
                  <div className="mt-2 flex flex-wrap gap-1 text-[11px]">
                    <span className="text-slate-400 font-semibold mr-1">
                      Statutorily Excluded:
                    </span>
                    {group.hiddenFields?.map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-400 line-through"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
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
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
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
