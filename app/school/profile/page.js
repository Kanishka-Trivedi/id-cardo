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
} from "lucide-react";

export default function SchoolProfilePage() {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' (S-02) | 'academic-years' (S-03)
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
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Screens S-02 · S-03
            </span>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Delhi Public School R.K. Puram affiliation details and sessions are synthetic models for UI/UX testing.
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

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "profile" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              School Profile & UDISE (S-02)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("academic-years")}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "academic-years" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Academic Year Sessions (S-03)
            </button>
          </div>
        </div>

        {/* TAB 1: School Profile (S-02) */}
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
                    <label className="font-semibold text-slate-700 text-xs">Full Legal School Name</label>
                    <input
                      type="text"
                      defaultValue={profile.name}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-xs">UDISE+ Registration Code</label>
                    <input
                      type="text"
                      disabled
                      defaultValue={profile.udise}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 font-mono text-xs sm:text-sm text-slate-500 cursor-not-allowed"
                    />
                    <p className="text-[10px] text-slate-400">Locked to ID Cardo headquarters verification</p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-xs">Affiliation Board & Number</label>
                    <input
                      type="text"
                      defaultValue={profile.affiliationNo}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 text-xs">Campus Postal Code (PIN)</label>
                    <input
                      type="text"
                      disabled
                      defaultValue={profile.pincode}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 font-mono text-xs sm:text-sm text-slate-500 cursor-not-allowed"
                    />
                    <p className="text-[10px] text-slate-400">Determines exclusive reseller allocation (110022)</p>
                  </div>

                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="font-semibold text-slate-700 text-xs">Campus Address</label>
                    <input
                      type="text"
                      defaultValue={`${profile.address}, ${profile.city}, ${profile.state} - ${profile.pincode}`}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button variant="primary" size="sm" type="submit" className="bg-blue-600 hover:bg-blue-700" leftIcon={<Save className="w-3.5 h-3.5" />}>
                    Save Changes
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </form>
        )}

        {/* TAB 2: Academic Years (S-03) */}
        {activeTab === "academic-years" && (
          <Card>
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <Card.Title>Academic Year Management (§1.1 / S-03)</Card.Title>
                  <Card.Description>Only one active academic year at a time; students enroll once per year.</Card.Description>
                </div>
                <Button variant="secondary" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Create Academic Year
                </Button>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="divide-y divide-slate-100">
                {academicYears.map((ay) => (
                  <div key={ay.id} className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">Session {ay.name}</span>
                        {ay.isCurrent && (
                          <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                            Current Active
                          </span>
                        )}
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        Period: {ay.startDate} to {ay.endDate}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-800 text-xs sm:text-sm">
                        {ay.enrolledCount.toLocaleString()} Students Enrolled
                      </div>
                      <div className="text-[10px] text-slate-400 capitalize">Status: {ay.status}</div>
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
