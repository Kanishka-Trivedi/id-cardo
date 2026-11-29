"use client";

import React, { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Building2, FileText, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, MapPin, X, Info } from "lucide-react";
import { PENDING_SCHOOL_VERIFICATIONS, UNASSIGNED_SCHOOLS_QUEUE } from "@/data/mockAdminData";

export default function SchoolVerificationQueue({
  onVerificationComplete,
  schools: initialSchools = PENDING_SCHOOL_VERIFICATIONS,
  zoneName = "All India",
  unassignedCount = UNASSIGNED_SCHOOLS_QUEUE.length,
}) {
  const [schools, setSchools] = useState(initialSchools);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    setSchools(initialSchools);
  }, [initialSchools]);

  const handleOpenDossier = (school) => {
    setSelectedSchool(school);
    setIsDossierModalOpen(true);
  };

  const handleApproveSchool = (schoolId) => {
    setIsVerifying(true);
    setTimeout(() => {
      setSchools((prev) => prev.filter((s) => s.id !== schoolId));
      setIsVerifying(false);
      setIsDossierModalOpen(false);
      setToastMessage(`Institution "${selectedSchool?.name}" verified successfully. Reseller allocated automatically via deterministic PIN rule.`);
      onVerificationComplete?.(selectedSchool);
      setTimeout(() => setToastMessage(null), 5000);
    }, 600);
  };

  return (
    <div className="space-y-4">
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Verification Card */}
      <Card>
        <Card.Header>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Card.Title>School Verification Queue (§4.2)</Card.Title>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800">
                  {schools.length} Pending Review
                </span>
              </div>
              <Card.Description>
                Newly self-registered institutions awaiting credential inspection, UDISE verification, and automatic territory allocation.
              </Card.Description>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Unassigned fallback queue:</span>
              <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {unassignedCount} Schools
              </span>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="p-0">
          {schools.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-80" />
              <div className="font-semibold text-slate-800">
                All school verification dossiers for {zoneName} are complete.
              </div>
              <p className="text-slate-400 max-w-sm mx-auto">
                No institutions in this zone are currently awaiting UDISE inspection or territory mapping.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {schools.map((school) => (
                <div
                  key={school.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  {/* Left: School Name & Metadata */}
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm sm:text-base hover:text-blue-600 transition-colors cursor-pointer" onClick={() => handleOpenDossier(school)}>
                        {school.name}
                      </span>
                      <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        UDISE: {school.udise}
                      </span>
                      <StatusChip status="pending" size="sm" customLabel="Pending Verification" />
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {school.city}, {school.district} ({school.state}) · PIN {school.pincode}
                      </span>
                      <span>·</span>
                      <span>Est. Students: <strong>{school.studentCount.toLocaleString("en-IN")}</strong></span>
                      <span>·</span>
                      <span className="text-slate-400">{school.registeredAt}</span>
                    </div>

                    {/* Auto-Allocation Match Preview */}
                    <div className="pt-1 flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-medium">Auto-Allocation Match:</span>
                      <span className="font-semibold text-slate-700 bg-blue-50/70 border border-blue-200/60 px-2 py-0.5 rounded text-[11px] text-blue-900">
                        {school.autoAssignedReseller.name} ({school.autoAssignedReseller.id})
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        [{school.autoAssignedReseller.matchType}]
                      </span>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<FileText className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenDossier(school)}
                    >
                      Inspect Dossier
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-violet-600 hover:bg-violet-700"
                      onClick={() => handleOpenDossier(school)}
                    >
                      Review & Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>

        <Card.Footer>
          <div className="text-xs text-slate-500">
            Rule §2.3: Verification locks binding territory allocation and triggers automated notification to the school and assigned reseller.
          </div>
          <a href="#unassigned" className="text-xs font-semibold text-violet-700 hover:text-violet-900 flex items-center gap-1">
            <span>Inspect Unassigned Queue ({UNASSIGNED_SCHOOLS_QUEUE.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </Card.Footer>
      </Card>

      {/* Verification Dossier Modal */}
      {isDossierModalOpen && selectedSchool && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-600 text-white flex items-center justify-center font-bold text-sm">
                  IC
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold leading-tight">
                    Institution Verification Dossier
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    ID Cardo National Compliance Check (§4.2)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDossierModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
              {/* School Core Profile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-base">{selectedSchool.name}</span>
                  <StatusChip status="pending" customLabel="Pending Review" />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-200/60">
                  <div><strong>UDISE+ Code:</strong> <span className="font-mono">{selectedSchool.udise}</span></div>
                  <div><strong>Student Count:</strong> {selectedSchool.studentCount.toLocaleString("en-IN")}</div>
                  <div><strong>Principal / Rep:</strong> {selectedSchool.contactPerson}</div>
                  <div><strong>Official Phone:</strong> {selectedSchool.contactPhone}</div>
                  <div className="col-span-2"><strong>Email:</strong> {selectedSchool.contactEmail}</div>
                  <div className="col-span-2"><strong>Full Address:</strong> {selectedSchool.city}, {selectedSchool.district}, {selectedSchool.state} - PIN {selectedSchool.pincode}</div>
                </div>
              </div>

              {/* Uploaded Certificate Proof */}
              <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-xs uppercase tracking-wide text-slate-700 block">
                  Institutional Proof of Authorization
                </span>
                <div className="p-3 rounded-lg bg-slate-100/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-violet-600 shrink-0" />
                    <span className="font-medium text-slate-800">{selectedSchool.certificateDoc}</span>
                  </div>
                  <span className="text-[11px] text-blue-600 font-semibold cursor-pointer hover:underline">
                    Preview PDF
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 italic">
                  Document scanned: Board affiliation & government recognition certificate verified against state gazette records.
                </p>
              </div>

              {/* Allocation Outcome Preview */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase tracking-wide text-blue-900">
                    Deterministic Reseller Allocation (Rule Outcome §2.3)
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                    Explainable Rule Match
                  </span>
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  <div><strong>Matched Reseller:</strong> {selectedSchool.autoAssignedReseller.name}</div>
                  <div><strong>Permanent Reseller ID:</strong> <span className="font-mono text-blue-700 font-semibold">{selectedSchool.autoAssignedReseller.id}</span></div>
                  <div><strong>Matching Criteria:</strong> {selectedSchool.autoAssignedReseller.matchType}</div>
                </div>

                <div className="p-2.5 rounded bg-white/80 border border-blue-100 text-[11px] text-slate-500">
                  <Info className="w-3.5 h-3.5 text-blue-600 inline mr-1" />
                  Upon approval, this school is immediately bound to {selectedSchool.autoAssignedReseller.name}. Future territory modifications will not silently move this assignment.
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDossierModalOpen(false)}
              >
                Cancel
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIsDossierModalOpen(false);
                    alert("Request for additional affiliation documentation sent to school principal.");
                  }}
                >
                  Request More Info
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-violet-600 hover:bg-violet-700"
                  isLoading={isVerifying}
                  onClick={() => handleApproveSchool(selectedSchool.id)}
                >
                  Approve & Allocate Reseller
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
