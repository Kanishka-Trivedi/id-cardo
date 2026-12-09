"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import { platformService } from "@/services/platformService";
import {
  ShieldCheck,
  UserPlus,
  Key,
  CheckCircle2,
  RefreshCw,
  X,
} from "@/components/ui/icons";

const STATUS_DOT_CLASS = {
  active: "bg-emerald-600",
  invited: "bg-amber-500",
  pending: "bg-amber-500",
  suspended: "bg-red-600",
  inactive: "bg-[#6B7280]",
};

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
        title="HQ Personnel & RBAC"
        subtitle="Manage headquarters staff, role-based access control, hardware MFA enforcement, and separation of duties."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchUsers}
              title="Refresh directory"
              aria-label="Refresh directory"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => setIsInviteModalOpen(true)}
            >
              Invite Admin User
            </Button>
          </div>
        }
      >
        {/* Global Toast */}
        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Separation of Duties Policy Banner */}
        <div className="px-4 py-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl flex items-start gap-3 text-xs">
          <ShieldCheck className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h4 className="font-semibold text-[13px] text-[var(--text-primary)]">
              Separation of Duties & Dual-Custody Governance Policy
            </h4>
            <p className="text-[var(--text-muted)] leading-relaxed">
              No single administrator can simultaneously create and activate a reseller partner, nor approve a financial refund unilaterally. Secondary sign-off is cryptographically logged in the tamper-evident audit ledger.
            </p>
          </div>
        </div>

        {/* Users Table */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Headquarters Operations Personnel
              </h2>
              <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                Active accounts with platform administration, verification, and settlement permissions.
              </p>
            </div>
            <span className="tabular-nums text-[11px] font-medium text-[var(--text-muted)] shrink-0">
              {users.length} Active Accounts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">User Name & ID</th>
                  <th className="py-2.5 px-4">Role & Department</th>
                  <th className="py-2.5 px-4">MFA Enrollment</th>
                  <th className="py-2.5 px-4">Last Activity</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border-subtle)]">
                {users.map((u) => {
                  const normalizedStatus = String(u.status || "active").toLowerCase();
                  const dotClass = STATUS_DOT_CLASS[normalizedStatus] || "bg-[#6B7280]";

                  return (
                    <tr key={u.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[var(--text-primary)]">{u.name}</div>
                        <div className="text-[11px] tabular-nums text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5">
                          <span className="font-semibold text-[var(--text-primary)]">{u.id}</span>
                          <span>· {u.email}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs">
                        <div className="font-medium text-[var(--text-primary)]">{u.role}</div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {u.subRole} · {u.department}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                          <Key className="w-3.5 h-3.5 shrink-0" />
                          <span>{u.mfaStatus}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                        {u.lastLogin}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-primary)] capitalize">
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </PageContainer>

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[var(--bg-card)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Invite Platform Administrator
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Issue an invitation token with role-based scoping.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3.5 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alok Mathur"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">
                  Headquarters Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. a.mathur@idcardo.internal"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)] text-xs">Platform Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:outline-none"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Operations Officer">Operations Officer</option>
                    <option value="Finance Officer">Finance Officer</option>
                    <option value="Compliance Auditor">Compliance Auditor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-[var(--text-primary)] text-xs">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)]">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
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
