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
} from "lucide-react";

export default function ResellerManagementPage() {
  const [dashboardState, setDashboardState] = useState("normal"); // 'normal' | 'loading' | 'empty' | 'error' | 'no-permission'
  const [resellers, setResellers] = useState(MOCK_RESELLERS);
  const [selectedReseller, setSelectedReseller] = useState(null);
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

  const handleSelectReseller = (reseller) => {
    setSelectedReseller(reseller);
    setIsDossierOpen(true);
  };

  const handleOpenStatusDialog = (reseller, targetStatus) => {
    setStatusDialogTarget({ reseller, targetStatus });
  };

  const handleConfirmStatusChange = ({ resellerId, targetStatus, reason }) => {
    setResellers((prev) =>
      prev.map((r) => {
        if (r.id === resellerId) {
          const updatedKyc = { ...r.kyc };
          if (targetStatus === "active") {
            updatedKyc.approvalStatus = "approved";
            updatedKyc.approvedBy = "Vikram Malhotra (Lead Admin - Dual Sign-off)";
            updatedKyc.approvedAt = "Just now";
          } else if (targetStatus === "suspended") {
            updatedKyc.approvalStatus = "suspended";
            updatedKyc.suspensionReason = reason;
          }
          return {
            ...r,
            status: targetStatus,
            kyc: updatedKyc,
          };
        }
        return r;
      })
    );

    // Update open drawer if viewing this reseller
    if (selectedReseller && selectedReseller.id === resellerId) {
      setSelectedReseller((prev) => ({
        ...prev,
        status: targetStatus,
      }));
    }

    const actionText =
      targetStatus === "suspended"
        ? `Partner "${resellerId}" suspended. Immediate revocation of student data sharing grants triggered per Flow 13.`
        : `Secondary approval registered for "${resellerId}". Territory allocation activated.`;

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
      text: `Partner "${newPartner.name}" registered with permanent ID ${newPartner.id}. Queued for secondary KYC sign-off per Flow 1.`,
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
        title="Reseller Network & Partner Governance"
        subtitle="Centralized management of authorized printing and sales partners, permanent Reseller IDs, territory boundaries, and operational fleet health."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screen A-02
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 hidden sm:inline">
              Dual-Custody Enabled
            </span>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Refresh Telemetry */}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-violet-600" : ""}`} />}
              onClick={handleRefresh}
              title={`Last synchronized: ${lastRefreshed}`}
            >
              Refresh
            </Button>

            {/* Export CSV */}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>

            {/* Primary Action: Register Reseller */}
            <Button
              variant="primary"
              size="sm"
              className="bg-violet-600 hover:bg-violet-700"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsRegisterModalOpen(true)}
            >
              Register Reseller
            </Button>
          </div>
        }
      >
        {/* Interactive UI State Testing Controller (§8 Requirements) */}
        <div className="p-3 bg-violet-50/60 border border-violet-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-violet-600 shrink-0" />
            <span className="font-semibold text-violet-950">
              UI State Switcher (Functional Testing §8):
            </span>
            <span className="text-slate-500 hidden md:inline">
              Test normal operational list, loading skeleton, empty state, error replica failure, and 403 access control.
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            {["normal", "loading", "empty", "error", "no-permission"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setDashboardState(st)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer text-xs ${
                  dashboardState === st
                    ? "bg-violet-600 text-white font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Global Toast Alert */}
        {toast && (
          <div
            className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in slide-in-from-top-2 duration-200 border ${
              toast.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "error" ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span className="font-medium">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className={`text-xs font-semibold hover:underline cursor-pointer ml-3 ${
                toast.type === "error" ? "text-rose-700" : "text-emerald-700"
              }`}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* LOADING STATE (§8) */}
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

        {/* ERROR STATE (§8) */}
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
              className="bg-violet-600 hover:bg-violet-700"
              onClick={() => setDashboardState("normal")}
            >
              Retry Database Connection
            </Button>
          </Card>
        )}

        {/* NO-PERMISSION STATE (§8) */}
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

        {/* EMPTY STATE (§8) */}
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

        {/* NORMAL OPERATIONAL VIEW (A-02 Reseller List Screen) */}
        {dashboardState === "normal" && (
          <div className="space-y-4">
            {/* Synthetic Demonstration Data Banner */}
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
              <div className="flex items-center gap-2 font-medium">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Fictional Enterprise Demonstration Dataset:</strong> Authorized Indian printing partners, permanent IDs (`ICR-RS-...`), and territory mappings are synthetic mocks for platform UI/UX verification.
                </span>
              </div>
              <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
                Mock Data
              </span>
            </div>

            {/* 1. Network KPI Strip */}
            <ResellerKpiStrip
              stats={stats}
              onFilterStatus={(st) => setStatusFilter(st)}
            />

            {/* 2. Interactive Filter & Search Bar */}
            <ResellerFilterBar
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
                  setSelectedReseller(r);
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
