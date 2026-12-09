"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import resellerService from "@/services/resellerService";
import {
  Store,
  Lock,
  Building2,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Save,
  CheckCircle2,
  ShieldCheck,
} from "@/components/ui/icons";

export default function ResellerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    directorName: "",
    email: "",
    phone: "",
    registeredAddress: "",
  });
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    resellerService.getProfile().then((data) => {
      setProfile(data);
      setFormData({
        directorName: data.directorName || "",
        email: data.email || "",
        phone: data.phone || "",
        registeredAddress: data.registeredAddress || "",
      });
      setIsLoading(false);
    });
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    resellerService.updateProfile(formData).then((updated) => {
      setProfile(updated);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3500);
    });
  };

  if (isLoading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Partner Profile">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Loading authorized reseller credentials...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Reseller Partner Profile & Identity Credentials"
        subtitle="Permanent network registration details, statutory PAN/GSTIN credentials, and territory allocation."
      >
        {isSaved && (
          <div className="mb-4 p-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Profile contact settings updated successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: LOCKED IDENTITY & TERRITORY CREDENTIALS */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs text-center space-y-3">
              <div className="w-16 h-16 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center font-semibold text-xl mx-auto shadow-2xs">
                RS
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {profile.businessName}
                </h3>
                <span className="inline-flex items-center gap-1 tabular-nums text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-[var(--text-primary)] font-bold border border-amber-200 mt-1">
                  <Lock className="w-3 h-3 text-amber-700" />
                  {profile.id}
                </span>
              </div>

              <div className="p-3 bg-[var(--bg-workspace)] rounded-lg text-left text-xs space-y-1.5 border border-[var(--border-subtle)]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Network Status:</span>
                  <strong className="text-emerald-700 font-bold">
                    ✓ Verified Active
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Onboarding Date:</span>
                  <span className="text-[var(--text-secondary)] font-medium">
                    {profile.joinedDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Allocated Territory:</span>
                  <strong className="text-[var(--text-primary)] text-right">
                    {profile.territoryType}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Daily Plant Quota:</span>
                  <span className="tabular-nums text-[var(--text-secondary)] font-bold">
                    {profile.capacityPerDay} Cards/Day
                  </span>
                </div>
              </div>
            </div>

            {/* STATUTORY REGISTRATION (LOCKED) */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs text-xs space-y-3">
              <div className="flex items-center justify-between pb-2">
                <h4 className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Statutory Registrations
                </h4>
                <span className="text-[10px] text-[var(--text-muted)]">Locked</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 bg-[var(--bg-workspace)] rounded border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">
                    GSTIN Number
                  </span>
                  <span className="tabular-nums font-bold text-[var(--text-primary)]">
                    {profile.gstin}
                  </span>
                </div>

                <div className="p-2.5 bg-[var(--bg-workspace)] rounded border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">
                    Permanent Account Number (PAN)
                  </span>
                  <span className="tabular-nums font-bold text-[var(--text-primary)]">
                    {profile.panNumber}
                  </span>
                </div>

                <div className="p-2.5 bg-[var(--bg-workspace)] rounded border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-muted)] uppercase block font-semibold">
                    Corporate Identity (CIN)
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">
                    {profile.cinNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* BANK DETAILS (FOR SETTLEMENTS) */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)] pb-2">
                <CreditCard className="w-4 h-4 text-cyan-600" />
                <span>Margin Settlement Account</span>
              </div>
              <div className="text-[var(--text-secondary)] space-y-1">
                <div>Bank: <strong>{profile.bankDetails.bankName}</strong></div>
                <div className="tabular-nums">Account: •••• •••• {profile.bankDetails.accountNumber.slice(-4)}</div>
                <div className="tabular-nums text-[11px] text-[var(--text-muted)]">IFSC: {profile.bankDetails.ifsc}</div>
              </div>
            </div>
          </div>

          {/* RIGHT: EDITABLE CONTACT INFORMATION */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSave}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-2xs space-y-4 text-xs"
            >
              <div className="pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Reseller Operational Contact Details
                  </h3>
                  <p className="text-[var(--text-muted)] text-[11px]">
                    Used for client school dispatch alerts, plant manufacturing notes, and OTP verification.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Designated Partner Director *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.directorName}
                    onChange={(e) =>
                      setFormData({ ...formData, directorName: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Primary Business Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Direct Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg tabular-nums focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Territory Scope
                  </label>
                  <input
                    type="text"
                    disabled
                    value={profile.territoryName}
                    className="w-full p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-muted)] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Registered Commercial Address
                </label>
                <textarea
                  rows={3}
                  value={formData.registeredAddress}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      registeredAddress: e.target.value,
                    })
                  }
                  className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg text-xs"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white rounded-lg font-bold inline-flex items-center gap-1.5 shadow-2xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Contact Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
