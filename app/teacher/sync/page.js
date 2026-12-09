"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  RefreshCw,
  Wifi,
  WifiOff,
  Database,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Server,
  CloudUpload,
} from "@/components/ui/icons";

export default function OfflineSyncStatusPage() {
  const [syncData, setSyncData] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState("");

  const refreshState = () => {
    teacherService.getSyncQueue().then((data) => setSyncData(data));
  };

  useEffect(() => {
    refreshState();
  }, []);

  const handleToggleMode = () => {
    if (!syncData) return;
    teacherService.toggleOfflineMode(!syncData.isOffline).then(() => {
      refreshState();
    });
  };

  const handleForceSync = () => {
    setIsSyncing(true);
    teacherService.syncAllDrafts().then((res) => {
      setIsSyncing(false);
      setSyncToast(`Synchronized ${res.syncedCount} records to ID Cardo cloud!`);
      refreshState();
      setTimeout(() => setSyncToast(""), 4000);
    });
  };

  if (!syncData) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Offline Sync Engine">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Checking storage engine...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Offline Sync & Cache Engine"
        subtitle="Simulate and monitor client-side IndexedDB caching and cloud synchronization telemetry."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                syncData.isOffline
                  ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white border-transparent shadow-2xs"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {syncData.isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Mode: Simulated Offline</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Mode: Online Connected</span>
                </>
              )}
            </button>

            <button
              onClick={handleForceSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Synchronizing..." : "Force Sync Now"}</span>
            </button>
          </div>
        }
      >
        {syncToast && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}

        {/* STATUS TILES */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Network State
            </div>
            <div className="text-xl font-bold mt-1 flex items-center gap-2">
              {syncData.isOffline ? (
                <>
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-amber-700">Offline (Simulated)</span>
                </>
              ) : (
                <>
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-emerald-700">Online (Connected)</span>
                </>
              )}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Campus LAN / 4G Fallback
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Pending Local Queue
            </div>
            <div className="text-xl font-bold text-[var(--text-primary)] mt-1">
              {syncData.pendingCount} Drafts
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Cached in IndexedDB storage
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Conflict Resolver
            </div>
            <div className="text-xl font-bold text-emerald-600 mt-1">
              0 Conflicts
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Client-wins deterministic merge
            </div>
          </div>
        </div>

        {/* TELEMETRY LOGS */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Sync Engine Telemetry Stream
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Audited event queue tracking local writes, cloud handshakes, and
                payload volumes.
              </p>
            </div>
            <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
              IDCARDO_SW_V2
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-semibold">
                  <th className="py-2.5 px-3">Sync ID</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Entity Description</th>
                  <th className="py-2.5 px-3">Payload Size</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {syncData.logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-workspace)]">
                    <td className="py-2.5 px-3 tabular-nums font-medium text-[var(--text-primary)]">
                      {log.id}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-muted)] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--text-secondary)]">{log.entity}</td>
                    <td className="py-2.5 px-3 tabular-nums text-[var(--text-muted)]">
                      {log.bytes}
                    </td>
                    <td className="py-2.5 px-3">
                      {log.status === "synced_cloud" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Cloud Synced
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          Local Cache
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
