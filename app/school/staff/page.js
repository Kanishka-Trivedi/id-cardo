"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  INVITATION_STATUSES,
  INVITATION_STATUS_LABELS,
  INVITATIONS_CHANGED_EVENT,
  TEACHER_PERMISSION_OPTIONS,
  DEFAULT_TEACHER_PERMISSIONS,
  createTeacherInvitation,
  getInvitationsForSchool,
  getInvitationUrl,
  buildWhatsAppInvite,
  recordWhatsAppComposerOpened,
  confirmInvitationSent,
  resendTeacherInvitation,
  revokeTeacherInvitation,
} from "@/services/invitationService";
import {
  UserPlus,
  Key,
  ShieldCheck,
  CheckCircle2,
  X,
  Info,
  MessageCircle,
  Copy,
  Check,
  RefreshCw,
  Ban,
  Send,
  AlertCircle,
  Clock,
} from "@/components/ui/icons";

const STATUS_BADGE_CLASSES = {
  draft: "bg-[#F3F4F6] text-[#4B5563] border-[#E2E5EC]",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  sent: "bg-blue-50 text-blue-700 border-blue-200",
  link_opened: "bg-amber-50 text-amber-700 border-amber-200",
  phone_verification_pending: "bg-amber-50 text-amber-700 border-amber-200",
  account_activation_pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  expired: "bg-[#F3F4F6] text-[#6B7280] border-[#E2E5EC]",
  revoked: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function SchoolStaffPage() {
  const { workflowState, inviteTeacherStaff } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";

  const activeSchool = useMemo(() => {
    if (isCustomSchool) {
      return {
        id: workflowState?.registeredSchoolRecord?.id || "SCH-NEW-001",
        name:
          workflowState?.schoolOnboardingDraft?.schoolName ||
          workflowState?.registeredSchoolRecord?.name ||
          "New School Campus",
        principalName:
          workflowState?.schoolOnboardingDraft?.principalName ||
          workflowState?.registeredSchoolRecord?.principalName ||
          "School Administrator",
      };
    }
    return {
      id: "SCH-000101",
      name: schoolService.profile?.name || "Delhi Public School, R.K. Puram",
      principalName: schoolService.profile?.principalName || "Dr. Sunita Rao",
    };
  }, [isCustomSchool, workflowState]);

  const [staff, setStaff] = useState([]);
  const [schoolClasses, setSchoolClasses] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedClasses, setSelectedClasses] = useState(["Class 6 - A"]);
  const [customClassInput, setCustomClassInput] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState(DEFAULT_TEACHER_PERMISSIONS);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    designation: "Class Teacher",
  });
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const loadInvitations = () => {
    setInvitations(getInvitationsForSchool(activeSchool.id));
  };

  const fetchStaffAndClasses = () => {
    if (isCustomSchool) {
      setStaff(workflowState.customStaff || []);
      const customCls = (workflowState.customClasses || []).flatMap((c) => {
        const secs = Array.isArray(c.sections) && c.sections.length > 0 ? c.sections : ["A"];
        return secs.map((sec) => ({
          id: `${c.id}-${sec}`.toLowerCase(),
          label: `${c.grade} - ${sec}`,
          grade: c.grade,
          section: sec,
        }));
      });
      setSchoolClasses(
        customCls.length > 0
          ? customCls
          : [
              { id: "class-6a", label: "Class 6 - A", grade: "Class 6", section: "A" },
              { id: "class-6b", label: "Class 6 - B", grade: "Class 6", section: "B" },
            ]
      );
    } else {
      schoolService.getStaff().then((data) => setStaff(data));
      schoolService.getClasses().then((clsList) => {
        const mapped = clsList.map((c) => ({
          id: c.id || `cls-${c.grade}-${c.section}`.toLowerCase(),
          label: `${c.grade} - ${c.section}`,
          grade: c.grade,
          section: c.section,
        }));
        setSchoolClasses(mapped);
        if (mapped.length > 0 && selectedClasses.length === 0) {
          setSelectedClasses([mapped[0].label]);
        }
      });
    }
  };

  useEffect(() => {
    fetchStaffAndClasses();
    loadInvitations();
  }, [isCustomSchool, activeSchool.id, workflowState?.customStaff, workflowState?.customClasses]);

  useEffect(() => {
    const sync = () => loadInvitations();
    window.addEventListener(INVITATIONS_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(INVITATIONS_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [activeSchool.id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 6000);
  };

  const toggleClassSelection = (label) => {
    setSelectedClasses((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleAddCustomClass = () => {
    const trimmed = customClassInput.trim();
    if (!trimmed) return;
    if (!selectedClasses.includes(trimmed)) {
      setSelectedClasses((prev) => [...prev, trimmed]);
    }
    setCustomClassInput("");
  };

  const togglePermission = (permKey) => {
    setSelectedPermissions((prev) =>
      prev.includes(permKey) ? prev.filter((p) => p !== permKey) : [...prev, permKey]
    );
  };

  const handleCreateInvitation = (mode = "whatsapp") => {
    setFormError("");
    const classObjects = selectedClasses.map((label) => {
      const matched = schoolClasses.find((c) => c.label === label);
      return (
        matched || {
          id: `class-${label.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`,
          label,
        }
      );
    });

    const res = createTeacherInvitation({
      schoolId: activeSchool.id,
      schoolName: activeSchool.name,
      invitedByName: activeSchool.principalName,
      fullName: formData.fullName,
      phone: formData.phone,
      email: formData.email,
      designation: formData.designation || "Class Teacher",
      assignedClasses: classObjects,
      permissions: selectedPermissions,
      saveAsDraft: mode === "draft",
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    // Keep workflow staff awareness synchronized cleanly
    if (isCustomSchool && inviteTeacherStaff) {
      inviteTeacherStaff({
        name: res.invitation.fullName,
        email: res.invitation.email || res.invitation.phone,
        role: res.invitation.designation || "Class Teacher",
        scope: selectedClasses.join(", "),
        assignedClasses: classObjects,
      });
    }

    if (mode === "whatsapp") {
      const wa = buildWhatsAppInvite({
        invitation: res.invitation,
        origin: window.location.origin,
      });
      recordWhatsAppComposerOpened(res.invitation.id, activeSchool.id);
      if (wa?.waUrl) {
        window.open(wa.waUrl, "_blank", "noopener,noreferrer");
      }
      showToast(
        `Private invitation created for ${res.invitation.fullName} and WhatsApp opened. Note: WhatsApp composer launch does not confirm delivery or read status.`
      );
    } else if (mode === "draft") {
      showToast(`Invitation saved as Draft for ${res.invitation.fullName}.`);
    } else {
      showToast(`Private invitation created for ${res.invitation.fullName}. Copy the link or send via WhatsApp.`);
    }

    loadInvitations();
    setIsInviteModalOpen(false);
    setFormData({ fullName: "", phone: "", email: "", designation: "Class Teacher" });
    setSelectedPermissions(DEFAULT_TEACHER_PERMISSIONS);
    setCustomClassInput("");
  };

  const handleOpenWhatsApp = (invitation) => {
    const wa = buildWhatsAppInvite({
      invitation,
      origin: window.location.origin,
    });
    recordWhatsAppComposerOpened(invitation.id, activeSchool.id);
    if (wa?.waUrl) {
      window.open(wa.waUrl, "_blank", "noopener,noreferrer");
    }
    loadInvitations();
    showToast(
      `WhatsApp opened for ${invitation.fullName}. Delivery & read receipts require an integrated provider webhook.`
    );
  };

  const handleConfirmSent = (invitation) => {
    confirmInvitationSent(invitation.id, activeSchool.id);
    loadInvitations();
    showToast(`Invitation for ${invitation.fullName} marked as Sent.`);
  };

  const handleCopyLink = async (invitation) => {
    const url = getInvitationUrl(invitation.token, window.location.origin);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(invitation.id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast(`Copied private invitation link for ${invitation.fullName}.`);
    } catch {
      showToast(`Invitation link: ${url}`);
    }
  };

  const handleResend = (invitation) => {
    const updated = resendTeacherInvitation(invitation.id, activeSchool.id);
    if (!updated) return;
    loadInvitations();
    showToast(
      `Issued a fresh private invitation token for ${updated.fullName} (previous token invalidated).`
    );
  };

  const handleRevoke = (invitation) => {
    revokeTeacherInvitation(invitation.id, activeSchool.id);
    loadInvitations();
    showToast(`Invitation for ${invitation.fullName} has been revoked.`);
  };

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Staff, Class Teachers & Operators"
        subtitle="Manage faculty accounts, issue private WhatsApp invitations, and enforce class-level data access scopes."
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
              className="bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white"
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => {
                setFormError("");
                setIsInviteModalOpen(true);
              }}
            >
              Invite Teacher via WhatsApp
            </Button>
          </div>
        }
      >
        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-sm flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-bold text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Private WhatsApp Teacher Invitations Tracker */}
        <Card>
          <Card.Header>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Card.Title>Private Teacher Invitations (WhatsApp)</Card.Title>
                <Card.Description>
                  Track invitation lifecycle, copy private activation links, resend, or revoke access for {activeSchool.name}.
                </Card.Description>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2.5 py-1 rounded">
                {invitations.length} Invitation{invitations.length === 1 ? "" : "s"}
              </span>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            {invitations.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                No teacher invitations created yet. Click <strong>Invite Teacher via WhatsApp</strong> to issue a private onboarding link.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {invitations.map((inv) => {
                  const statusLabel = INVITATION_STATUS_LABELS[inv.status] || inv.status;
                  const badgeClass =
                    STATUS_BADGE_CLASSES[inv.status] || "bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]";
                  const isAccepted = inv.status === INVITATION_STATUSES.ACCEPTED;
                  const isRevoked = inv.status === INVITATION_STATUSES.REVOKED;
                  const isExpired = inv.status === INVITATION_STATUSES.EXPIRED;
                  const canSendOrCopy = !isAccepted && !isRevoked && !isExpired;
                  const expiryLabel = inv.expiresAt
                    ? new Date(inv.expiresAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "—";

                  return (
                    <div
                      key={inv.id}
                      className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[var(--text-primary)]">{inv.fullName}</span>
                          {inv.designation && (
                            <span className="text-[11px] font-medium text-[var(--text-muted)]">
                              · {inv.designation}
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeClass}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                          <span className="tabular-nums text-[var(--text-primary)]">{inv.phone}</span>
                          {inv.email && <span>{inv.email}</span>}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Expires: {expiryLabel}</span>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {(inv.assignedClasses || []).map((cls) => (
                            <span
                              key={cls.id || cls.label}
                              className="text-[11px] font-semibold bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-2 py-0.5 rounded"
                            >
                              {cls.label || cls.grade || cls.id}
                            </span>
                          ))}
                          <span className="text-[11px] text-[var(--text-muted)]">
                            · {(inv.permissions || []).length} permission{(inv.permissions || []).length === 1 ? "" : "s"}
                          </span>
                        </div>

                        {inv.whatsappOpenedAt && !inv.sentConfirmedAt && !isAccepted && (
                          <div className="text-[11px] text-[var(--text-muted)] italic">
                            WhatsApp composer opened ({new Date(inv.whatsappOpenedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}) — delivery/read status unavailable without WhatsApp Business API webhook.
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {canSendOrCopy && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenWhatsApp(inv)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white transition-colors cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Send via WhatsApp</span>
                            </button>

                            {(inv.status === INVITATION_STATUSES.DRAFT ||
                              inv.status === INVITATION_STATUSES.PENDING) && (
                              <button
                                type="button"
                                onClick={() => handleConfirmSent(inv)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
                                title="Confirm WhatsApp message was sent"
                              >
                                <Send className="w-3 h-3 text-[var(--text-primary)]" />
                                <span>Mark Sent</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopyLink(inv)}
                              title={copiedId === inv.id ? "Copied" : "Copy invitation link"}
                              aria-label={copiedId === inv.id ? "Copied" : "Copy invitation link"}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
                            >
                              {copiedId === inv.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </>
                        )}

                        {!isAccepted && (
                          <button
                            type="button"
                            onClick={() => handleResend(inv)}
                            title="Resend invitation"
                            aria-label="Resend invitation"
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {!isAccepted && !isRevoked && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(inv)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 dark:bg-red-500/15 hover:bg-[#E0C2BC]/70 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30 transition-colors cursor-pointer"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Active Staff Directory */}
        <Card>
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <Card.Title>Authorized Faculty Directory</Card.Title>
                <Card.Description>Staff members permitted to collect student data and capture photos.</Card.Description>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[var(--text-muted)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-1 rounded">
                {staff.length} Staff Record{staff.length === 1 ? "" : "s"}
              </span>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                    <th className="py-3 px-4">Faculty Name & ID</th>
                    <th className="py-3 px-4">Role & Designation</th>
                    <th className="py-3 px-4">Authorized Class Scope</th>
                    <th className="py-3 px-4">Authentication</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {staff.map((stf) => (
                    <tr key={stf.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[var(--text-primary)] text-xs sm:text-sm">{stf.name}</div>
                        <div className="text-[11px] tabular-nums text-[var(--text-muted)] mt-0.5 flex items-center gap-1.5">
                          <span className="font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] px-1.5 py-0.2 rounded border border-[var(--border-subtle)]">
                            {stf.id}
                          </span>
                          <span>· {stf.email || stf.phone}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-[var(--text-primary)]">
                        {stf.role}
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-semibold text-[var(--text-primary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                          {stf.scope}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-[var(--text-muted)]">
                        <span className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                          <Key className="w-3.5 h-3.5" />
                          {stf.mfaStatus || "OTP + Password"}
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

      {/* Invite Teacher via WhatsApp Modal */}
      {isInviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[var(--bg-card)] text-[var(--text-primary)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden p-6 space-y-4 my-auto max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Invite Teacher via WhatsApp</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Generate a private, OTP-verified onboarding link scoped strictly to {activeSchool.name} and assigned classes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                aria-label="Close invitation modal"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="inv-fullname" className="font-semibold text-[var(--text-primary)] text-xs">
                    Teacher Full Name *
                  </label>
                  <input
                    id="inv-fullname"
                    type="text"
                    placeholder="e.g. Mrs. Ritu Sen"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-phone" className="font-semibold text-[var(--text-primary)] text-xs">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    id="inv-phone"
                    type="tel"
                    placeholder="+91 98110 22334"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm tabular-nums text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="inv-email" className="font-semibold text-[var(--text-primary)] text-xs">
                    Email Address (Optional)
                  </label>
                  <input
                    id="inv-email"
                    type="email"
                    placeholder="r.sen@school.edu.in"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-designation" className="font-semibold text-[var(--text-primary)] text-xs">
                    Designation (Optional)
                  </label>
                  <input
                    id="inv-designation"
                    type="text"
                    placeholder="Class Teacher"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>
              </div>

              {/* Assigned Classes & Sections */}
              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Assigned Classes & Sections *
                </label>
                <div className="p-2.5 rounded-xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] flex flex-wrap gap-1.5">
                  {Array.from(new Set([...schoolClasses.map((c) => c.label), ...selectedClasses])).map(
                    (label) => {
                      const active = selectedClasses.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleClassSelection(label)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white border-[#18181B] dark:border-[#F4F4F5]"
                              : "bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add custom class/section (e.g. Class 8 - C)"
                    value={customClassInput}
                    onChange={(e) => setCustomClassInput(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomClass}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Applicable Permissions */}
              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Applicable Permissions
                </label>
                <div className="p-3 rounded-xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] space-y-2">
                  {TEACHER_PERMISSION_OPTIONS.map((perm) => {
                    const checked = selectedPermissions.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className="flex items-start gap-2 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(perm.key)}
                          className="mt-0.5 accent-[#18181B] dark:accent-[#F4F4F5]"
                        />
                        <span>
                          <strong className="text-[var(--text-primary)]">{perm.label}</strong>
                          <span className="block text-[11px] text-[var(--text-muted)]">{perm.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-subtle)]">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsInviteModalOpen(false)}>
                  Cancel
                </Button>
                <button
                  type="button"
                  onClick={() => handleCreateInvitation("draft")}
                  className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-workspace)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateInvitation("pending")}
                  className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Create Link
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateInvitation("whatsapp")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-xs font-bold text-white shadow-2xs cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Create & Send via WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
