"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWorkflow } from "@/context/WorkflowContext";
import { ORDER_LIFECYCLE_STAGES, ROLE_LABELS, calculateOrderCost } from "@/services/workflowEngine";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/shadcn/card";
import { Button } from "@/components/ui/shadcn/button";
import { Badge } from "@/components/ui/shadcn/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/shadcn/tabs";
import { Progress } from "@/components/ui/shadcn/feedback";
import OrderLifecycleDrawer from "./OrderLifecycleDrawer";
import { Plus, Layers, AlertTriangle, ArrowRight, CheckCircle2, Clock } from "@/components/ui/icons";

const FILTER_TABS = [
  { id: "all", label: "All orders" },
  { id: "draft", label: "Draft" },
  { id: "in_progress", label: "In progress" },
  { id: "awaiting_approval", label: "Awaiting approval" },
  { id: "blocked", label: "Blocked" },
  { id: "manufacturing", label: "Manufacturing" },
  { id: "dispatched", label: "Dispatched" },
  { id: "delivered", label: "Delivered" },
  { id: "archived", label: "Archived" },
];

/**
 * Independent Multi-Order Lifecycle Overview built with shadcn/ui.
 * Used inside guided order views across roles without touching existing legacy order cards.
 */
export default function GuidedOrdersOverview({ viewerRole = "school" }) {
  const { workflowState, calculateOrderProgress } = useWorkflow();
  const [filter, setFilter] = useState("all");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const orders = workflowState.orders || [];
  const filtered = orders.filter((o) => {
    if (filter === "all") return true;
    if (filter === "archived") return o.statusCategory === "delivered" || o.statusCategory === "archived";
    return o.statusCategory === filter;
  });

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Guided Order Lifecycles ({filtered.length})</CardTitle>
              <CardDescription>
                Each ID card order tracks its own independent workflow, frozen snapshot, and next responsible role.
              </CardDescription>
            </div>
            {viewerRole === "school" && (
              <Button asChild variant="default" size="sm">
                <Link href="/school/orders/new">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create New ID Card Order</span>
                </Link>
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="overflow-x-auto pb-1">
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList className="flex-nowrap w-max">
                {FILTER_TABS.map((t) => (
                  <TabsTrigger key={t.id} value={t.id}>
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 rounded-xl bg-[var(--bg-card)] border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
              No orders match the &ldquo;{filter.replace(/_/g, " ")}&rdquo; filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((ord) => {
                const prog = calculateOrderProgress(ord);
                const stageMeta = ORDER_LIFECYCLE_STAGES[prog.index] || ORDER_LIFECYCLE_STAGES[0];
                const isBlocked = Boolean(ord.blocker);
                const isDelivered = ord.statusCategory === "delivered";

                return (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--text-muted)] transition-colors space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline">{ord.id}</Badge>
                          <Badge variant="secondary">Session {ord.academicSession}</Badge>
                          <Badge variant={isBlocked ? "destructive" : isDelivered ? "success" : "info"}>
                            {isBlocked ? (
                              <>
                                <AlertTriangle className="w-3 h-3" />
                                <span>Blocked</span>
                              </>
                            ) : isDelivered ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Delivered</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" />
                                <span>{stageMeta.label}</span>
                              </>
                            )}
                          </Badge>
                        </div>
                        <div className="text-sm font-bold text-slate-950">{ord.orderName}</div>
                        <div className="text-xs text-slate-600">
                          Created {ord.createdAt} · <strong>{ord.studentCount}</strong> cards ·{" "}
                          <strong className="text-slate-900">
                            {ord.formattedTotal || calculateOrderCost(ord.templateId, ord.studentCount).formattedTotal}
                          </strong>{" "}
                          (incl. 18% GST) · Reseller: <strong>{ord.resellerName}</strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Badge variant="outline">
                          Next Owner: {ord.nextRole ? ROLE_LABELS[ord.nextRole] : "Completed"}
                        </Badge>
                        <Button
                          type="button"
                          size="sm"
                          variant="default"
                          onClick={() => setSelectedOrderId(ord.id)}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Inspect Lifecycle</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>{ord.lastActivity}</span>
                        <span className="font-bold text-slate-950 tabular-nums">{prog.percent}%</span>
                      </div>
                      <Progress value={prog.percent} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <OrderLifecycleDrawer
        orderId={selectedOrderId}
        open={Boolean(selectedOrderId)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
        viewerRole={viewerRole}
      />
    </>
  );
}
