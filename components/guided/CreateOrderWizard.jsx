"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import schoolService from "@/services/schoolService";
import { useWorkflow } from "@/context/WorkflowContext";
import { TEMPLATE_PRICING_CATALOG, calculateOrderCost } from "@/services/workflowEngine";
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
import { Input, Label } from "@/components/ui/shadcn/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Checkbox,
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/shadcn/controls";
import {
  Progress,
  Alert,
  AlertTitle,
  AlertDescription,
  Separator,
} from "@/components/ui/shadcn/feedback";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Save,
  ShieldCheck,
  Store,
  Layers,
  Users,
  Camera,
  Palette,
  Share2,
  Package,
} from "@/components/ui/icons";

const ORDER_WIZARD_STEPS = [
  { id: "basics", title: "Order Name & Academic Session" },
  { id: "classes", title: "Select Classes & Sections" },
  { id: "students", title: "Select Students" },
  { id: "readiness", title: "Student Data Readiness Check" },
  { id: "validation", title: "Required Fields & Photos Check" },
  { id: "reseller", title: "Confirm Authorized Reseller" },
  { id: "template", title: "Select Card Template" },
  { id: "sharing", title: "Review Data-Sharing Permissions" },
  { id: "production", title: "Quantities & Production Specs" },
  { id: "review", title: "Review Complete Order Summary" },
  { id: "confirm", title: "Confirm & Submit Order" },
];

const TEMPLATE_OPTIONS = TEMPLATE_PRICING_CATALOG;

/**
 * 11-Step "Create New ID Card Order" Wizard powered by shadcn/ui.
 * Separate from initial school onboarding so configured schools can create multiple independent orders.
 */
