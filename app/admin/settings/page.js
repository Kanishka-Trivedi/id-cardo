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
  Sliders,
  ShieldCheck,
  Lock,
  Layers,
  Save,
  CheckCircle2,
  AlertTriangle,
  Info,
  DollarSign,
  Key,
} from "lucide-react";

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
        title="Platform Governance & System Settings"
        subtitle="Configure nationwide system parameters: Permanent Reseller ID formatting, deterministic allocation priority rules, DPDP Act privacy safeguards, and pricing tiers."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
          </div>
        }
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
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Settings and system switches are operational mocks for UI/UX testing and governance validation.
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
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Permanent Reseller ID Configuration */}
        <Card>
          <Card.Header>
            <Card.Title>Reseller Identity & Numbering Architecture</Card.Title>
            <Card.Description>
              Enforces the permanent immutable identifier format. Reseller IDs are never reused even after deactivation.
            </Card.Description>
          </Card.Header>

          <Card.Body className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Permanent ID Prefix</label>
                <input
                  type="text"
                  value={settings.resellerIdPrefix}
                  onChange={(e) => setSettings({ ...settings, resellerIdPrefix: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9CDB8] bg-[#FBF8F3] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]"
                />
                <p className="text-[11px] text-[#7A6A58]">Current standard prefix: ICR-RS-</p>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#2B2118] text-xs">Numeric Sequence Length</label>
                <input
                  type="number"
                  value={settings.resellerIdDigits}
                  onChange={(e) => setSettings({ ...settings, resellerIdDigits: parseInt(e.target.value, 10) || 6 })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9CDB8] bg-[#FBF8F3] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]"
                />
                <p className="text-[11px] text-[#7A6A58]">6 digits yields 1,000,000 unique permanent IDs</p>
              </div>
            </div>

            <div className="p-3 bg-[#E9DFCF]/60 rounded-lg text-xs font-mono text-[#2B2118] flex items-center justify-between border border-[#D9CDB8]">
              <span>Example Generated Identifier:</span>
              <span className="font-bold text-[#8A5A2B] bg-[#FBF8F3] px-2 py-0.5 rounded border border-[#D9CDB8]">
                {settings.resellerIdPrefix}000019
              </span>
            </div>
          </Card.Body>
        </Card>

        {/* 2. Deterministic Allocation Priority Hierarchy */}
        <Card>
          <Card.Header>
            <Card.Title>Deterministic Territory Allocation Hierarchy</Card.Title>
            <Card.Description>
              Enforces 4-level deterministic priority. Unmatched institutions enter the unassigned queue; zero random assignments.
            </Card.Description>
          </Card.Header>

          <Card.Body className="space-y-3">
            {settings.deterministicHierarchy.map((rule) => (
              <div
                key={rule.level}
                className="p-3.5 bg-[#E9DFCF]/55 border border-[#D9CDB8] rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#E9DFCF] text-[#8A5A2B] border border-[#D9CDB8] font-bold flex items-center justify-center shrink-0">
                    {rule.level}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{rule.name}</div>
                    <div className="text-slate-500 text-[11px]">{rule.description}</div>
                  </div>
                </div>

                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                  Active Priority Rule
                </span>
              </div>
            ))}
          </Card.Body>
        </Card>

        {/* 3. DPDP Act Privacy Safeguards & Compliance */}
        <Card>
          <Card.Header>
            <Card.Title>Data Privacy & Statutory Safeguards (DPDP Act 2023)</Card.Title>
            <Card.Description>
              Hard platform invariants enforced across form builders, sharing grants, and security monitoring.
            </Card.Description>
          </Card.Header>

          <Card.Body className="space-y-3 text-xs">
            <div className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Block Aadhaar Number Collection</div>
                <div className="text-slate-500 text-[11px]">
                  The school form builder strictly forbids creating Aadhaar fields or storing 12-digit UIDAI data.
                </div>
              </div>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                Enforced (Locked)
              </span>
            </div>

            <div className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Verifiable Parental Consent Mandatory</div>
                <div className="text-slate-500 text-[11px]">
                  Under-18 student profiles cannot enter manufacturing datasets without digital or paper consent sign-off.
                </div>
              </div>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                Enforced (Active)
              </span>
            </div>

            <div className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Automatic Revocation of Data Grants on Reseller Suspension</div>
                <div className="text-slate-500 text-[11px]">
                  Suspending any partner immediately revokes token grants across all shared batches.
                </div>
              </div>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                Active Invariant
              </span>
            </div>
          </Card.Body>
        </Card>
      </PageContainer>
    </AppShell>
  );
}
