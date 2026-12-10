"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import schoolService from "@/services/schoolService";
import {
  FileCode,
  Plus,
  ShieldAlert,
  Save,
  CheckCircle2,
  Trash2,
  Eye,
  Lock,
  Sparkles,
  HelpCircle,
  AlertTriangle,
  MoveVertical,
} from "@/components/ui/icons";

export default function FormBuilderPage() {
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // New field form state
  const [newField, setNewField] = useState({
    label: "",
    name: "",
    type: "text",
    category: "custom",
    required: false,
    visibleToTeacher: true,
    printOnCard: false,
    options: "",
  });

  useEffect(() => {
    schoolService.getFormFields().then((data) => {
      setFields(data);
      setIsLoading(false);
    });
  }, []);

  const handleToggle = (id, key) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [key]: !f[key] } : f))
    );
    setIsSaved(false);
  };

  const handleDeleteField = (id) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    setIsSaved(false);
  };

  const handleAddField = (e) => {
    e.preventDefault();
    if (!newField.label) return;

    const id = `fld_${Date.now()}`;
    const name = newField.label.toLowerCase().replace(/[^a-z0-9]/g, "_");
    const created = {
      id,
      label: newField.label,
      name,
      type: newField.type,
      category: "custom",
      required: newField.required,
      visibleToTeacher: newField.visibleToTeacher,
      printOnCard: newField.printOnCard,
      options: newField.options
        ? newField.options.split(",").map((s) => s.trim())
        : null,
    };

    setFields((prev) => [...prev, created]);
    setShowAddModal(false);
    setNewField({
      label: "",
      name: "",
      type: "text",
      category: "custom",
      required: false,
      visibleToTeacher: true,
      printOnCard: false,
      options: "",
    });
    setIsSaved(false);
  };

  const handleSaveSchema = () => {
    schoolService.updateFormFields(fields).then(() => {
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    });
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Dynamic Form Builder"
        subtitle="Configure student registration data attributes, teacher access, and card print flags."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              {previewMode ? "Edit Schema" : "Student View Preview"}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              Add Custom Attribute
            </button>
            <button
              onClick={handleSaveSchema}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                  Schema Saved
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save & Publish
                </>
              )}
            </button>
          </div>
        }
      >
        <p className="mb-4 text-xs text-[var(--text-muted)] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>
            DPDP Act 2023 rules enforced: Aadhaar, biometric IDs, and religious fields are automatically blocked, and parent consent is required before print.
          </span>
        </p>

        {previewMode ? (
          /* PREVIEW SIMULATOR */
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs p-6 max-w-3xl mx-auto">
            <div className="pb-4 mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Student Data Collection Form Preview
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Live preview of how the form renders for Class Teachers &
                  Parents
                </p>
              </div>
              <span className="text-xs px-2.5 py-1 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded-full font-medium">
                Academic Cycle 2026-27
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className={`p-3 rounded-lg border ${
                    field.printOnCard
                      ? "border-[#18181B]/40 dark:border-[#F4F4F5]/40 bg-[var(--bg-workspace)]"
                      : "border-slate-200 bg-slate-50/30"
                  }`}
                >
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    {field.label}{" "}
                    {field.required && (
                      <span className="text-red-500">*</span>
                    )}
                    {field.printOnCard && (
                      <span className="ml-2 text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-normal">
                        Prints on ID
                      </span>
                    )}
                  </label>
                  {field.type === "dropdown" ? (
                    <select
                      disabled
                      className="w-full text-xs p-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded"
                    >
                      <option>Select an option...</option>
                      {field.options?.map((opt, i) => (
                        <option key={i}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      disabled
                      placeholder={`Enter ${field.label.toLowerCase()}...`}
                      className="w-full text-xs p-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded text-[var(--text-muted)] cursor-not-allowed"
                    />
                  )}
                  <div className="mt-1 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                    <span>Type: {field.type}</span>
                    <span>
                      {field.visibleToTeacher
                        ? "Teacher Editable"
                        : "Admin Only"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* FIELD CONFIGURATION TABLE */
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
            <div className="p-4 bg-[var(--bg-workspace)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Configured Student Data Schema ({fields.length} Attributes)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  System fields are mandatory for core ID issuance; custom
                  fields can be toggled for printing.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-md">
                  <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  System Locked
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-md">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  Prints on Card
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Field Attribute Name</th>
                    <th className="py-3 px-3">Data Type</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 text-center">Required</th>
                    <th className="py-3 px-3 text-center">
                      Visible to Teacher
                    </th>
                    <th className="py-3 px-3 text-center">Print on ID Card</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {fields.map((field) => {
                    const isSystem = field.category === "system";
                    return (
                      <tr
                        key={field.id}
                        className="hover:bg-[var(--bg-workspace)] transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                            {field.label}
                            {isSystem && (
                              <Lock
                                className="w-3.5 h-3.5 text-[var(--text-muted)]"
                                title="System Core Field (Locked)"
                              />
                            )}
                          </div>
                          <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                            {field.name}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] tabular-nums text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                            {field.type}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {isSystem ? (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-medium text-[11px]">
                              System Standard
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-medium text-[11px] border border-[var(--border-subtle)]">
                              Custom School
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={field.required}
                            disabled={isSystem}
                            onChange={() => handleToggle(field.id, "required")}
                            className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25 cursor-pointer disabled:opacity-50"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={field.visibleToTeacher}
                            disabled={isSystem}
                            onChange={() =>
                              handleToggle(field.id, "visibleToTeacher")
                            }
                            className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25 cursor-pointer disabled:opacity-50"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={field.printOnCard}
                            onChange={() =>
                              handleToggle(field.id, "printOnCard")
                            }
                            className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {isSystem ? (
                            <span className="text-[var(--text-muted)] text-xs italic">
                              Locked
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDeleteField(field.id)}
                              className="text-[var(--text-muted)] hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                              title="Delete custom field"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ADD CUSTOM FIELD MODAL */}
        <Modal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            setNewField({
              label: "",
              name: "",
              type: "text",
              category: "custom",
              required: false,
              visibleToTeacher: true,
              printOnCard: false,
              options: "",
            });
          }}
          size="sm"
          isDirty={Boolean(newField.label.trim() || newField.options.trim())}
          titleId="add-attribute-modal-title"
        >
          <form onSubmit={handleAddField} className="flex flex-col flex-1 min-h-0">
            <Modal.Header
              titleId="add-attribute-modal-title"
              title="Add Custom School Attribute"
              onClose={() => {
                setShowAddModal(false);
                setNewField({
                  label: "",
                  name: "",
                  type: "text",
                  category: "custom",
                  required: false,
                  visibleToTeacher: true,
                  printOnCard: false,
                  options: "",
                });
              }}
            />

            <Modal.Body className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Attribute Label *
                </label>
                <input
                  type="text"
                  required
                  value={newField.label}
                  onChange={(e) =>
                    setNewField({ ...newField, label: e.target.value })
                  }
                  placeholder="e.g. Bus Stop / Route No."
                  className="w-full p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Data Type
                  </label>
                  <select
                    value={newField.type}
                    onChange={(e) =>
                      setNewField({ ...newField, type: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  >
                    <option value="text">Text String</option>
                    <option value="number">Numeric</option>
                    <option value="dropdown">Dropdown Select</option>
                    <option value="date">Date</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    disabled
                    value="Custom School"
                    className="w-full p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-muted)] rounded-lg"
                  />
                </div>
              </div>

              {newField.type === "dropdown" && (
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Dropdown Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newField.options}
                    onChange={(e) =>
                      setNewField({ ...newField, options: e.target.value })
                    }
                    placeholder="Red, Blue, Green, Yellow"
                    className="w-full p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                </div>
              )}

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newField.required}
                    onChange={(e) =>
                      setNewField({ ...newField, required: e.target.checked })
                    }
                    className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25"
                  />
                  <span className="text-[var(--text-secondary)] font-medium">
                    Mandatory field (Required)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newField.visibleToTeacher}
                    onChange={(e) =>
                      setNewField({
                        ...newField,
                        visibleToTeacher: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25"
                  />
                  <span className="text-[var(--text-secondary)] font-medium">
                    Visible & editable by assigned Class Teacher
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newField.printOnCard}
                    onChange={(e) =>
                      setNewField({
                        ...newField,
                        printOnCard: e.target.checked,
                      })
                    }
                    className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25"
                  />
                  <span className="text-blue-700 dark:text-blue-400 font-semibold">
                    Print on physical ID Card surface
                  </span>
                </label>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setNewField({
                    label: "",
                    name: "",
                    type: "text",
                    category: "custom",
                    required: false,
                    visibleToTeacher: true,
                    printOnCard: false,
                    options: "",
                  });
                }}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Add Attribute
              </Button>
            </Modal.Footer>
          </form>
        </Modal>
      </PageContainer>
    </AppShell>
  );
}