export default function CreateOrderWizard() {
  const router = useRouter();
  const { workflowState, createOrder } = useWorkflow();

  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [stepIdx, setStepIdx] = useState(0);
  const [profile, setProfile] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [sharingGroups, setSharingGroups] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const [orderName, setOrderName] = useState("Annual Academic Cycle ID Card Batch");
  const [academicSession, setAcademicSession] = useState("2026-27");
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("TPL-APEX-02");
  const [selectedGrantId, setSelectedGrantId] = useState("GRP-2026-001");
  const [deliveryMode, setDeliveryMode] = useState("Campus Delivery");
  const [customQuantity, setCustomQuantity] = useState("");
  const [acknowledgeIncompleteExclude, setAcknowledgeIncompleteExclude] = useState(true);

  useEffect(() => {
    Promise.all([
      schoolService.getProfile(),
      schoolService.getClasses(),
      schoolService.getStudents(),
      schoolService.getSharingGroups(),
    ]).then(([prof, cls, stu, grp]) => {
      setProfile(prof);
      const activeCls = isCustomSchool ? workflowState.customClasses || [] : cls;
      const activeStu = isCustomSchool ? workflowState.customStudents || [] : stu;
      setClasses(activeCls);
      setStudents(activeStu);
      setSharingGroups(grp);
      if (activeCls.length > 0 && selectedClassIds.length === 0) {
        setSelectedClassIds([activeCls[0].id]);
      }
      setSelectedStudentIds(
        activeStu.filter((s) => s.consentStatus !== "pending" && s.photoStatus === "approved").map((s) => s.id)
      );
      if (grp[0]?.id) setSelectedGrantId(grp[0].id);
    });
  }, [isCustomSchool, workflowState?.customClasses, workflowState?.customStudents]);

  if (submittedOrder) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="success">{submittedOrder.id}</Badge>
            <Badge variant="info">Active Lifecycle Created</Badge>
          </div>
          <CardTitle className="mt-1">ID Card Order Submitted</CardTitle>
          <CardDescription>
            Order <strong>{submittedOrder.orderName}</strong> has its own independent lifecycle and is now active across dashboards.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <Alert variant="info">
            <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <AlertTitle>What Happens Next</AlertTitle>
              <AlertDescription>
                1. Assigned teachers receive a student data completion task in <strong>/teacher</strong>.{" "}
                2. Once teachers submit and you approve the dataset + sharing grant,{" "}
                <strong>{submittedOrder.resellerName}</strong> generates watermarked proofs for your Principal freeze.{" "}
                3. Frozen print files dispatch directly to NCR Central Print Facility.
              </AlertDescription>
            </div>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" size="sm">
            <Link href="/school">Back to Dashboard</Link>
          </Button>
          <Button asChild variant="default" size="sm">
            <Link href="/school/orders">Track All Orders</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const chosenClasses = classes.filter((c) => selectedClassIds.includes(c.id));
  const eligibleStudents = students.filter((s) => selectedStudentIds.includes(s.id));
  const readyCount = eligibleStudents.filter(
    (s) => s.photoStatus === "approved" && (s.consentStatus === "verified" || s.consentStatus === "paper_signed")
  ).length;
  const missingPhotoStudents = eligibleStudents.filter((s) => s.photoStatus !== "approved");
  const missingConsentStudents = eligibleStudents.filter(
    (s) => s.consentStatus !== "verified" && s.consentStatus !== "paper_signed"
  );
  const selectedTemplate = TEMPLATE_OPTIONS.find((t) => t.id === selectedTemplateId) || TEMPLATE_OPTIONS[0];
  const selectedGrant = sharingGroups.find((g) => g.id === selectedGrantId) || sharingGroups[0];
  const classCardEstimate = chosenClasses.reduce((sum, c) => sum + (c.totalStudents || 0), 0);
  const estimatedQty = Math.max(eligibleStudents.length, classCardEstimate, isCustomSchool && chosenClasses.length > 0 ? 1 : 0);
  const parsedCustomQty = customQuantity !== "" ? Number(customQuantity) : NaN;
  const effectiveQty =
    Number.isFinite(parsedCustomQty) && parsedCustomQty > 0
      ? Math.round(parsedCustomQty)
      : estimatedQty;
  const orderCost = calculateOrderCost(selectedTemplate.id, effectiveQty);

  const activeDraft = workflowState?.schoolOnboardingDraft || {};
  const activeReg = workflowState?.registeredSchoolRecord || {};
  const activeSchoolName = isCustomSchool
    ? activeDraft.schoolName || activeReg.name || profile?.name || "Your School Campus"
    : profile?.name || "Delhi Public School, R.K. Puram";
  const activeResellerId = isCustomSchool
    ? activeReg.assignedResellerId || activeDraft.previewReseller?.resellerId || profile?.assignedReseller?.id || "PENDING"
    : profile?.assignedReseller?.id || "ICR-RS-000001";
  const activeResellerName = isCustomSchool
    ? activeReg.assignedResellerName || activeDraft.previewReseller?.resellerName || profile?.assignedReseller?.name || "Authorized Reseller"
    : profile?.assignedReseller?.name || "Apex ID Solutions Pvt Ltd";
  const activeResellerMatch = isCustomSchool
    ? activeReg.allocationType || activeDraft.previewReseller?.level || "Territory Partner Match"
    : profile?.assignedReseller?.matchType || "PIN 110022 Match";

  const toggleClass = (id) => {
    setSelectedClassIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleStudent = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    setErrorMsg("");
    if (stepIdx === 0 && !orderName.trim()) {
      setErrorMsg("Enter a descriptive Order Name before proceeding.");
      return;
    }
    if (stepIdx === 1 && classes.length > 0 && selectedClassIds.length === 0) {
      setErrorMsg("Select at least one class or section for this ID card order.");
      return;
    }
    if (stepIdx === 2 && students.length > 0 && selectedStudentIds.length === 0) {
      setErrorMsg("Select at least one student record to include in this order.");
      return;
    }
    if (stepIdx === 4 && (missingPhotoStudents.length > 0 || missingConsentStudents.length > 0) && !acknowledgeIncompleteExclude) {
      setErrorMsg("Mandatory prerequisites incomplete: either fix missing photos/consents or exclude incomplete students before continuing.");
      return;
    }
    if (stepIdx === 8 && (!effectiveQty || effectiveQty < 1)) {
      setErrorMsg("Enter a valid card quantity (minimum 1 card) before continuing.");
      return;
    }
    if (stepIdx < ORDER_WIZARD_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    }
  };

  const buildOrderPayload = (saveAsDraft) => ({
    orderName: orderName.trim(),
    academicSession,
    classes: chosenClasses.map((c) => c.grade),
    studentCount: effectiveQty,
    resellerId: activeResellerId,
    resellerName: activeResellerName,
    templateId: selectedTemplate.id,
    templateName: selectedTemplate.name,
    cardMaterial: selectedTemplate.material,
    finish: selectedTemplate.finish,
    sharingGrantId: selectedGrant?.id || "GRP-2026-001",
    deliveryMode,
    saveAsDraft,
  });

  const handleSaveDraft = () => {
    createOrder(buildOrderPayload(true));
    router.push("/school/orders");
  };

  const handleConfirmSubmit = () => {
    const created = createOrder(buildOrderPayload(false));
    setSubmittedOrder(created);
  };

  const currentStep = ORDER_WIZARD_STEPS[stepIdx];
  const progressPercent = Math.round(((stepIdx + 1) / ORDER_WIZARD_STEPS.length) * 100);

  return (
    <div className="space-y-5">
      {!workflowState.schoolSetupComplete && (
        <Alert variant="warning">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <div className="flex-1">
            <AlertTitle>School Onboarding Incomplete</AlertTitle>
            <AlertDescription>
              You can prepare and save an order draft now, or finish your first-time school onboarding in{" "}
              <Link href="/school/onboarding" className="font-semibold underline">
                /school/onboarding
              </Link>{" "}
              before dispatching.
            </AlertDescription>
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="info">Step {stepIdx + 1} of {ORDER_WIZARD_STEPS.length}</Badge>
            <span className="text-xs font-bold text-slate-900 tabular-nums">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="mt-2" />
          <CardTitle className="mt-2">{currentStep.title}</CardTitle>
          <CardDescription>
            Reusing verified school profile ({activeSchoolName}), classes, and assigned reseller without repeating account onboarding.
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

          {stepIdx === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ord-name">Order Name *</Label>
                <Input
                  id="ord-name"
                  value={orderName}
                  onChange={(e) => setOrderName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Academic Session</Label>
                <Select value={academicSession} onValueChange={setAcademicSession}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2026-27">2026-27 (Active Session)</SelectItem>
                    <SelectItem value="2025-26">2025-26 (Supplementary)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {stepIdx === 1 && (
            classes.length === 0 ? (
              <Alert variant="warning">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div className="space-y-2">
                  <AlertTitle>No classes configured yet</AlertTitle>
                  <AlertDescription>
                    Add your first class & section in <Link href="/school/classes" className="font-semibold underline">Classes & Sections</Link> or <Link href="/school/onboarding" className="font-semibold underline">Guided Setup</Link> to select cohorts, or continue to launch a blank order for teachers.
                  </AlertDescription>
                </div>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {classes.map((cls) => {
                  const checked = selectedClassIds.includes(cls.id);
                  return (
                    <label
                      key={cls.id}
                      className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer text-xs ${
                        checked ? "bg-[var(--bg-card)] border-[#18181B] dark:border-[#F4F4F5]" : "bg-[var(--bg-card)] border-[var(--border-subtle)]"
                      }`}
                    >
                      <Checkbox checked={checked} onCheckedChange={() => toggleClass(cls.id)} className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-950">{cls.grade}</div>
                        <div className="text-slate-600">
                          Sections: {cls.sections.join(", ")} · {cls.totalStudents} Students
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )
          )}

          {stepIdx === 2 && (
            students.length === 0 ? (
              <Alert variant="info">
                <Users className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
                <div>
                  <AlertTitle>No students enrolled yet</AlertTitle>
                  <AlertDescription>
                    After you submit this order, assigned teachers can register students in{" "}
                    <Link href="/teacher/students/new" className="font-semibold underline">/teacher/students/new</Link>, or you can continue now and enter target card quantity on Step 9.
                  </AlertDescription>
                </div>
              </Alert>
            ) : (
              <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">Select student records to include in this order dataset</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedStudentIds(students.map((s) => s.id))}
                >
                  Select All ({students.length})
                </Button>
              </div>
              <div className="divide-y divide-[#EDE3D6] rounded-xl border border-[var(--border-subtle)] bg-white">
                {students.map((stu) => (
                  <label key={stu.id} className="p-3 flex items-center justify-between gap-3 text-xs cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedStudentIds.includes(stu.id)}
                        onCheckedChange={() => toggleStudent(stu.id)}
                      />
                      <div>
                        <div className="font-bold text-slate-950">{stu.name}</div>
                        <div className="text-slate-500">
                          {stu.classGrade} {stu.section} · {stu.admissionNo}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={stu.photoStatus === "approved" ? "success" : "warning"}>
                        {stu.photoStatus === "approved" ? "Photo 300 DPI" : "Photo Missing"}
                      </Badge>
                      <Badge variant={stu.consentStatus === "verified" || stu.consentStatus === "paper_signed" ? "success" : "destructive"}>
                        {stu.consentStatus}
                      </Badge>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            )
          )}

          {stepIdx === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)]">
                <Users className="w-4 h-4 text-blue-600 mb-2" />
                <div className="text-xl font-bold text-slate-950">{eligibleStudents.length}</div>
                <div className="text-slate-600">Selected Student Samples</div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)]">
                <Camera className="w-4 h-4 text-emerald-600 mb-2" />
                <div className="text-xl font-bold text-emerald-700">{readyCount}</div>
                <div className="text-slate-600">300 DPI & Consent Verified</div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)]">
                <AlertTriangle className="w-4 h-4 text-amber-600 mb-2" />
                <div className="text-xl font-bold text-amber-700">
                  {missingPhotoStudents.length + missingConsentStudents.length}
                </div>
                <div className="text-slate-600">Records with Blockers</div>
              </div>
            </div>
          )}

          {stepIdx === 4 && (
            <div className="space-y-4">
              {missingPhotoStudents.length === 0 && missingConsentStudents.length === 0 ? (
                <Alert variant="success">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <AlertTitle>All Selected Records Pass Pre-Flight Validation</AlertTitle>
                    <AlertDescription>
                      Every selected student has approved 300 DPI portrait framing and verified DPDP parental consent.
                    </AlertDescription>
                  </div>
                </Alert>
              ) : (
                <Alert variant="warning">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <AlertTitle>Incomplete Records Detected</AlertTitle>
                    <AlertDescription>
                      {missingPhotoStudents.length} missing photo(s), {missingConsentStudents.length} missing parent consent(s). Teachers must resolve these before production, or you can exclude incomplete records for this initial batch.
                    </AlertDescription>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-900 cursor-pointer pt-1">
                      <Checkbox
                        checked={acknowledgeIncompleteExclude}
                        onCheckedChange={(v) => setAcknowledgeIncompleteExclude(Boolean(v))}
                      />
                      <span>Route order to Teachers first to resolve incomplete students before print approval</span>
                    </label>
                  </div>
                </Alert>
              )}
            </div>
          )}

          {stepIdx === 5 && (
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-bold text-slate-950">
                    {activeResellerName}
                  </span>
                </div>
                <Badge variant="success">{activeResellerId}</Badge>
              </div>
              <p className="text-slate-600">
                Locked deterministic partner ({activeResellerMatch}). Reused automatically from your verified school setup.
              </p>
            </div>
          )}

          {stepIdx === 6 && (
            <RadioGroup value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
              {TEMPLATE_OPTIONS.map((tpl) => (
                <label
                  key={tpl.id}
                  className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 cursor-pointer text-xs ${
                    selectedTemplateId === tpl.id ? "bg-[var(--bg-card)] border-[#18181B] dark:border-[#F4F4F5] ring-1 ring-[#2563EB]/25" : "bg-[var(--bg-card)] border-[var(--border-subtle)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem value={tpl.id} className="mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-950">{tpl.name}</div>
                      <div className="text-slate-600 mt-0.5">{tpl.material} · {tpl.finish}</div>
                    </div>
                  </div>
                  <Badge variant={selectedTemplateId === tpl.id ? "info" : "secondary"} className="shrink-0">
                    ₹{tpl.unitPrice} / card
                  </Badge>
                </label>
              ))}
            </RadioGroup>
          )}

          {stepIdx === 7 && (
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-950">Data-Sharing Authorization Grant</span>
                <Badge variant="success">DPDP Minimized</Badge>
              </div>
              <Select value={selectedGrantId} onValueChange={setSelectedGrantId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sharingGroups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name} ({g.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex flex-wrap gap-1.5">
                {(selectedGrant?.sharedFields || ["admissionNo", "name", "classGrade", "section", "photo"]).map((f) => (
                  <Badge key={f} variant="secondary">{f}</Badge>
                ))}
              </div>
            </div>
          )}

          {stepIdx === 8 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                    <Package className="w-4 h-4 text-blue-600" />
                    <Label htmlFor="ord-qty" className="text-xs font-semibold text-slate-700">
                      Order Card Quantity *
                    </Label>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Cohort estimate: {estimatedQty}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id="ord-qty"
                    type="number"
                    min={1}
                    max={50000}
                    value={customQuantity !== "" ? customQuantity : String(estimatedQty)}
                    onChange={(e) => setCustomQuantity(e.target.value)}
                    className="font-bold text-base tabular-nums"
                  />
                  {customQuantity !== "" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomQuantity("")}
                    >
                      Reset ({estimatedQty})
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Defaults to selected roster size ({estimatedQty} cards); adjust upward to add spare buffer or extra cards.
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Delivery Mode</Label>
                  <Select value={deliveryMode} onValueChange={setDeliveryMode}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Campus Delivery">Direct School Campus Delivery</SelectItem>
                      <SelectItem value="Reseller Handoff (Consent Logged)">Reseller Partner Handoff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="font-bold text-slate-900">Estimated Batch Cost Breakdown</div>
                  <div className="flex justify-between text-slate-600">
                    <span>{selectedTemplate.name} ({orderCost.formattedUnit} × {effectiveQty} cards)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{orderCost.formattedSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{orderCost.formattedGst}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm font-bold text-[var(--text-primary)]">
                    <span>Total Order Payable</span>
                    <span className="text-[var(--text-primary)] tabular-nums">{orderCost.formattedTotal}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {stepIdx === 9 && (
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div><span className="text-slate-400 block">Order Name</span><strong>{orderName}</strong></div>
              <div><span className="text-slate-400 block">Academic Session</span><strong>{academicSession}</strong></div>
              <div><span className="text-slate-400 block">Selected Classes</span><strong>{chosenClasses.map((c) => c.grade).join(", ") || "All Cohorts"}</strong></div>
              <div><span className="text-slate-400 block">Quantity & Unit Price</span><strong>{effectiveQty} ID Cards ({orderCost.formattedUnit}/card)</strong></div>
              <div><span className="text-slate-400 block">Authorized Reseller</span><strong>{activeResellerName} ({activeResellerId})</strong></div>
              <div><span className="text-slate-400 block">Card Template</span><strong>{selectedTemplate.name}</strong></div>
              <div><span className="text-slate-400 block">Subtotal + 18% GST</span><strong>{orderCost.formattedSubtotal} + {orderCost.formattedGst}</strong></div>
              <div><span className="text-slate-400 block">Total Order Cost</span><strong className="text-blue-700 text-sm">{orderCost.formattedTotal}</strong></div>
              <div><span className="text-slate-400 block">Sharing Grant</span><strong>{selectedGrant?.id || "GRP-2026-001"}</strong></div>
              <div><span className="text-slate-400 block">Delivery Destination</span><strong>{deliveryMode}</strong></div>
            </div>
          )}

          {stepIdx === 10 && (
            <div className="p-6 rounded-xl bg-white border border-blue-200 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-blue-600 mx-auto" />
              <h4 className="text-base font-bold text-slate-950">Ready to Launch Independent Order</h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Submitting creates a dedicated order lifecycle starting with Teachers, then School Approval, Reseller Proof Generation, Principal Proof Freeze, and Plant Production.
              </p>
              <Button type="button" variant="primary" size="lg" onClick={handleConfirmSubmit}>
                Confirm & Submit ID Card Order
              </Button>
            </div>
          )}
          </div>
        </CardContent>

        <CardFooter className="flex-wrap gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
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
              <span>Save Order Draft</span>
            </Button>
          </div>

          {stepIdx < ORDER_WIZARD_STEPS.length - 1 && (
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
