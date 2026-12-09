"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import { schoolService } from "@/services/schoolService";
import {
  Building2,
  Calendar,
  FileText,
  MapPin,
  Save,
  CheckCircle2,
  Plus,
  X,
  Info,
} from "@/components/ui/icons";

export default function SchoolProfilePage() {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'academic-years'
  const [profile, setProfile] = useState(null);
  const [academicYears, setAcademicYears] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    schoolService.getProfile().then((data) => setProfile(data));
    schoolService.getAcademicYears().then((data) => setAcademicYears(data));
  }, []);

  if (!profile) return null;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setToast("School profile & statutory affiliation records updated successfully.");
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Institution Profile & Academic Sessions"
        subtitle="Manage government recognition credentials, UDISE registration, campus contact coordinates, and academic year cycles."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="school" />
          </div>
        }
      >
        {/* Global Toast */}
        {toast && (
          <div className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-sm flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] shadow-2xs p-3.5">
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "profile" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              School Profile & UDISE
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("academic-years")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "academic-years" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Academic Year Sessions
            </button>
          </div>
        </div>

        {/* TAB 1: School Profile */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Card>
              <Card.Header>
                <Card.Title>Statutory Affiliation & Registration Credentials</Card.Title>
                <Card.Description>Verified details registered with ID Cardo platform headquarters.</Card.Description>
              </Card.Header>

              <Card.Body className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-secondary)] text-xs">Full Legal School Name</label>
                    <input
                      type="text"
                      defaultValue={profile.name}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs sm:text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-secondary)] text-xs">UDISE+ Registration Code</label>
                    <input
                      type="text"
                      disabled
                      defaultValue={profile.udise}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] tabular-nums text-xs sm:text-sm text-[var(--text-muted)] cursor-not-allowed"
                    />
                    <p className="text-[10px] text-[var(--text-muted)]">Locked to ID Cardo headquarters verification</p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-secondary)] text-xs">Affiliation Board & Number</label>
                    <input
                      type="text"
                      defaultValue={profile.affiliationNo}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs sm:text-sm tabular-nums"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--text-secondary)] text-xs">Campus Postal Code (PIN)</label>
                    <input
                      type="text"
                      disabled
                      defaultValue={profile.pincode}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] tabular-nums text-xs sm:text-sm text-[var(--text-muted)] cursor-not-allowed"
                    />
                    <p className="text-[10px] text-[var(--text-muted)]">Determines exclusive reseller allocation (110022)</p>
                  </div>

                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="font-semibold text-[var(--text-secondary)] text-xs">Campus Address</label>
                    <input
                      type="text"
                      defaultValue={`${profile.address}, ${profile.city}, ${profile.state} - ${profile.pincode}`}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button variant="primary" size="sm" type="submit" className="" leftIcon={<Save className="w-3.5 h-3.5" />}>
                    Save Changes
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </form>
        )}

        {/* TAB 2: Academic Years */}
        {activeTab === "academic-years" && (
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <Card.Title>Academic Year Management</Card.Title>
                  <Card.Description>Only one active academic year at a time; students enroll once per year.</Card.Description>
                </div>
                <Button variant="secondary" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Create Academic Year
                </Button>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="divide-y divide-[var(--border-subtle)]">
                {academicYears.map((ay) => (
                  <div key={ay.id} className="p-4 flex items-center justify-between hover:bg-[var(--bg-workspace)] transition-colors text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)] text-sm">Session {ay.name}</span>
                        {ay.isCurrent && (
                          <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                            Current Active
                          </span>
                        )}
                      </div>
                      <div className="text-[var(--text-muted)] text-[11px]">
                        Period: {ay.startDate} to {ay.endDate}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="tabular-nums font-bold text-[var(--text-primary)] text-xs sm:text-sm">
                        {ay.enrolledCount.toLocaleString()} Students Enrolled
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] capitalize">Status: {ay.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        )}
      </PageContainer>
    </AppShell>
  );
}
