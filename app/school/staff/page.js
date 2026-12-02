"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  UserCheck,
  UserPlus,
  Key,
  ShieldCheck,
  Mail,
  CheckCircle2,
  X,
  Info,
} from "lucide-react";

export default function SchoolStaffPage() {
  const { workflowState, inviteTeacherStaff } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [staff, setStaff] = useState([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", role: "Class Teacher", scope: "Class 6A" });
  const [toast, setToast] = useState(null);

  const fetchStaff = () => {
    if (isCustomSchool) {
      setStaff(workflowState.customStaff || []);
    } else {
      schoolService.getStaff().then((data) => setStaff(data));
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [isCustomSchool, workflowState?.customStaff]);

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
      scope: formData.scope,
      assignedClasses: [formData.scope],
    };

    if (isCustomSchool) {
      const stf = inviteTeacherStaff(payload);
      setIsInviteModalOpen(false);
      setFormData({ name: "", email: "", role: "Class Teacher", scope: "Class 6A" });
      setToast(`Invitation dispatched to ${stf.email}. Class scope restricted to ${stf.scope} (Teacher login enabled).`);
      setTimeout(() => setToast(null), 5000);
      return;
    }

    schoolService
      .inviteStaff(payload)
      .then((stf) => {
        fetchStaff();
        setIsInviteModalOpen(false);
        setFormData({ name: "", email: "", role: "Class Teacher", scope: "Class 6A" });
        setToast(`Invitation dispatched to ${stf.email}. Class scope restricted to ${stf.scope} per institutional policy.`);
        setTimeout(() => setToast(null), 5000);
      });
  };

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Staff, Class Teachers & Operators"
        subtitle="Manage faculty accounts and enforce class-level data access scopes. Class teachers access only their assigned cohorts."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="school" />
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => setIsInviteModalOpen(true)}
            >
              Invite Faculty / Teacher
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Teacher profiles, emails, and assigned cohorts are synthetic models for UI/UX testing.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Demo Mock
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-blue-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Policy Notice */}
        <div className="p-4 bg-blue-50/70 border border-blue-200/90 rounded-xl flex items-start gap-3 text-xs text-blue-950">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Class Scoping Invariant:</span>
            <p className="text-slate-600 text-xs leading-relaxed mt-0.5">
              Class Teachers and Department Operators are strictly isolated to their assigned classes. They cannot browse, search, or view student records outside their authorized sections.
            </p>
          </div>
        </div>

        {/* Staff Table */}
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <Card.Title>Authorized Faculty Directory</Card.Title>
                <Card.Description>Staff members permitted to collect student data and capture photos.</Card.Description>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                {staff.length} Active Staff
              </span>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-3 px-4">Faculty Name & ID</th>
                    <th className="py-3 px-4">Role & Designation</th>
                    <th className="py-3 px-4">Authorized Class Scope</th>
                    <th className="py-3 px-4">Authentication</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {staff.map((stf) => (
                    <tr key={stf.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">{stf.name}</div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span className="font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                            {stf.id}
                          </span>
                          <span>· {stf.email}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-800">
                        {stf.role}
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {stf.scope}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium text-emerald-700">
                          <Key className="w-3.5 h-3.5" />
                          {stf.mfaStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <StatusChip status={stf.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card.Body>
        </Card>
      </PageContainer>

      {/* Invite Staff Modal */}
      {isInviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Invite Faculty Member</h3>
                <p className="text-xs text-slate-500 mt-0.5">Issue an invitation with restricted class access scope.</p>
              </div>
              <button type="button" onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-3.5 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mrs. Ritu Sen"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Official Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. r.sen@dpsrkp.edu.in"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 text-xs">Staff Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="Class Teacher">Class Teacher</option>
                    <option value="Department Operator">Department Operator</option>
                    <option value="Administrative Staff">Administrative Staff</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 text-xs">Assigned Class Scope</label>
                  <input
                    type="text"
                    placeholder="e.g. Class 6A"
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsInviteModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="bg-blue-600 hover:bg-blue-700">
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
