"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  Layers,
  Plus,
  Users,
  Search,
  CheckCircle2,
  X,
  Info,
} from "lucide-react";

export default function SchoolClassesPage() {
  const { workflowState, addSchoolClass } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [classes, setClasses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ grade: "", sectionsInput: "A, B", classTeacher: "" });
  const [toast, setToast] = useState(null);

  const fetchClasses = () => {
    if (isCustomSchool) {
      setClasses(workflowState.customClasses || []);
    } else {
      schoolService.getClasses().then((data) => setClasses(data));
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [isCustomSchool, workflowState?.customClasses]);

  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!formData.grade.trim()) return;

    const sections = formData.sectionsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const payload = {
      grade: formData.grade.trim(),
      sections: sections.length > 0 ? sections : ["A"],
      classTeacher: formData.classTeacher.trim() || "Assigned Class Teacher",
    };

    if (isCustomSchool) {
      const cls = addSchoolClass(payload);
      setIsModalOpen(false);
      setFormData({ grade: "", sectionsInput: "A, B", classTeacher: "" });
      setToast(`Class "${cls.grade}" with sections ${sections.join(", ")} created successfully.`);
      setTimeout(() => setToast(null), 4000);
      return;
    }

    schoolService
      .createClass(payload)
      .then((cls) => {
        fetchClasses();
        setIsModalOpen(false);
        setFormData({ grade: "", sectionsInput: "A, B", classTeacher: "" });
        setToast(`Class "${cls.grade}" with sections ${sections.join(", ")} created successfully.`);
        setTimeout(() => setToast(null), 4000);
      });
  };

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Grade Levels, Classes & Sections"
        subtitle="Organize student cohorts, configure section splits (A/B/C), and assign class teachers for data collection and mobile photo capture."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="school" />
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsModalOpen(true)}
            >
              Add Class
            </Button>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Classes, section breakdowns, and assigned teachers are synthetic models for UI/UX validation.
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

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls.id} className="p-5 space-y-3 hover:shadow-xs transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{cls.grade}</h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Assigned Teacher: <strong>{cls.classTeacher}</strong>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  {cls.totalStudents} Students
                </span>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="text-[11px] font-semibold text-slate-400 uppercase">Active Sections</div>
                <div className="flex flex-wrap gap-1.5">
                  {cls.sections.map((sec, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium border border-slate-200"
                    >
                      Section {sec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">ID Production Stage:</span>
                <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[11px]">
                  {cls.idCardStatus}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </PageContainer>

      {/* Add Class Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Add New Class & Sections</h3>
                <p className="text-xs text-slate-500 mt-0.5">Define a grade level and split into cohorts.</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-3.5 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Grade Level / Class Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Class 5"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Sections (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. A, B, C"
                  value={formData.sectionsInput}
                  onChange={(e) => setFormData({ ...formData, sectionsInput: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 text-xs">Class Teacher / Assigned Staff</label>
                <input
                  type="text"
                  placeholder="e.g. Mrs. Priya Mehra"
                  value={formData.classTeacher}
                  onChange={(e) => setFormData({ ...formData, classTeacher: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Create Class
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
