"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  UserPlus,
  ArrowLeft,
  Save,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

export default function AddStudentPage() {
  const router = useRouter();
  const { workflowState, addRosterStudent } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const customClasses = workflowState?.customClasses || [];
  const defaultClass = customClasses[0];

  const [formData, setFormData] = useState({
    name: "",
    classId: defaultClass?.id || "class-6a",
    classGrade: defaultClass?.grade || "Class 6",
    section: defaultClass?.sections?.[0] || "A",
    rollNo: "",
    dob: "",
    gender: "Male",
    bloodGroup: "",
    emergencyContact: "",
    fatherName: "",
    motherName: "",
    address: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    if (isCustomSchool) {
      const newStu = addRosterStudent(formData);
      setIsSubmitting(false);
      setSuccessToast(`Student ${newStu.name} added to ${newStu.classGrade}-${newStu.section}!`);
      setTimeout(() => {
        router.push("/teacher/students");
      }, 900);
      return;
    }

    teacherService.createStudent(formData).then((newStu) => {
      setIsSubmitting(false);
      setSuccessToast(`Student ${newStu.name} added to ${newStu.classGrade}-${newStu.section}!`);
      setTimeout(() => {
        router.push(`/teacher/classes/${newStu.classId}`);
      }, 1200);
    });
  };

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Register New Student"
        subtitle="Add a student record to your assigned classroom cohort for identity card generation."
        actions={
          <Link
            href="/teacher/students"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Roster</span>
          </Link>
        }
      >
        {successToast && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* DPDP ACT ADVISORY */}
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong>Statutory Compliance (DPDP Act 2023):</strong> Do not
              record or request Aadhaar numbers. A parent digital consent link
              will be dispatched to the provided emergency phone upon
              registration.
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Student Identity & Classroom Assignment
              </h3>
              <p className="text-xs text-slate-500">
                You can only register students into your assigned sections.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Assigned Cohort *
                </label>
                <select
                  value={formData.classId}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (isCustomSchool && customClasses.length > 0) {
                      const matched = customClasses.find((c) => c.id === val) || customClasses[0];
                      setFormData({
                        ...formData,
                        classId: matched.id,
                        classGrade: matched.grade,
                        section: matched.sections?.[0] || "A",
                      });
                    } else {
                      setFormData({
                        ...formData,
                        classId: val,
                        classGrade: "Class 6",
                        section: val === "class-6a" ? "A" : "B",
                      });
                    }
                  }}
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                >
                  {isCustomSchool && customClasses.length > 0 ? (
                    customClasses.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.grade} - Section {cls.sections?.[0] || "A"} (Assigned)
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="class-6a">Class 6 - Section A (Assigned)</option>
                      <option value="class-6b">Class 6 - Section B (Assigned)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Class Roll Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 07"
                  value={formData.rollNo}
                  onChange={(e) =>
                    setFormData({ ...formData, rollNo: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="First and last name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15 Aug 2014"
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({ ...formData, gender: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Blood Group (Mandatory for Card Print)
                </label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) =>
                    setFormData({ ...formData, bloodGroup: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white font-mono"
                >
                  <option value="">-- Select Blood Group --</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Parent Emergency Phone (SMS Consent) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="+91 98000 00000"
                  value={formData.emergencyContact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContact: e.target.value,
                    })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Father / Guardian Name
                </label>
                <input
                  type="text"
                  placeholder="Guardian name"
                  value={formData.fatherName}
                  onChange={(e) =>
                    setFormData({ ...formData, fatherName: e.target.value })
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Residential Address (Printed on Card Back)
              </label>
              <textarea
                rows={2}
                placeholder="House no, street, locality, city"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
              <Link
                href="/teacher/students"
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-cyan-600 text-white rounded-lg font-bold hover:bg-cyan-700 inline-flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                Register Student
              </button>
            </div>
          </form>
        </div>
      </PageContainer>
    </AppShell>
  );
}
