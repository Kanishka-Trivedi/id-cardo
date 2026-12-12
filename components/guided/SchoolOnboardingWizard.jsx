"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  SCHOOL_ONBOARDING_STEPS,
  STEP_STATES,
  ROLE_LABELS,
} from "@/services/workflowEngine";
import { platformService } from "@/services/platformService";
import schoolService from "@/services/schoolService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/shadcn/card";
import { Button } from "@/components/ui/shadcn/button";
import { Badge } from "@/components/ui/shadcn/badge";
import { Input, Label, Textarea } from "@/components/ui/shadcn/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Checkbox,
  Switch,
} from "@/components/ui/shadcn/controls";
import {
  Progress,
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/components/ui/shadcn/feedback";
import OrderLifecycleDrawer from "./OrderLifecycleDrawer";
import {
  CheckCircle2,
  Clock,
  Lock,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Save,
  Building2,
  ShieldCheck,
  Store,
  Sparkles,
  Users,
} from "@/components/ui/icons";

const STATUS_BADGE = {
  completed: { label: "Completed", variant: "success" },
  approved: { label: "Approved", variant: "success" },
  saved: { label: "Draft Saved", variant: "info" },
  submitted: { label: "Submitted", variant: "info" },
  in_progress: { label: "In Progress", variant: "info" },
  waiting: { label: "Waiting External", variant: "warning" },
  blocked: { label: "Blocked", variant: "secondary" },
  rejected: { label: "Returned", variant: "destructive" },
  viewed: { label: "Viewed", variant: "outline" },
  not_started: { label: "Pending", variant: "outline" },
};

/**
 * 12-Step First-Time School Onboarding Wizard + Existing-School Setup Recognition View.
 * Built strictly with shadcn/ui components.
 */
export default function SchoolOnboardingWizard() {
  const {
    workflowState,
    onboardingProgress,
    markStepViewed,
    saveOnboardingDraft,
    submitVerificationForAdmin,
    adminApproveVerification,
    finalizeSchoolOnboarding,
    addSchoolClass,
    inviteTeacherStaff,
    switchScenario,
    getNextAction,
  } = useWorkflow();

  const stepsMap = workflowState.schoolOnboardingSteps || {};
  const draft = workflowState.schoolOnboardingDraft || {};
  const isCustomSchool = workflowState.scenario !== "existing_school";

  // Pick first incomplete step on load so incomplete onboarding resumes seamlessly
  const initialIndex = Math.max(
    0,
    SCHOOL_ONBOARDING_STEPS.findIndex(
      (s) => stepsMap[s.id]?.status !== STEP_STATES.COMPLETED
    )
  );
  const [stepIdx, setStepIdx] = useState(initialIndex === -1 ? 0 : initialIndex);
  const [formState, setFormState] = useState(draft);
  const [errorMsg, setErrorMsg] = useState("");
  const [inspectOrderId, setInspectOrderId] = useState(null);
  const [classes, setClasses] = useState([]);
  const [staff, setStaff] = useState([]);
  const [newClassInput, setNewClassInput] = useState({ grade: "", sections: "A, B", teacher: "" });
  const [newStaffInput, setNewStaffInput] = useState({ name: "", email: "", scope: "Class 6A" });

  useEffect(() => {
    setFormState(workflowState.schoolOnboardingDraft || {});
  }, [workflowState.schoolOnboardingDraft]);

  useEffect(() => {
    if (isCustomSchool) {
      setClasses(workflowState.customClasses || []);
      setStaff(workflowState.customStaff || []);
    } else {
      schoolService.getClasses().then(setClasses);
      schoolService.getStaff().then(setStaff);
    }
  }, [isCustomSchool, workflowState.customClasses, workflowState.customStaff]);

  const [allocationPreview, setAllocationPreview] = useState(
    formState.previewReseller || null
  );

  useEffect(() => {
    const reg = workflowState.registeredSchoolRecord;
    if (formState.previewReseller?.resellerId) {
      setAllocationPreview(formState.previewReseller);
      return;
    }
    if (reg?.assignedResellerId) {
      setAllocationPreview({
        matched: true,
        resellerId: reg.assignedResellerId,
        resellerName: reg.assignedResellerName,
        level: reg.allocationType || "Assigned Territory Reseller",
        explanation: `Assigned partner ${reg.assignedResellerName} (${reg.assignedResellerId}) for campus PIN ${reg.pincode}.`,
      });
      return;
    }
    const pin = String(formState.pincode || "").trim();
    if (pin.length >= 5) {
      let active = true;
      platformService
        .simulateAllocation(pin, formState.district, formState.state)
        .then((res) => {
          if (active) setAllocationPreview(res);
        });
      return () => {
        active = false;
      };
    }
    setAllocationPreview(null);
  }, [
    formState.pincode,
    formState.district,
    formState.state,
    formState.previewReseller,
    workflowState.registeredSchoolRecord,
  ]);

  const currentStep = SCHOOL_ONBOARDING_STEPS[stepIdx] || SCHOOL_ONBOARDING_STEPS[0];

  useEffect(() => {
    if (!workflowState.schoolSetupComplete && currentStep?.id) {
      markStepViewed(currentStep.id);
    }
  }, [currentStep?.id, workflowState.schoolSetupComplete, markStepViewed]);

  // Existing-school recognition: clean operational workspace with one clear next step & compact Setup Overview
  if (workflowState.schoolSetupComplete) {
    const nextAction = getNextAction("school");
    const activeOrder = nextAction?.orderId
      ? (workflowState.orders || []).find((o) => o.id === nextAction.orderId)
      : (workflowState.orders || [])[0] || null;

    const overviewMilestones = [
      {
        id: "profile",
        title: "School Profile",
        href: "/school/profile",
        completed: stepsMap.profile?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "verification",
        title: "Institutional Verification",
        href: "/school/profile",
        completed: stepsMap.verification?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "reseller",
        title: "Reseller Assignment",
        href: "/school/profile",
        completed: stepsMap.reseller?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "classes",
        title: "Classes & Sections",
        href: "/school/classes",
        completed: stepsMap.classes?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "staff",
        title: "Staff & Teachers",
        href: "/school/staff",
        completed: stepsMap.staff?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "collection",
        title: "Student Data Collection",
        href: "/school/students",
        completed: stepsMap.collection?.status === STEP_STATES.COMPLETED,
      },
      {
        id: "consent",
        title: "Permissions & Consent",
        href: "/school/sharing",
        completed:
          stepsMap.consent?.status === STEP_STATES.COMPLETED &&
          stepsMap.sharing?.status === STEP_STATES.COMPLETED,
      },
    ];

    const isWaitingOnOrder =
      nextAction?.status === "waiting" ||
      (Boolean(activeOrder) && nextAction?.actionRoute !== "/school/orders/new");

    const statusIndicatorLabel =
      nextAction?.status === "blocked"
        ? "Action Required"
        : nextAction?.status === "waiting"
        ? `Waiting on ${nextAction.responsibleRole}`
        : nextAction?.status === "ready"
        ? "Ready"
        : nextAction?.responsibleRole || "Next Step";

    return (
      <>
        <div className="space-y-5">
          {/* Compact Completion Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>School setup complete</span>
              </span>
              <span className="text-[var(--text-muted)] hidden sm:inline">·</span>
              <span className="text-xs text-[var(--text-muted)]">
                Your institution is ready to manage student ID card orders.
              </span>
            </div>
            <button
              type="button"
              onClick={() => switchScenario("new_school")}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline cursor-pointer shrink-0"
            >
              Preview Onboarding Wizard
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Primary Focus: Recommended Next Action */}
            <section
              aria-label="Recommended Next Action"
              className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span>Recommended Next Action</span>
                  <span>·</span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      nextAction?.status === "blocked"
                        ? "text-red-700 dark:text-red-400"
                        : nextAction?.status === "waiting"
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        nextAction?.status === "blocked"
                          ? "bg-red-600"
                          : nextAction?.status === "waiting"
                          ? "bg-amber-500"
                          : "bg-emerald-600"
                      }`}
                    />
                    <span>{statusIndicatorLabel}</span>
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] tracking-tight pt-1">
                  {nextAction?.title}
                </h2>
                {nextAction?.explanation && (
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {nextAction.explanation}
                  </p>
                )}
              </div>

              {activeOrder && (
                <div className="px-3.5 py-3 rounded-lg bg-[var(--bg-workspace)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="tabular-nums font-medium text-[var(--text-primary)]">
                        {activeOrder.id}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-secondary)] truncate">
                        {activeOrder.orderName}
                      </span>
                    </div>
                    <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                      {activeOrder.studentCount} cards · {nextAction?.progress || 0}%
                    </span>
                  </div>
                  <Progress value={nextAction?.progress || 0} className="h-1.5" />
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                {activeOrder && nextAction?.actionRoute === "/school/orders" ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setInspectOrderId(activeOrder.id)}
                  >
                    <span>{nextAction?.actionLabel || "Inspect Order Progress"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Button asChild variant="primary" size="sm">
                    <Link href={nextAction?.actionRoute || "/school/orders"}>
                      <span>{nextAction?.actionLabel || "Inspect Order Progress"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                )}

                {isWaitingOnOrder ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/school/orders">View Orders</Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href={nextAction?.secondaryRoute || "/school/orders"}>
                      {nextAction?.secondaryLabel || "View Orders"}
                    </Link>
                  </Button>
                )}
              </div>
            </section>

            {/* Secondary: Compact Setup Overview */}
            <aside
              aria-label="Setup Overview"
              className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Setup Overview
                </h3>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {overviewMilestones.filter((m) => m.completed).length}/{overviewMilestones.length} complete
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {overviewMilestones.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group flex items-center justify-between gap-3 py-2.5 text-xs hover:text-[var(--text-primary)] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      )}
                      <span className="font-medium text-[var(--text-primary)] truncate">
                        {item.title}
                      </span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0 transition-colors" />
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </div>

        <OrderLifecycleDrawer
          orderId={inspectOrderId}
          open={Boolean(inspectOrderId)}
          onOpenChange={(open) => {
            if (!open) setInspectOrderId(null);
          }}
          viewerRole="school"
        />
      </>
    );
  }

  const isVerificationComplete =
    stepsMap.verification?.status === STEP_STATES.COMPLETED;

  const validateCurrentStep = () => {
    setErrorMsg("");
    if (currentStep.id === "profile") {
      if (!formState.schoolName?.trim() || !formState.udise?.trim() || !formState.pincode?.trim() || !formState.principalEmail?.trim()) {
        setErrorMsg("Please fill School Name, UDISE+ code, Postal PIN, and Principal Email before continuing.");
        return false;
      }
      if (!/^\d{6}$/.test(String(formState.pincode).trim())) {
        setErrorMsg("Enter a valid 6-digit Indian Postal PIN so deterministic reseller allocation can run.");
        return false;
      }
    }
    if (currentStep.id === "verification") {
      if (!formState.termsAccepted) {
        setErrorMsg("Please accept the institutional data-processing terms before submitting verification.");
        return false;
      }
      if (stepsMap.verification?.status !== STEP_STATES.WAITING && stepsMap.verification?.status !== STEP_STATES.COMPLETED) {
        submitVerificationForAdmin(formState);
      }
    }
    if (currentStep.id === "reseller" && !isVerificationComplete) {
      setErrorMsg("Mandatory prerequisite: Platform Admin must verify institutional documents before locking reseller assignment.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;

    if (currentStep.id === "welcome" || currentStep.id === "profile" || currentStep.id === "form" || currentStep.id === "consent" || currentStep.id === "sharing") {
      saveOnboardingDraft(currentStep.id, formState, true);
    } else if (currentStep.id === "classes" && classes.length > 0) {
      saveOnboardingDraft("classes", formState, true);
    } else if (currentStep.id === "staff" && staff.length > 0) {
      saveOnboardingDraft("staff", formState, true);
    } else if (currentStep.id === "collection") {
      saveOnboardingDraft("collection", formState, true);
    }

    if (stepIdx < SCHOOL_ONBOARDING_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    }
  };

  const handleSaveDraft = () => {
    saveOnboardingDraft(currentStep.id, formState, false);
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClassInput.grade.trim()) return;
    const sectionsList = newClassInput.sections.split(",").map((s) => s.trim()).filter(Boolean);
    const created = isCustomSchool
      ? addSchoolClass({
          grade: newClassInput.grade.trim(),
          sections: sectionsList.length > 0 ? sectionsList : ["A"],
          classTeacher: newClassInput.teacher.trim() || "Assigned Class Teacher",
        })
      : await schoolService.createClass({
          grade: newClassInput.grade.trim(),
          sections: sectionsList.length > 0 ? sectionsList : ["A"],
          classTeacher: newClassInput.teacher.trim() || "Assigned Class Teacher",
        });
    if (!isCustomSchool) {
      setClasses((prev) => [...prev, created]);
    }
    setNewClassInput({ grade: "", sections: "A, B", teacher: "" });
    saveOnboardingDraft("classes", formState, true);
  };

  const handleInviteStaff = async (e) => {
    e.preventDefault();
    if (!newStaffInput.name.trim() || !newStaffInput.email.trim()) return;
    const created = isCustomSchool
      ? inviteTeacherStaff({
          name: newStaffInput.name.trim(),
          email: newStaffInput.email.trim(),
          role: "Class Teacher",
          scope: newStaffInput.scope,
          assignedClasses: [newStaffInput.scope],
        })
      : await schoolService.inviteStaff({
          name: newStaffInput.name.trim(),
          email: newStaffInput.email.trim(),
          role: "Class Teacher",
          scope: newStaffInput.scope,
          assignedClasses: [newStaffInput.scope],
        });
    if (!isCustomSchool) {
      setStaff((prev) => [...prev, created]);
    }
    setNewStaffInput({ name: "", email: "", scope: classes[0] ? `${classes[0].grade} - ${classes[0].sections?.[0] || "A"}` : "Class 6A" });
    saveOnboardingDraft("staff", formState, true);
  };

  const renderStepContent = () => {
    switch (currentStep.id) {
      case "welcome":
        return (
          <div className="space-y-4">
            <Alert variant="info">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
              <div>
                <AlertTitle>Start Using ID Cardo — Guided School Setup</AlertTitle>
                <AlertDescription>
                  Complete this 12-step setup once to verify your school, confirm your exclusive reseller partner, configure your student data template, invite teachers, and authorize parent consents. Progress is saved automatically as draft.
                </AlertDescription>
              </div>
            </Alert>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-[var(--border-subtle)]">
                <Building2 className="w-4 h-4 text-blue-600 mb-2" />
                <div className="font-bold text-slate-900">1. Verify Institution</div>
                <p className="text-slate-600 mt-1">Register UDISE+ details & receive deterministic PIN reseller routing.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[var(--border-subtle)]">
                <Users className="w-4 h-4 text-cyan-600 mb-2" />
                <div className="font-bold text-slate-900">2. Configure & Collect</div>
                <p className="text-slate-600 mt-1">Set student fields (Aadhaar blocked), add classes, and invite teachers.</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[var(--border-subtle)]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mb-2" />
                <div className="font-bold text-slate-900">3. Approve & Order</div>
                <p className="text-slate-600 mt-1">Enable DPDP parent consents and authorize data sharing for card proofs.</p>
              </div>
            </div>
          </div>
        );

      case "profile":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ob-name">Official School Name *</Label>
              <Input
                id="ob-name"
                value={formState.schoolName || ""}
                onChange={(e) => setFormState({ ...formState, schoolName: e.target.value })}
                placeholder="e.g., Delhi Public School, R.K. Puram"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-udise">UDISE+ Code *</Label>
              <Input
                id="ob-udise"
                value={formState.udise || ""}
                onChange={(e) => setFormState({ ...formState, udise: e.target.value })}
                placeholder="11-digit UDISE code"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-pin">Campus Postal PIN *</Label>
              <Input
                id="ob-pin"
                value={formState.pincode || ""}
                onChange={(e) => setFormState({ ...formState, pincode: e.target.value })}
                placeholder="e.g., 110022"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-district">District / City</Label>
              <Input
                id="ob-district"
                value={formState.district || ""}
                onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                placeholder="e.g., South West Delhi"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-state">State</Label>
              <Input
                id="ob-state"
                value={formState.state || ""}
                onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                placeholder="e.g., Delhi NCR"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-pname">Principal Name</Label>
              <Input
                id="ob-pname"
                value={formState.principalName || ""}
                onChange={(e) => setFormState({ ...formState, principalName: e.target.value })}
                placeholder="Dr. Sunita Rao"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-pemail">Principal Official Email *</Label>
              <Input
                id="ob-pemail"
                type="email"
                value={formState.principalEmail || ""}
                onChange={(e) => setFormState({ ...formState, principalEmail: e.target.value })}
                placeholder="principal@school.edu.in"
              />
            </div>
          </div>
        );

      case "verification":
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">Institutional Recognition Document</span>
                <Badge variant={isVerificationComplete ? "success" : stepsMap.verification?.status === STEP_STATES.WAITING ? "warning" : "outline"}>
                  {isVerificationComplete
                    ? "Verified by Platform Admin"
                    : stepsMap.verification?.status === STEP_STATES.WAITING
                    ? "Waiting for Platform Admin"
                    : "Ready to Submit"}
                </Badge>
              </div>
              <Input
                value={formState.verificationDocName || "CBSE_Affiliation_Certificate_2026.pdf"}
                onChange={(e) => setFormState({ ...formState, verificationDocName: e.target.value })}
                placeholder="Recognition / UDISE document filename"
              />
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
                <Checkbox
                  checked={Boolean(formState.termsAccepted)}
                  onCheckedChange={(checked) => setFormState({ ...formState, termsAccepted: Boolean(checked) })}
                />
                <span>
                  I confirm that institutional details match official board records and accept ID Cardo DPDP data processing governance.
                </span>
              </label>
            </div>

            {stepsMap.verification?.status === STEP_STATES.WAITING && (
              <Alert variant="warning">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div className="space-y-2 flex-1">
                  <AlertTitle>Pending External Approval (Platform Admin)</AlertTitle>
                  <AlertDescription>
                    Your verification request is queued for Platform Admin review in{" "}
                    <Link href="/admin/schools" className="font-semibold underline">
                      /admin/schools
                    </Link>
                    . Dependent steps (Reseller Assignment) remain gated until verification completes.
                  </AlertDescription>
                  <div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => adminApproveVerification(true)}
                    >
                      Simulate Platform Admin Approval (Demo)
                    </Button>
                  </div>
                </div>
              </Alert>
            )}
          </div>
        );

      case "reseller":
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-bold text-slate-950">
                    {allocationPreview?.resellerName || "Apex ID Solutions Pvt Ltd"}
                  </span>
                </div>
                <Badge variant="success">
                  {allocationPreview?.resellerId || "ICR-RS-000001"}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                {allocationPreview?.explanation || "Matched deterministically by campus Postal PIN. Schools do not select resellers manually."}
              </p>
              <div className="text-[11px] font-medium text-slate-500">
                Match Tier: {allocationPreview?.level || "Level 1: Exact Postal PIN Match"}
              </div>
            </div>
          </div>
        );

      case "form":
        return (
          <div className="space-y-4">
            <Alert variant="info">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
              <div>
                <AlertTitle>Aadhaar Collection Blocked Automatically</AlertTitle>
                <AlertDescription>
                  Per statutory child data safeguards, Aadhaar fields are permanently prohibited in the dynamic student form builder.
                </AlertDescription>
              </div>
            </Alert>
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-slate-900">11 Standard Student Card Fields Configured</div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Admission No, Student Name, Class, Section, Roll No, Blood Group, Emergency Contact, Portrait Photo.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/school/form-builder">Customize in Form Studio</Link>
              </Button>
            </div>
          </div>
        );

      case "classes":
        return (
          <div className="space-y-4">
            <form onSubmit={handleAddClass} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3.5 rounded-xl bg-white border border-[var(--border-subtle)]">
              <Input
                value={newClassInput.grade}
                onChange={(e) => setNewClassInput({ ...newClassInput, grade: e.target.value })}
                placeholder="Grade (e.g., Class 6)"
              />
              <Input
                value={newClassInput.sections}
                onChange={(e) => setNewClassInput({ ...newClassInput, sections: e.target.value })}
                placeholder="Sections (A, B)"
              />
              <Input
                value={newClassInput.teacher}
                onChange={(e) => setNewClassInput({ ...newClassInput, teacher: e.target.value })}
                placeholder="Class Teacher Name"
              />
              <Button type="submit" size="sm" variant="default">
                Add Class
              </Button>
            </form>
            <div className="text-xs text-slate-600">
              Configured Grades: <strong>{classes.length}</strong> ({classes.map((c) => c.grade).join(", ")})
            </div>
          </div>
        );

      case "staff":
        return (
          <div className="space-y-4">
            <form onSubmit={handleInviteStaff} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3.5 rounded-xl bg-white border border-[var(--border-subtle)]">
              <Input
                value={newStaffInput.name}
                onChange={(e) => setNewStaffInput({ ...newStaffInput, name: e.target.value })}
                placeholder="Teacher Name"
              />
              <Input
                type="email"
                value={newStaffInput.email}
                onChange={(e) => setNewStaffInput({ ...newStaffInput, email: e.target.value })}
                placeholder="teacher@school.edu.in"
              />
              <Input
                value={newStaffInput.scope}
                onChange={(e) => setNewStaffInput({ ...newStaffInput, scope: e.target.value })}
                placeholder="Assigned Cohort (Class 6A)"
              />
              <Button type="submit" size="sm" variant="default">
                Send Teacher Invite
              </Button>
            </form>
            <div className="text-xs text-slate-600">
              Active Staff & Invites: <strong>{staff.length}</strong> · Teachers strictly see only their assigned classes.
            </div>
          </div>
        );

      case "collection":
        return (
          <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-950">Choose Student Onboarding Channels</span>
              <Badge variant="info">Teachers / School Admin</Badge>
            </div>
            <p className="text-slate-600">
              Teachers can enter records manually, upload bulk CSV spreadsheets with dry-run validation, or capture 3:4 passport photos from the mobile Camera Studio.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/school/import">Open Bulk CSV Importer</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/teacher/photos">Open Camera Studio</Link>
              </Button>
            </div>
          </div>
        );

      case "consent":
        return (
          <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-slate-950">Mandatory DPDP Verifiable Parental Consent</div>
                <div className="text-slate-600">Under-18 student data cannot enter print datasets without verified parent/guardian consent.</div>
              </div>
              <Switch
                checked={formState.consentMode !== "disabled"}
                onCheckedChange={(v) => setFormState({ ...formState, consentMode: v ? "digital_and_paper" : "digital_only" })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <Label>Consent Collection Mode</Label>
                <Select
                  value={formState.consentMode || "digital_and_paper"}
                  onValueChange={(v) => setFormState({ ...formState, consentMode: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="digital_and_paper">Digital OTP + Paper Form Fallback</SelectItem>
                    <SelectItem value="digital_only">Digital OTP Link Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button asChild variant="outline" size="sm">
                  <Link href="/consent/DEMO-PARENT-CONSENT-TOKEN">Preview Parent Consent Page</Link>
                </Button>
              </div>
            </div>
          </div>
        );

      case "sharing":
        return (
          <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="font-bold text-sm text-slate-950">Field-Level Reseller Data-Sharing Policy</div>
            <p className="text-slate-600">
              Only explicitly selected print attributes and approved portraits are shared via time-bound grants with{" "}
              <strong>{allocationPreview?.resellerName || "Apex ID Solutions Pvt Ltd"}</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              {["admissionNo", "name", "classGrade", "section", "rollNo", "bloodGroup", "emergencyContact", "photo"].map((f) => (
                <Badge key={f} variant="secondary">{f}</Badge>
              ))}
            </div>
          </div>
        );

      case "review":
        return (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">Institution</span>
                <strong className="text-slate-950">{formState.schoolName || "Delhi Public School, R.K. Puram"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">UDISE+ & PIN</span>
                <strong className="text-slate-950">{formState.udise || "07040200101"} · PIN {formState.pincode || "110022"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Verification Status</span>
                <strong className="text-emerald-700">{isVerificationComplete ? "Verified" : "Waiting Admin Approval"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Authorized Reseller</span>
                <strong className="text-slate-950">{allocationPreview?.resellerName || "Apex ID Solutions Pvt Ltd"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Configured Classes & Staff</span>
                <strong className="text-slate-950">{classes.length} Grades · {staff.length} Staff</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Consent & Sharing Policy</span>
                <strong className="text-slate-950">DPDP Active · Minimization Enabled</strong>
              </div>
            </div>
          </div>
        );

      case "complete":
        return (
          <div className="p-6 rounded-xl bg-white border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-950">Ready to Confirm Campus Onboarding</h4>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Confirming completes your one-time school setup. After this, you can create multiple independent ID card orders without repeating setup.
            </p>
            <Button type="button" variant="primary" size="lg" onClick={finalizeSchoolOnboarding}>
              Confirm & Finish School Setup
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 12-Step Progress Rail */}
      <Card className="lg:col-span-4">
        <CardHeader className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm sm:text-base">School Onboarding</CardTitle>
            <Badge variant="info">{onboardingProgress.percent}%</Badge>
          </div>
          <Progress value={onboardingProgress.percent} className="mt-2" />
          <CardDescription className="text-xs mt-1">
            Step {stepIdx + 1} of {SCHOOL_ONBOARDING_STEPS.length} · {SCHOOL_ONBOARDING_STEPS.length - onboardingProgress.completed} remaining
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 space-y-1 max-h-[62vh] overflow-y-auto">
          {SCHOOL_ONBOARDING_STEPS.map((s, idx) => {
            const st = stepsMap[s.id]?.status || STEP_STATES.NOT_STARTED;
            const badgeMeta = STATUS_BADGE[st] || STATUS_BADGE.not_started;
            const isActive = idx === stepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setStepIdx(idx);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  isActive
                    ? "bg-[var(--bg-card)] border-[#18181B] dark:border-[#F4F4F5] shadow-2xs text-[var(--text-primary)]"
                    : "bg-transparent border-transparent hover:bg-[var(--bg-card)] text-[var(--text-muted)]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[10px] font-bold flex items-center justify-center shrink-0">
                    {st === STEP_STATES.COMPLETED ? "✓" : idx + 1}
                  </span>
                  <span className="font-semibold truncate">{s.title}</span>
                </div>
                <Badge variant={badgeMeta.variant} className="text-[10px] px-1.5 py-0">
                  {badgeMeta.label}
                </Badge>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Right Active Step Panel */}
      <Card className="lg:col-span-8">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary">Step {stepIdx + 1} · {currentStep.category}</Badge>
            <Badge variant="outline">Owner: {ROLE_LABELS[currentStep.owner]}</Badge>
          </div>
          <CardTitle className="mt-1">{currentStep.title}</CardTitle>
          <CardDescription>
            {currentStep.owner !== "school"
              ? `Note: Verification/execution on this step belongs to ${ROLE_LABELS[currentStep.owner]}.`
              : "Enter details carefully. You can save draft and resume anytime without losing data."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {errorMsg && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}
          <div key={stepIdx} className="id-step-enter space-y-4">
            {renderStepContent()}
          </div>
        </CardContent>

        <CardFooter>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={stepIdx === 0}
              onClick={() => {
                setErrorMsg("");
                setStepIdx((i) => Math.max(0, i - 1));
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleSaveDraft}>
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </Button>
          </div>

          {stepIdx < SCHOOL_ONBOARDING_STEPS.length - 1 && (
            <Button type="button" variant="default" size="sm" onClick={handleNext}>
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
