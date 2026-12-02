"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import schoolService from "@/services/schoolService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Share2,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Key,
  Clock,
  Trash2,
  Eye,
  CheckCircle2,
  Lock,
  Calendar,
  AlertTriangle,
  History,
} from "lucide-react";

export default function DataSharingPage() {
  const { workflowState, advanceOrderStage } = useWorkflow();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [revokeGroupId, setRevokeGroupId] = useState(null);
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);

  // Form state for creating a new sharing group
  const [newGroup, setNewGroup] = useState({
    name: "",
    recipientPartner: "Apex ID Solutions Pvt Ltd (ICR-RS-000001)",
    cohorts: ["Class 6", "Class 7"],
    fields: ["Full Name", "Admission No", "Class & Section", "Photo", "Blood Group"],
    expiresInDays: 14,
  });

  useEffect(() => {
    schoolService.getSharingGroups().then((data) => setGroups(data));
  }, []);

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!newGroup.name) return;

    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + Number(newGroup.expiresInDays));

    const payload = {
      name: newGroup.name,
      recipientPartner: newGroup.recipientPartner,
      cohorts: newGroup.cohorts,
      fields: newGroup.fields,
      expiresAt: expirationDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    schoolService.createSharingGroup(payload).then((created) => {
      const awaitingGrant = (workflowState.orders || []).find(
        (o) => o.currentStageKey === "data_sharing_authorized"
      );
      if (awaitingGrant) {
        advanceOrderStage(
          awaitingGrant.id,
          "reseller_data_received",
          "Dr. Sunita Rao (School Admin)",
          `Authorized scoped reseller data grant (${created.name}) for ${created.recipientPartner}`
        );
      }
      setGroups((prev) => [created, ...prev]);
      setShowCreateModal(false);
      setNewGroup({
        name: "",
        recipientPartner: "Apex ID Solutions Pvt Ltd (ICR-RS-000001)",
        cohorts: ["Class 6", "Class 7"],
        fields: ["Full Name", "Admission No", "Class & Section", "Photo", "Blood Group"],
        expiresInDays: 14,
      });
    });
  };

  const handleConfirmRevoke = () => {
    if (!revokeGroupId) return;
    schoolService.revokeSharingGroup(revokeGroupId).then(() => {
      setGroups((prev) => prev.filter((g) => g.id !== revokeGroupId));
      setRevokeGroupId(null);
      if (selectedGroup?.id === revokeGroupId) setSelectedGroup(null);
    });
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Data Sharing & Reseller Permissions"
        subtitle="Manage field-level, time-bound data grants and tokenized access permissions for reseller printing partners."
        actions={
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Data Sharing Grant
          </button>
        }
      >
        {/* STATUTORY DPDP INFORMATION */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-800 font-semibold">
                Principle of Purpose Limitation:
              </strong>{" "}
              Reseller partners do not receive permanent database access. All
              data access is granted via single-use, scoped API tokens restricted
              strictly to selected cohorts and permitted print fields. Revoking a
              grant terminates downstream access immediately.
            </div>
          </div>
        </div>

        {/* ACTIVE GRANTS LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => {
            const isActive = group.status === "active";

            return (
              <div
                key={group.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="font-mono text-[11px] text-slate-400">
                        {group.id}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        {group.name}
                      </h3>
                    </div>
                    <StatusChip
                      status={isActive ? "active" : "inactive"}
                      label={isActive ? "Grant Active" : "Revoked"}
                    />
                  </div>

                  <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-slate-400" />
                    <span>Recipient: {group.recipientPartner}</span>
                  </div>

                  {/* COHORTS */}
                  <div className="mb-2">
                    <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Included Cohorts:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {group.cohorts?.map((c, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* PERMITTED FIELDS */}
                  <div className="mb-3">
                    <span className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Permitted Fields (Scoped):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {group.fields?.map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[11px] border border-blue-100"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* EXPIRATION INFO */}
                  <div className="p-2.5 bg-slate-50 rounded-lg flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span>Expires: {group.expiresAt}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Token Calls: {group.tokenAccessCount || 4}
                    </div>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedGroup(group);
                      setShowAuditDrawer(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium"
                  >
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    View Token Audit Log
                  </button>

                  <button
                    onClick={() => setRevokeGroupId(group.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium px-2.5 py-1 rounded hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke Grant
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* CREATE SHARING GRANT MODAL */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Create Time-Bound Data Sharing Grant
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateGroup} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Grant Name / Purpose *
                  </label>
                  <input
                    type="text"
                    required
                    value={newGroup.name}
                    onChange={(e) =>
                      setNewGroup({ ...newGroup, name: e.target.value })
                    }
                    placeholder="e.g. Class 6-8 ID Card Pre-Press Dispatch"
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Authorized Reseller Partner
                  </label>
                  <input
                    type="text"
                    disabled
                    value={newGroup.recipientPartner}
                    className="w-full p-2.5 border border-slate-200 bg-slate-50 text-slate-600 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Token Expiration Duration
                  </label>
                  <select
                    value={newGroup.expiresInDays}
                    onChange={(e) =>
                      setNewGroup({
                        ...newGroup,
                        expiresInDays: Number(e.target.value),
                      })
                    }
                    className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value={7}>7 Days (Strict Pre-Press Batch)</option>
                    <option value={14}>14 Days (Standard Production Cycle)</option>
                    <option value={30}>30 Days (Full Term Cycle)</option>
                  </select>
                </div>

                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                  <span className="font-semibold text-blue-900 block mb-1">
                    Included Fields (DPDP Minimized):
                  </span>
                  <div className="text-[11px] text-blue-800 space-y-1">
                    <div>✓ Student Full Name & Admission No</div>
                    <div>✓ Class, Section & Roll No</div>
                    <div>✓ Student Photo (300 DPI crop)</div>
                    <div>✓ Blood Group & Emergency Contact</div>
                    <div className="text-slate-500 italic mt-1">
                      ✗ Parent Aadhaar & Income explicitly excluded
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                  >
                    Issue Scoped Token
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TOKEN ACCESS AUDIT DRAWER */}
        {showAuditDrawer && selectedGroup && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Token Access Audit Trail
                    </h3>
                    <p className="text-xs text-slate-500">
                      Grant: {selectedGroup.name}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAuditDrawer(false)}
                    className="text-slate-400 hover:text-slate-600 text-base"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      timestamp: "28 Nov 2026, 11:20 AM",
                      action: "Reseller Automated Sync",
                      ip: "103.24.120.45",
                      records: "42 students",
                      status: "success",
                    },
                    {
                      timestamp: "27 Nov 2026, 05:14 PM",
                      action: "Pre-Press File Render",
                      ip: "103.24.120.45",
                      records: "42 students",
                      status: "success",
                    },
                    {
                      timestamp: "26 Nov 2026, 02:40 PM",
                      action: "Token Validation Handshake",
                      ip: "103.24.120.45",
                      records: "0 students",
                      status: "handshake_ok",
                    },
                  ].map((log, i) => (
                    <div
                      key={i}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-800">
                        <span>{log.action}</span>
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          {log.status}
                        </span>
                      </div>
                      <div className="mt-1 text-slate-500 text-[11px] flex justify-between">
                        <span>IP: {log.ip}</span>
                        <span>{log.records}</span>
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400">
                        {log.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAuditDrawer(false)}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  Close Audit Drawer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REVOKE CONFIRMATION DIALOG */}
        <ConfirmDialog
          isOpen={!!revokeGroupId}
          title="Revoke Data Sharing Grant?"
          message="Are you sure you want to revoke this sharing grant? Reseller partner Apex ID Solutions will immediately lose access to student records and photos for this cohort."
          confirmText="Yes, Revoke Grant"
          type="danger"
          onConfirm={handleConfirmRevoke}
          onCancel={() => setRevokeGroupId(null)}
        />
      </PageContainer>
    </AppShell>
  );
}
