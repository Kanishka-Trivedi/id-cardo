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
} from "lucide-react";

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
          <div className="p-8 text-center text-xs text-slate-500">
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
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Synchronizing..." : "Force Sync Now"}</span>
            </button>
          </div>
        }
      >
        {syncToast && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}

        {/* STATUS TILES */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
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
            <div className="text-[11px] text-slate-400 mt-0.5">
              Campus LAN / 4G Fallback
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
              Pending Local Queue
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {syncData.pendingCount} Drafts
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Cached in IndexedDB storage
            </div>
          </div>

          <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">
              Conflict Resolver
            </div>
            <div className="text-xl font-bold text-emerald-600 mt-1">
              0 Conflicts
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Client-wins deterministic merge
            </div>
          </div>
        </div>

        {/* TELEMETRY LOGS */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Sync Engine Telemetry Stream
              </h3>
              <p className="text-xs text-slate-500">
                Audited event queue tracking local writes, cloud handshakes, and
                payload volumes.
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              IDCARDO_SW_V2
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                  <th className="py-2.5 px-3">Sync ID</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Entity Description</th>
                  <th className="py-2.5 px-3">Payload Size</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {syncData.logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                      {log.id}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{log.entity}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">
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
