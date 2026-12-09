"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import { platformService } from "@/services/platformService";
import ThemeSwitcher from "@/components/ui/ThemeSwitcher";
import { Save, CheckCircle2 } from "@/components/ui/icons";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getSettings().then((data) => setSettings(data));
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    platformService.updateSettings(settings).then(() => {
      setTimeout(() => {
        setIsSaving(false);
        setToast("Platform operational governance and territory rules saved successfully.");
        setTimeout(() => setToast(null), 5000);
      }, 400);
    });
  };

  if (!settings) return null;

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Platform Settings"
        subtitle="Configure permanent Reseller ID numbering, deterministic allocation priority rules, and DPDP privacy safeguards."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Save className="w-3.5 h-3.5" />}
              isLoading={isSaving}
              onClick={handleSave}
            >
              Save Configuration
            </Button>
          </div>
        }
      >
        {/* Global Toast */}
        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{toast}</span>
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

        {/* Appearance & Theme Preference */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-5 pt-5 pb-1">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
              Appearance
            </h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              Choose Light or Dark interface appearance across all ID Cardo workspaces.
            </p>
          </div>
          <div className="p-5 pt-3">
            <ThemeSwitcher variant="settings" />
          </div>
        </section>

        {/* 1. Permanent Reseller ID Configuration */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-5 pt-5 pb-1">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
              Reseller Identity & Numbering Architecture
            </h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              Immutable identifier formatting. Reseller IDs are never reused after deactivation.
            </p>
          </div>

          <div className="p-5 space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">
                  Permanent ID Prefix
                </label>
                <input
                  type="text"
                  value={settings.resellerIdPrefix}
                  onChange={(e) =>
                    setSettings({ ...settings, resellerIdPrefix: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] tabular-nums text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
                <p className="text-[11px] text-[var(--text-muted)]">Current standard prefix: ICR-RS-</p>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[var(--text-primary)] text-xs">
                  Numeric Sequence Length
                </label>
                <input
                  type="number"
                  value={settings.resellerIdDigits}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      resellerIdDigits: parseInt(e.target.value, 10) || 6,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] tabular-nums text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
                <p className="text-[11px] text-[var(--text-muted)]">
                  6 digits yields 1,000,000 unique permanent IDs
                </p>
              </div>
            </div>

            <div className="px-3.5 py-2.5 bg-[var(--bg-workspace)] rounded-lg text-xs tabular-nums text-[var(--text-primary)] flex items-center justify-between border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Example Generated Identifier</span>
              <span className="font-semibold text-[var(--text-primary)] bg-[var(--bg-card)] px-2.5 py-0.5 rounded border border-[var(--border-subtle)]">
                {settings.resellerIdPrefix}000019
              </span>
            </div>
          </div>
        </section>

        {/* 2. Deterministic Allocation Priority Hierarchy */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-5 pt-5 pb-2">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
              Deterministic Territory Allocation Hierarchy
            </h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              Enforces 4-level deterministic routing; unmatched institutions enter the unassigned queue.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {settings.deterministicHierarchy.map((rule) => (
              <div
                key={rule.level}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-semibold flex items-center justify-center shrink-0">
                    {rule.level}
                  </div>
                  <div>
                    <div className="font-medium text-[13px] text-[var(--text-primary)]">{rule.name}</div>
                    <div className="text-[var(--text-muted)] text-[12px]">{rule.description}</div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  Active Priority Rule
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. DPDP Act Privacy Safeguards & Compliance */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
          <div className="px-5 pt-5 pb-2">
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">
              Data Privacy & Statutory Safeguards (DPDP Act 2023)
            </h2>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              Hard platform invariants enforced across form builders, sharing grants, and security monitoring.
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-medium text-[13px] text-[var(--text-primary)]">
                  Block Aadhaar Number Collection
                </div>
                <div className="text-[var(--text-muted)] text-[12px]">
                  The school form builder strictly forbids creating Aadhaar fields or storing 12-digit UIDAI data.
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Enforced (Locked)
              </span>
            </div>

            <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-medium text-[13px] text-[var(--text-primary)]">
                  Verifiable Parental Consent Mandatory
                </div>
                <div className="text-[var(--text-muted)] text-[12px]">
                  Under-18 student profiles cannot enter manufacturing datasets without digital or paper consent sign-off.
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Enforced (Active)
              </span>
            </div>

            <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-medium text-[13px] text-[var(--text-primary)]">
                  Automatic Revocation of Data Grants on Reseller Suspension
                </div>
                <div className="text-[var(--text-muted)] text-[12px]">
                  Suspending any partner immediately revokes token grants across all shared batches.
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Active Invariant
              </span>
            </div>
          </div>
        </section>
      </PageContainer>
    </AppShell>
  );
}
