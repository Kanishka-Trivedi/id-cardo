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
  Users,
  Layers,
  ShieldCheck,
  Package,
  Store,
  Plus,
  FileSpreadsheet,
  FileCheck2,
  Share2,
  Sparkles,
  ArrowRight,
  Phone,
  Mail,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  Camera,
  Info,
} from "lucide-react";
import Link from "next/link";

export default function SchoolOverviewPage() {
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    schoolService.getProfile().then((data) => setProfile(data));
    schoolService.getClasses().then((data) => setClasses(data));
    schoolService.getStudents().then((data) => setStudents(data));
    schoolService.getAuditLogs().then((data) => setAuditLogs(data));
  }, []);

  if (!profile) return null;

  const verifiedConsentCount = students.filter((s) => s.consentStatus === "verified" || s.consentStatus === "paper_signed").length;
  const consentPercentage = students.length > 0 ? Math.round((verifiedConsentCount / students.length) * 100) : 94;
  const approvedPhotosCount = students.filter((s) => s.photoStatus === "approved").length;
  const photoPercentage = students.length > 0 ? Math.round((approvedPhotosCount / students.length) * 100) : 85;

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="School Administrative Command Center"
        subtitle="Manage student datasets, supervise teacher submissions, verify parent DPDP consents, and coordinate ID card manufacturing with your assigned partner."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="school" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              UDISE: {profile.udise}
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 hidden sm:inline">
              {profile.currentAcademicYear}
            </span>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/school/import">
              <Button variant="secondary" size="sm" leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
                Import CSV
              </Button>
            </Link>
            <Link href="/school/students">
              <Button variant="primary" size="sm" className="bg-blue-600 hover:bg-blue-700" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Add Student
              </Button>
            </Link>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Student profiles, enrollment records, and school parameters are synthetic enterprise mocks for UI/UX validation.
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

        {/* 1. Key Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Total Enrollment</span>
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
                <Users className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{profile.totalStudents}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Across {classes.length} grades & sections</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Parent Consent</span>
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{consentPercentage}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">DPDP Act digital & paper verified</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Photos QC Approved</span>
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200">
                <Camera className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{photoPercentage}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Passes 300 DPI pre-press check</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Live Manufacturing</span>
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
                <Package className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">1 Batch</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Order #ORD-2026-0089 at plant</div>
          </Card>
        </div>

        {/* 2. Assigned Reseller Partner Card (§1.1 / §4 Architecture) */}
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50/30 via-white to-white">
          <Card.Header>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Card.Title>Assigned Authorized Reseller Partner (§4.1)</Card.Title>
                    <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {profile.assignedReseller.id}
                    </span>
                  </div>
                  <Card.Description>
                    Deterministic territory match: Exclusive partner servicing your school under platform service-level agreement.
                  </Card.Description>
                </div>
              </div>

              <Link href="/school/sharing">
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Manage Data Sharing Grants
                </Button>
              </Link>
            </div>
          </Card.Header>

          <Card.Body className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-white border border-slate-200 rounded-xl text-xs">
              <div>
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Partner Agency</div>
                <div className="font-bold text-slate-900 text-sm mt-0.5">{profile.assignedReseller.name}</div>
                <div className="text-[11px] text-slate-500">Contact: {profile.assignedReseller.contactPerson}</div>
              </div>

              <div>
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Direct Communications</div>
                <div className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {profile.assignedReseller.phone}
                </div>
                <div className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {profile.assignedReseller.email}
                </div>
              </div>

              <div>
                <div className="text-slate-400 font-semibold uppercase text-[10px]">Territory Priority Rule</div>
                <div className="font-mono text-blue-700 font-semibold mt-0.5">
                  {profile.assignedReseller.matchType}
                </div>
                <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  DPA Verified & SLA Active
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* 3. Class Progress Grid & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Class ID Progress List */}
          <Card className="lg:col-span-2">
            <Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <Card.Title>Grade & Class ID Card Readiness</Card.Title>
                  <Card.Description>Status of student data verification, proof sign-off, and manufacturing.</Card.Description>
                </div>
                <Link href="/school/classes">
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600">
                    View All Grades
                  </Button>
                </Link>
              </div>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="divide-y divide-slate-100">
                {classes.map((cls) => (
                  <div key={cls.id} className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors text-xs">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-900 text-sm">{cls.grade}</div>
                      <div className="text-slate-500">
                        Sections: {cls.sections.join(", ")} · Teacher: <strong>{cls.classTeacher}</strong>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <span className="font-mono text-xs font-bold text-slate-700">{cls.totalStudents} Students</span>
                      <div>
                        <span className="font-medium text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {cls.idCardStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Quick Operations Sidebar */}
          <div className="space-y-4">
            <Card>
              <Card.Header>
                <Card.Title>Quick Actions</Card.Title>
                <Card.Description>Common administrative operations.</Card.Description>
              </Card.Header>

              <Card.Body className="space-y-2 p-4 pt-0">
                <Link href="/school/students" className="block">
                  <div className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between transition-colors cursor-pointer text-xs">
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-slate-800">Student Roster</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </Link>

                <Link href="/school/form-builder" className="block">
                  <div className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between transition-colors cursor-pointer text-xs">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-violet-600" />
                      <span className="font-semibold text-slate-800">Dynamic Form Studio</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </Link>

                <Link href="/school/proofs" className="block">
                  <div className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between transition-colors cursor-pointer text-xs">
                    <div className="flex items-center gap-2.5">
                      <FileCheck2 className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-slate-800">Proof Approvals</span>
                    </div>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">
                      1 Pending
                    </span>
                  </div>
                </Link>

                <Link href="/school/orders" className="block">
                  <div className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between transition-colors cursor-pointer text-xs">
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-amber-600" />
                      <span className="font-semibold text-slate-800">Track Dispatches</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </Link>
              </Card.Body>
            </Card>

            {/* School Audit Stream */}
            <Card>
              <Card.Header>
                <Card.Title>Recent Institutional Events</Card.Title>
              </Card.Header>
              <Card.Body className="p-4 pt-0 divide-y divide-slate-100 text-xs">
                {auditLogs.slice(0, 3).map((l) => (
                  <div key={l.id} className="py-2.5 space-y-0.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                      <span>{l.actor}</span>
                      <span>{l.time}</span>
                    </div>
                    <p className="text-slate-700 leading-snug">{l.details}</p>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
