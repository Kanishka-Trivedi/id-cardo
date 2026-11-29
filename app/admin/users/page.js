"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  Users,
  ShieldCheck,
  UserPlus,
  Key,
  Lock,
  Mail,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  Info,
} from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Operations Officer",
    subRole: "Onboarding Specialist",
    department: "Partner Operations",
  });
  const [toast, setToast] = useState(null);

  const fetchUsers = () => {
    platformService.getUsers().then((data) => setUsers(data));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    platformService
      .createUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
        subRole: formData.subRole,
        department: formData.department,
        mfaStatus: "MFA Enrollment Required (On First Login)",
        mfaEnforced: true,
      })
      .then((newUser) => {
        fetchUsers();
        setIsInviteModalOpen(false);
        setFormData({
          name: "",
          email: "",
          role: "Operations Officer",
          subRole: "Onboarding Specialist",
          department: "Partner Operations",
        });
        setToast({
          type: "success",
          text: `User invitation sent to ${newUser.email}. MFA enrollment will be enforced on initial login.`,
        });
        setTimeout(() => setToast(null), 5000);
      });
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Access Control & Staff Directory"
        subtitle="Manage centralized ID Cardo headquarters staff, role-based access control (RBAC), hardware MFA enforcement, and separation-of-duties matrices."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screen A-18
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
              MFA Mandatory (§1.1)
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => setIsInviteModalOpen(true)}
            >
              Invite Admin User
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Headquarters operations personnel, emails, and credentials are synthetic mocks for platform UI/UX testing.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Separation of Duties Policy Banner */}
        <div className="p-4 bg-violet-50/70 border border-violet-200/90 rounded-xl flex items-start gap-3 text-xs text-violet-950">
          <ShieldCheck className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-slate-900">
              Separation of Duties & Dual-Custody Governance Policy (§4)
            </h4>
            <p className="text-slate-600 leading-relaxed">
              No single administrator can simultaneously create and activate a reseller partner, nor approve a financial refund unilaterally. Secondary sign-off is cryptographically logged in the tamper-evident audit ledger.
            </p>
          </div>
        </div>

        {/* Users Table */}
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <Card.Title>Headquarters Operations Personnel</Card.Title>
                <Card.Description>
                  Active personnel with access to platform administration, verification, and settlement functions.
                </Card.Description>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                {users.length} Active Accounts
              </span>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-3 px-4">User Name & ID</th>
                    <th className="py-3 px-4">Role & Department</th>
                    <th className="py-3 px-4">MFA Enrollment</th>
                    <th className="py-3 px-4">Last Activity</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">{u.name}</div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span className="font-semibold text-violet-700 bg-violet-50 px-1.5 py-0.2 rounded border border-violet-200">
                            {u.id}
                          </span>
                          <span>· {u.email}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-slate-800">{u.role}</div>
                        <div className="text-[11px] text-slate-500">{u.subRole} · {u.department}</div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-emerald-700">
                          <Key className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{u.mfaStatus}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {u.lastLogin}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <StatusChip status={u.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </PageContainer>

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Invite Platform Administrator</h3>
                <p className="text-xs text-slate-500 mt-0.5">Issue an invitation token with role-based scoping.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3.5 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alok Mathur"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Headquarters Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. a.mathur@idcardo.internal"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 text-xs">Platform Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Operations Officer">Operations Officer</option>
                    <option value="Finance Officer">Finance Officer</option>
                    <option value="Compliance Auditor">Compliance Auditor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 text-xs">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="bg-violet-600 hover:bg-violet-700">
                  Send Invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
