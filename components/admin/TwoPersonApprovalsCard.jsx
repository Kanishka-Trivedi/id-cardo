"use client";

import React, { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ShieldAlert, UserCheck, AlertTriangle, CheckCircle2, Clock, Check } from "lucide-react";
import { TWO_PERSON_APPROVAL_QUEUE } from "@/data/mockAdminData";

export default function TwoPersonApprovalsCard({ onApproved }) {
  const [items, setItems] = useState(TWO_PERSON_APPROVAL_QUEUE);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const handleOpenAuth = (item) => {
    setSelectedItem(item);
    setIsConfirmOpen(true);
  };

  const handleConfirmAuthorization = () => {
    setIsConfirmOpen(false);
    if (selectedItem) {
      setItems((prev) => prev.filter((i) => i.id !== selectedItem.id));
      setToastMessage(`Secondary approval recorded for "${selectedItem.actionType}". Dual-custody audit log updated.`);
      onApproved?.(selectedItem);
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  return (
    <Card className="border-amber-200/90 bg-white">
      <Card.Header>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Card.Title>Separation of Duties & Two-Person Approvals (§4)</Card.Title>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {items.length} Pending Sign-Off
              </span>
            </div>
            <Card.Description>
              Governance control: Creator cannot alone approve resellers. High-impact operations (refunds, reassignments, KYC) require secondary officer sign-off.
            </Card.Description>
          </div>

          <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
            Dual-Custody Policy
          </span>
        </div>
      </Card.Header>

      <Card.Body className="p-0">
        {toastMessage && (
          <div className="p-3 mx-4 my-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              ✕
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
            No secondary approvals pending. All dual-custody tasks are up to date.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">
                      {item.actionType}
                    </span>
                    <span className="text-xs font-mono font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Target: {item.entity}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                    {item.details}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                    <span>Initiated by: <strong className="text-slate-600 font-sans">{item.initiatedBy}</strong></span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.initiatedAt}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <Button
                    variant="warning"
                    size="sm"
                    leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                    onClick={() => handleOpenAuth(item)}
                  >
                    Authorize Sign-Off
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card.Body>

      <Card.Footer>
        <span className="text-xs text-slate-500">
          Rule §4: A single administrator account is technically prohibited from executing both initiation and finalization.
        </span>
      </Card.Footer>

      {/* Accessible Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmAuthorization}
        severity="medium"
        title={`Confirm ${selectedItem?.actionType}`}
        description={`You are providing secondary officer authorization for ${selectedItem?.entity}. This action will be permanently recorded in the tamper-evident audit ledger.`}
        confirmLabel="Confirm Authorization"
        cancelLabel="Review Later"
      />
    </Card>
  );
}
