"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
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
} from "lucide-react";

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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm transition-colors"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              {previewMode ? "Edit Schema" : "Student View Preview"}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Custom Attribute
            </button>
            <button
              onClick={handleSaveSchema}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Schema Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save & Publish
                </>
              )}
            </button>
          </div>
        }
      >
        {/* DPDP ACT 2023 STATUTORY INVARIANT BANNER */}
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <span className="font-semibold text-amber-900">
                Statutory Invariant (DPDP Act 2023 Compliance):
              </span>{" "}
              <span className="text-amber-800">
                Aadhaar card numbers, biometric IDs, and religious beliefs are
                strictly forbidden from form fields and physical card surfaces.
                All student fields configured here require documented parent /
                guardian consent before physical PVC print spooling.
              </span>
            </div>
          </div>
        </div>

        {previewMode ? (
          /* PREVIEW SIMULATOR */
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-4 mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Student Data Collection Form Preview
                </h3>
                <p className="text-xs text-slate-500">
                  Live preview of how the form renders for Class Teachers &
                  Parents
                </p>
              </div>
              <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full font-medium">
                Academic Cycle 2026-27
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className={`p-3 rounded-lg border ${
                    field.printOnCard
                      ? "border-blue-200 bg-blue-50/30"
                      : "border-slate-200 bg-slate-50/30"
                  }`}
                >
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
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
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded"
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
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded text-slate-400 cursor-not-allowed"
                    />
                  )}
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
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
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Configured Student Data Schema ({fields.length} Attributes)
                </h3>
                <p className="text-xs text-slate-500">
                  System fields are mandatory for core ID issuance; custom
                  fields can be toggled for printing.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-md">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  System Locked
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  Prints on Card
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/60 text-slate-600 uppercase tracking-wider font-semibold">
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
                <tbody className="divide-y divide-slate-200">
                  {fields.map((field) => {
                    const isSystem = field.category === "system";
                    return (
                      <tr
                        key={field.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 flex items-center gap-2">
                            {field.label}
                            {isSystem && (
                              <Lock
                                className="w-3.5 h-3.5 text-slate-400"
                                title="System Core Field (Locked)"
                              />
                            )}
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            {field.name}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-slate-700 border border-slate-200">
                            {field.type}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {isSystem ? (
                            <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700 font-medium text-[11px]">
                              System Standard
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium text-[11px] border border-blue-100">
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
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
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
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={field.printOnCard}
                            onChange={() =>
                              handleToggle(field.id, "printOnCard")
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {isSystem ? (
                            <span className="text-slate-400 text-xs italic">
                              Locked
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDeleteField(field.id)}
                              className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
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
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Add Custom School Attribute
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddField} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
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
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Data Type
                    </label>
                    <select
                      value={newField.type}
                      onChange={(e) =>
                        setNewField({ ...newField, type: e.target.value })
                      }
                      className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="text">Text String</option>
                      <option value="number">Numeric</option>
                      <option value="dropdown">Dropdown Select</option>
                      <option value="date">Date</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Custom School"
                      className="w-full p-2.5 border border-slate-200 bg-slate-50 text-slate-500 rounded-lg"
                    />
                  </div>
                </div>

                {newField.type === "dropdown" && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Dropdown Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newField.options}
                      onChange={(e) =>
                        setNewField({ ...newField, options: e.target.value })
                      }
                      placeholder="Red, Blue, Green, Yellow"
                      className="w-full p-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newField.required}
                      onChange={(e) =>
                        setNewField({ ...newField, required: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">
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
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-700 font-medium">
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
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-blue-800 font-semibold">
                      Print on physical ID Card surface
                    </span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Attribute
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
