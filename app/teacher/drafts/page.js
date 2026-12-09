"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  CloudUpload,
} from "@/components/ui/icons";

export default function TeacherDraftsPage() {
  const [drafts, setDrafts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState("");

  useEffect(() => {
    teacherService.getDrafts().then((data) => setDrafts(data));
  }, []);

  const handleSyncAll = () => {
    setIsSyncing(true);
    teacherService.syncAllDrafts().then((res) => {
      setIsSyncing(false);
      setSyncNotice(`Successfully synchronized ${res.syncedCount} offline records.`);
      setDrafts([]);
      setTimeout(() => setSyncNotice(""), 4000);
    });
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Offline Draft Records"
        subtitle="Uncommitted student registrations and updates saved locally on this device."
        actions={
          <button
            onClick={handleSyncAll}
            disabled={isSyncing || drafts.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Syncing Drafts...</span>
              </>
            ) : (
              <>
                <CloudUpload className="w-4 h-4" />
                <span>Sync All Drafts</span>
              </>
            )}
          </button>
        }
      >
        {syncNotice && (
          <div className="mb-4 px-4 py-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncNotice}</span>
          </div>
        )}

        {/* DRAFTS TABLE */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Saved Offline Drafts ({drafts.length})
            </h3>
          </div>

          {drafts.length === 0 ? (
            <div className="px-6 py-12 text-center text-[var(--text-muted)]">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                No Pending Offline Drafts
              </div>
              <div className="text-xs mt-0.5">
                All student records are synced.
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="px-5 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Admission & Roll</th>
                    <th className="px-4 py-2.5">Saved</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {drafts.map((draft) => (
                    <tr
                      key={draft.id}
                      className="hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <td className="px-5 py-3.5 font-medium text-[var(--text-primary)]">
                        {draft.name}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[var(--text-secondary)]">
                        {draft.admissionNo} · Roll {draft.rollNo}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-muted)]">
                        {draft.draftSavedAt || "Saved locally"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span>Offline Draft</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/teacher/students/${draft.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-hover)] font-medium transition-colors"
                        >
                          <span>Edit Draft</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageContainer>
    </AppShell>
  );
}
