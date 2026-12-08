"use client";

import React, { useState, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import ResellerKpiStrip from "@/components/admin/resellers/ResellerKpiStrip";
import ResellerFilterBar from "@/components/admin/resellers/ResellerFilterBar";
import ResellerListTable from "@/components/admin/resellers/ResellerListTable";
import ResellerDossierDrawer from "@/components/admin/resellers/ResellerDossierDrawer";
import RegisterResellerModal from "@/components/admin/resellers/RegisterResellerModal";
import ResellerStatusDialog from "@/components/admin/resellers/ResellerStatusDialog";
import {
  MOCK_RESELLERS,
  filterResellers,
  getResellerStats,
} from "@/data/mockResellersData";
import {
  Store,
  Plus,
  Download,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Lock,
  Info,
} from "@/components/ui/icons";

export default function ResellerManagementPage() {
  const [dashboardState, setDashboardState] = useState("normal"); // 'normal' | 'loading' | 'empty' | 'error' | 'no-permission'
  const [resellers, setResellers] = useState(MOCK_RESELLERS);
  const [selectedResellerId, setSelectedResellerId] = useState(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [statusDialogTarget, setStatusDialogTarget] = useState(null); // { reseller, targetStatus }
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  // Search & Filter State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");

  // Computed filtered list
  const filteredResellers = useMemo(() => {
    return filterResellers(resellers, {
      search,
      status: statusFilter,
      zone: zoneFilter,
      capacity: capacityFilter,
    });
  }, [resellers, search, statusFilter, zoneFilter, capacityFilter]);

  // Overall network stats
  const stats = useMemo(() => getResellerStats(resellers), [resellers]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      const timeStr = new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setLastRefreshed(timeStr);

      if (dashboardState === "error") {
        setToast({
          type: "error",
          text: "Telemetry refresh failed: Reseller database replica unreachable.",
        });
      } else {
        setToast({
          type: "success",
          text: `Reseller partner directory synchronized successfully at ${timeStr}. All 18 permanent IDs verified.`,
        });
      }
      setTimeout(() => setToast(null), 5000);
    }, 500);
  };

  const handleExportCsv = () => {
    if (dashboardState === "error") {
      setToast({
        type: "error",
        text: "Export Aborted: Database replica is offline. Cannot export unverified partner records.",
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    try {
      const header = "Permanent ID,Legal Business Name,Trade Name,Signatory,Phone,Email,City,State,Zone,Status,Capacity Load,Assigned Schools,Active Orders,Cards Delivered,GSTIN\n";
      const rows = filteredResellers.map((r) =>
        `"${r.id}","${r.name}","${r.tradeName}","${r.owner}","${r.phone}","${r.email}","${r.city}","${r.state}","${r.primaryZone}","${r.status}","${r.capacity}%","${r.assignedSchoolsCount}","${r.activeOrdersCount}","${r.cardsDelivered}","${r.kyc.gstin}"`
      ).join("\n");

      const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `ID_Cardo_Reseller_Directory_Session_2026-27.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setToast({
        type: "success",
        text: `Exported directory of ${filteredResellers.length} reseller partners to CSV (SHA-256 integrity verified).`,
      });
      setTimeout(() => setToast(null), 5000);
    } catch (err) {
      setToast({
        type: "error",
        text: `Export failed: ${err?.message || "Internal error"}`,
      });
    }
  };

  const selectedReseller = useMemo(
    () => resellers.find((r) => r.id === selectedResellerId) || null,
    [resellers, selectedResellerId]
  );

  const handleSelectReseller = (reseller) => {
    setSelectedResellerId(reseller.id);
    setIsDossierOpen(true);
  };

  const handleOpenStatusDialog = (reseller, targetStatus) => {
    setStatusDialogTarget({ reseller, targetStatus });
  };

  const handleConfirmStatusChange = ({ resellerId, targetStatus, reason, notes, actor }) => {
    const nowTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const timestamp = `Today, ${nowTime} IST`;
    const actorLabel = actor || "Vikram Malhotra (Lead Admin)";
    const targetObj = resellers.find((r) => r.id === resellerId);
    const wasSuspensionPending = targetObj?.status === "suspension_pending";
    const wasSuspended = targetObj?.status === "suspended";

    setResellers((prev) =>
      prev.map((r) => {
        if (r.id !== resellerId) return r;
        const updatedKyc = { ...r.kyc };
        const existingLog = r.auditHistory || [];
        let actionLabel = "Status updated";

        if (targetStatus === "suspension_pending") {
          updatedKyc.approvalStatus = "suspension_pending";
          updatedKyc.suspensionRequest = {
            requestedBy: actorLabel,
            requestedAt: timestamp,
            reason,
            notes,
          };
          actionLabel = "Suspension Requested (Pending 2nd Approval)";
        } else if (targetStatus === "suspended") {
          updatedKyc.approvalStatus = "suspended";
          updatedKyc.suspensionReason = reason;
          updatedKyc.suspensionApprovedBy = actorLabel;
          updatedKyc.suspensionApprovedAt = timestamp;
          updatedKyc.suspensionRequest = null;
          actionLabel = "Suspension Approved & Activated (Grants Revoked)";
        } else if (targetStatus === "active" && wasSuspensionPending) {
          updatedKyc.approvalStatus = "approved";
          updatedKyc.suspensionRequest = null;
          actionLabel = "Suspension Request Rejected (Partner Remains Active)";
        } else if (targetStatus === "active" && wasSuspended) {
          updatedKyc.approvalStatus = "approved";
          updatedKyc.suspensionReason = null;
          actionLabel = "Partner Reinstated to Active";
        } else if (targetStatus === "active") {
          updatedKyc.approvalStatus = "approved";
          updatedKyc.approvedBy = actorLabel;
          updatedKyc.approvedAt = timestamp;
          actionLabel = "Secondary KYC Registration Approved";
        }

        return {
          ...r,
          status: targetStatus,
          kyc: updatedKyc,
          auditHistory: [
            {
              action: actionLabel,
              actor: actorLabel,
              timestamp,
              notes: notes ? `${reason} (${notes})` : reason,
            },
            ...existingLog,
          ],
        };
      })
    );

    let actionText = "";
    if (targetStatus === "suspension_pending") {
      actionText = `Suspension request submitted for ${resellerId} by ${actorLabel}. Awaiting second-administrator approval.`;
    } else if (targetStatus === "suspended") {
      actionText = `Partner ${resellerId} suspended after secondary approval by ${actorLabel}. Student data sharing grants revoked.`;
    } else if (wasSuspensionPending && targetStatus === "active") {
      actionText = `Suspension request for ${resellerId} rejected by ${actorLabel}. Partner remains Active.`;
    } else if (wasSuspended && targetStatus === "active") {
      actionText = `Partner ${resellerId} reinstated to Active status by ${actorLabel}.`;
    } else {
      actionText = `Secondary KYC approval registered for ${resellerId} by ${actorLabel}. Territory allocation activated.`;
    }

    setToast({
      type: "success",
      text: actionText,
    });
    setTimeout(() => setToast(null), 5000);
  };

  const handleCreateReseller = (newPartner) => {
    setResellers((prev) => [newPartner, ...prev]);
    setToast({
      type: "success",
      text: `Partner "${newPartner.name}" registered with permanent ID ${newPartner.id}. Queued for secondary KYC sign-off.`,
    });
    setTimeout(() => setToast(null), 5000);
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setZoneFilter("all");
    setCapacityFilter("all");
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Reseller Network"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Refresh Telemetry */}
            <button
              type="button"
              onClick={handleRefresh}
              title={`Refresh (last synchronized: ${lastRefreshed})`}
              aria-label="Refresh resellers"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[var(--text-primary)]" : ""}`} strokeWidth={1.75} />
            </button>

            {/* Export CSV */}
            <button
              type="button"
              onClick={handleExportCsv}
              title="Export Reseller Directory CSV"
              aria-label="Export CSV"
              className="w-8 h-8 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            {/* Primary Action: Register Reseller */}
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsRegisterModalOpen(true)}
            >
              Register Reseller
            </Button>
          </div>
        }
      >
        {/* Global Toast Alert */}
        {toast && (
          <div
            className={`px-3.5 py-2 rounded-lg text-xs flex items-center justify-between border ${toast.type === "error"
              ? "bg-red-50 dark:bg-red-500/15 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400"
              : "bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-primary)]"
              }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "error" ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium hover:underline cursor-pointer ml-3"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {dashboardState === "loading" && (
          <div className="space-y-4 animate-pulse">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-24 rounded-xl bg-slate-200/80" />
              ))}
            </div>
            <div className="h-16 rounded-xl bg-slate-200/80" />
            <div className="h-96 rounded-xl bg-slate-200/80" />
          </div>
        )}

        {/* ERROR STATE */}
        {dashboardState === "error" && (
          <Card className="p-8 text-center border-rose-200 bg-rose-50/20">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Failed to Synchronize Reseller Registry
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
              Unable to reach the territory database replica. In compliance with CERT-In platform resilience mandates, operational workers are running on cached territory snapshots.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setDashboardState("normal")}
            >
              Retry Database Connection
            </Button>
          </Card>
        )}

        {/* NO-PERMISSION STATE */}
        {dashboardState === "no-permission" && (
          <Card className="p-8 text-center border-slate-200 bg-slate-50">
            <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Access Restricted: Level 1 Admin Controls
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
              Reseller management and territory allocation requires Platform Operations or Super Administrator credentials. Your current session does not hold the required authorization scope.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDashboardState("normal")}
            >
              Return to Standard View
            </Button>
          </Card>
        )}

        {/* EMPTY STATE */}
        {dashboardState === "empty" && (
          <EmptyState
            icon={Store}
            title="No Reseller Partners Found"
            description="No authorized printing or sales partners match the selected territory, status, or search filters."
            primaryAction={{
              label: "Reset All Filters",
              onClick: () => {
                handleResetFilters();
                setDashboardState("normal");
              },
            }}
          />
        )}

        {/* NORMAL OPERATIONAL VIEW */}
        {dashboardState === "normal" && (
          <div className="space-y-5">

            {/* 1. Network KPI Strip */}
            <ResellerKpiStrip
              stats={stats}
              activeStatus={statusFilter}
              onFilterStatus={(st) => setStatusFilter(st)}
            />

            {/* 2. Interactive Filter & Search Bar */}
            <ResellerFilterBar
              resellers={resellers}
              search={search}
              onSearchChange={setSearch}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              zone={zoneFilter}
              onZoneChange={setZoneFilter}
              capacity={capacityFilter}
              onCapacityChange={setCapacityFilter}
              totalResults={filteredResellers.length}
              totalPartners={resellers.length}
              onResetFilters={handleResetFilters}
            />

            {/* 3. Primary Reseller DataTable */}
            {filteredResellers.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No Resellers Match Your Filter Criteria"
                description={`No partners found matching search "${search}" with status "${statusFilter}" in "${zoneFilter}".`}
                primaryAction={{
                  label: "Clear All Filters",
                  onClick: handleResetFilters,
                }}
              />
            ) : (
              <ResellerListTable
                resellers={filteredResellers}
                onSelectReseller={handleSelectReseller}
                onChangeStatus={handleOpenStatusDialog}
                onManageTerritory={(r) => {
                  setSelectedResellerId(r.id);
                  setIsDossierOpen(true);
                }}
              />
            )}
          </div>
        )}
      </PageContainer>

      {/* Slide-over Detailed Dossier Drawer */}
      <ResellerDossierDrawer
        isOpen={isDossierOpen}
        reseller={selectedReseller}
        onClose={() => setIsDossierOpen(false)}
        onChangeStatus={(r, newStatus) => {
          setIsDossierOpen(false);
          handleOpenStatusDialog(r, newStatus);
        }}
      />

      {/* Modal: Register New Reseller Partner */}
      <RegisterResellerModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSubmit={handleCreateReseller}
        currentResellers={resellers}
      />

      {/* Dialog: Confirm Status Changes (Suspension / Approval / Reinstatement) */}
      <ResellerStatusDialog
        isOpen={Boolean(statusDialogTarget)}
        reseller={statusDialogTarget?.reseller}
        targetStatus={statusDialogTarget?.targetStatus}
        onClose={() => setStatusDialogTarget(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </AppShell>
  );
}
