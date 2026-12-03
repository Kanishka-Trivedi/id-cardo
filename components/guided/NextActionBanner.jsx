"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Card,
  CardContent,
} from "@/components/ui/shadcn/card";
import { Button } from "@/components/ui/shadcn/button";
import { Badge } from "@/components/ui/shadcn/badge";
import { Progress } from "@/components/ui/shadcn/feedback";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/shadcn/overlays";
import OrderLifecycleDrawer from "./OrderLifecycleDrawer";
import {
  ArrowRight,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Plus,
  Layers,
  UserCheck,
  SlidersHorizontal,
} from "lucide-react";

const ROLE_ACCENTS = {
  admin: { border: "border-l-[#8A5A2B]", badge: "secondary" },
  school: { border: "border-l-[#8A5A2B]", badge: "secondary" },
  teacher: { border: "border-l-[#B5651D]", badge: "warning" },
  reseller: { border: "border-l-[#B5651D]", badge: "warning" },
  plant: { border: "border-l-[#4E6E58]", badge: "success" },
};

/**
 * Central "Your Next Step" guided workflow banner powered by WorkflowContext & shadcn/ui.
 * Automatically updates across all 5 roles whenever any order, verification, or setup step changes.
 */
export default function NextActionBanner({ role = "school" }) {
  const {
    workflowState,
    getNextAction,
    switchScenario,
    onboardingProgress,
  } = useWorkflow();
  const [inspectOrderId, setInspectOrderId] = useState(null);

  const nextAction = getNextAction(role);
  if (!nextAction) return null;

  const accent = ROLE_ACCENTS[role] || ROLE_ACCENTS.school;
  const activeOrder = nextAction.orderId
    ? (workflowState.orders || []).find((o) => o.id === nextAction.orderId)
    : null;

  const statusConfig =
    nextAction.status === "blocked"
      ? { label: "Action Blocked", variant: "destructive", Icon: AlertTriangle }
      : nextAction.status === "waiting" || nextAction.isWaitingOnOtherRole
      ? { label: `Waiting on ${nextAction.responsibleRole}`, variant: "warning", Icon: Clock }
      : nextAction.status === "ready"
      ? { label: "Ready", variant: "success", Icon: CheckCircle2 }
      : { label: "Your Next Step", variant: accent.badge, Icon: Sparkles };

  const StatusIcon = statusConfig.Icon;

  return (
    <>
      <Card className={`border-l-4 ${accent.border} bg-[#FBF8F3] border-[#D9CDB8]`}>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Status, Title, Explanation, Responsible Role */}
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={statusConfig.variant}>
                  <StatusIcon className="w-3 h-3" />
                  <span>{statusConfig.label}</span>
                </Badge>

                <Badge variant="outline">
                  <UserCheck className="w-3 h-3 text-slate-600" />
                  <span>Owner: {nextAction.responsibleRole}</span>
                </Badge>

                {typeof nextAction.pendingCount === "number" && nextAction.pendingCount > 0 && (
                  <Badge variant="secondary">
                    {nextAction.pendingCount} pending item{nextAction.pendingCount === 1 ? "" : "s"}
                  </Badge>
                )}

                {activeOrder && (
                  <Badge variant="outline">
                    Order: {activeOrder.id}
                  </Badge>
                )}
              </div>

              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-950 tracking-tight">
                  {nextAction.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 max-w-3xl leading-relaxed">
                  {nextAction.explanation}
                </p>
              </div>
            </div>

            {/* Right: Actions + Scenario Switcher */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {role === "school" && workflowState.schoolSetupComplete && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/school/orders/new">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create New ID Card Order</span>
                  </Link>
                </Button>
              )}

              {activeOrder && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setInspectOrderId(activeOrder.id)}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Order Lifecycle</span>
                </Button>
              )}

              <Button asChild variant="default" size="sm">
                <Link href={nextAction.actionRoute}>
                  <span>{nextAction.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>

              {role === "school" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Test onboarding and school workflow scenarios"
                      title="Switch Onboarding Scenario (Demo)"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-slate-600" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-72 space-y-2.5">
                    <div>
                      <div className="text-xs font-bold text-slate-950">
                        Demo Scenario Recognition
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Test how ID Cardo adapts for a new, partial, or already-configured school.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { id: "existing_school", label: "Existing Verified School", desc: "DPS RKP (setup complete + active orders)" },
                        { id: "partial_setup", label: "Partially Onboarded School", desc: "Verified profile + reseller; resume staff & consent" },
                        { id: "new_school", label: "First-Time New School", desc: "Fresh campus starting 12-step onboarding" },
                      ].map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => switchScenario(sc.id)}
                          className={`w-full text-left p-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                            workflowState.scenario === sc.id
                              ? "bg-[#2B2118] text-[#FBF8F3] border-[#2B2118]"
                              : "bg-[#FBF8F3] hover:bg-[#E9DFCF] border-[#D9CDB8] text-[#2B2118]"
                          }`}
                        >
                          <div className="font-semibold">{sc.label}</div>
                          <div className={`text-[10px] mt-0.5 ${workflowState.scenario === sc.id ? "text-[#E9DFCF]" : "text-[#7A6A58]"}`}>
                            {sc.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>

          {/* Progress Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-[#D9CDB8]">
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#7A6A58]">
                  {role === "school" && !workflowState.schoolSetupComplete
                    ? `School Onboarding Progress (${onboardingProgress.completed} of ${onboardingProgress.total} steps)`
                    : activeOrder
                    ? `Order ${activeOrder.id} Lifecycle Progress`
                    : "Overall Workflow Progress"}
                </span>
                <span className="font-bold text-[#2B2118] tabular-nums">
                  {nextAction.progress}%
                </span>
              </div>
              <Progress value={nextAction.progress} />
            </div>

            {nextAction.secondaryRoute && nextAction.secondaryLabel && (
              <Link
                href={nextAction.secondaryRoute}
                className="text-xs font-semibold text-[#8A5A2B] hover:text-[#B5651D] hover:underline shrink-0"
              >
                {nextAction.secondaryLabel} →
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      <OrderLifecycleDrawer
        orderId={inspectOrderId}
        open={Boolean(inspectOrderId)}
        onOpenChange={(open) => {
          if (!open) setInspectOrderId(null);
        }}
        viewerRole={role}
      />
    </>
  );
}
