"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  Layers,
  Plus,
  Users,
  Search,
  CheckCircle2,
  Info,
} from "@/components/ui/icons";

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
              className=""
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsModalOpen(true)}
            >
              Add Class
            </Button>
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

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls.id} className="p-5 space-y-3 hover:shadow-2xs transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-[var(--text-primary)] text-base">{cls.grade}</h3>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    Assigned Teacher: <strong>{cls.classTeacher}</strong>
                  </div>
                </div>
                <span className="tabular-nums text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2 py-0.5 rounded">
                  {cls.totalStudents} Students
                </span>
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">Active Sections</div>
                <div className="flex flex-wrap gap-1.5">
                  {cls.sections.map((sec, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded text-xs font-medium border border-[var(--border-subtle)]"
                    >
                      Section {sec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">ID Production Stage:</span>
                <span className="font-semibold text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded text-[11px]">
                  {cls.idCardStatus}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </PageContainer>

      {/* Add Class Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFormData({ grade: "", sectionsInput: "A, B", classTeacher: "" });
        }}
        size="sm"
        isDirty={Boolean(formData.grade.trim() || formData.classTeacher.trim())}
        titleId="add-class-modal-title"
      >
        <form onSubmit={handleCreateClass} className="flex flex-col flex-1 min-h-0">
          <Modal.Header
            titleId="add-class-modal-title"
            title="Add New Class & Sections"
            subtitle="Define a grade level and split into cohorts."
            onClose={() => {
              setIsModalOpen(false);
              setFormData({ grade: "", sectionsInput: "A, B", classTeacher: "" });
            }}
          />

          <Modal.Body className="space-y-3.5 text-xs sm:text-sm">
            <div className="space-y-1">
              <label className="font-semibold text-[var(--text-secondary)] text-xs">Grade Level / Class Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Class 5"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--text-secondary)] text-xs">Sections (Comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. A, B, C"
                value={formData.sectionsInput}
                onChange={(e) => setFormData({ ...formData, sectionsInput: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--text-secondary)] text-xs">Class Teacher / Assigned Staff</label>
              <input
                type="text"
                placeholder="e.g. Mrs. Priya Mehra"
                value={formData.classTeacher}
                onChange={(e) => setFormData({ ...formData, classTeacher: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setFormData({ grade: "", sectionsInput: "A, B", classTeacher: "" });
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Create Class
            </Button>
          </Modal.Footer>
        </form>
      </Modal>
    </AppShell>
  );
}
