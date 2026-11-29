"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  WifiOff,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Database,
  CloudUpload,
} from "lucide-react";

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
      setSyncNotice(`Successfully synchronized ${res.syncedCount} offline records to central database!`);
      setDrafts([]);
      setTimeout(() => setSyncNotice(""), 4000);
    });
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Offline Draft Records & Local Storage"
        subtitle="Uncommitted student registrations and updates cached locally in client browser storage."
        actions={
          <button
            onClick={handleSyncAll}
            disabled={isSyncing || drafts.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Syncing Drafts...</span>
              </>
            ) : (
              <>
                <CloudUpload className="w-4 h-4" />
                <span>Sync All Drafts to Cloud</span>
              </>
            )}
          </button>
        }
      >
        {syncNotice && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncNotice}</span>
          </div>
        )}

        {/* OFFLINE STATUS EXPLANATION */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
          <Database className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800 font-semibold">
              IndexedDB Client-Side Resilience (§7.8):
            </strong>{" "}
            During classroom data collection when campus Wi-Fi drops, student
            forms and camera captures are safely stored locally in encrypted
            browser cache. They are never lost and can be synced in bulk upon
            reconnecting.
          </div>
        </div>

        {/* DRAFTS LIST */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Locally Cached Drafts ({drafts.length})
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Storage: IndexedDB (idcardo_teacher_cache)
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="p-4 hover:bg-slate-50 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {draft.name}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {draft.admissionNo} • Roll {draft.rollNo}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      Offline Draft
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {draft.draftSavedAt || "Saved locally"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/teacher/students/${draft.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-semibold"
                  >
                    <span>Edit Draft</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {drafts.length === 0 && (
              <div className="p-12 text-center text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <div className="font-bold text-slate-800">No Pending Offline Drafts</div>
                <div className="text-xs">All student records are synced with ID Cardo cloud servers.</div>
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
