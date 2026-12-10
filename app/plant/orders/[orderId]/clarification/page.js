"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import ConversationWorkspace from "@/components/ui/ConversationWorkspace";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import { ArrowLeft, AlertTriangle, CheckSquare } from "@/components/ui/icons";

const STAGE_LABEL_MAP = {
  clarification: "Clarification Hold",
  prepress_review: "Pre-press Review",
  incoming: "Incoming",
  accepted_queued: "Queued",
  printing: "Printing",
  qc_pending: "QC Pending",
  packing_ready: "Packing Ready",
  dispatched: "Dispatched",
  delivered: "Delivered",
};

function ClarificationThreadContent() {
  const params = useParams();
  const routeOrderId = params.orderId;

  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(routeOrderId);
  const [messagesByOrder, setMessagesByOrder] = useState({});
  const [search, setSearch] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [composerError, setComposerError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [showMobileDetail, setShowMobileDetail] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      manufacturerService.getOrders(),
      routeOrderId ? manufacturerService.getOrderById(routeOrderId).catch(() => null) : null,
      routeOrderId ? manufacturerService.getClarificationThread(routeOrderId).catch(() => []) : [],
    ])
      .then(([allOrders, routeOrder, initialThread]) => {
        if (!active) return;
        const list = Array.isArray(allOrders) ? allOrders : [];
        const hasRouteOrder = routeOrder && !list.some((o) => o.id === routeOrder.id);
        const merged = hasRouteOrder ? [routeOrder, ...list] : list;
        // Prioritize clarification & pre-press orders at top while retaining full manifest access
        const ordered = [...merged].sort((a, b) => {
          const rank = (o) =>
            o.id === routeOrderId ? 0 : o.stage === "clarification" ? 1 : o.stage === "prepress_review" ? 2 : 3;
          return rank(a) - rank(b);
        });
        setOrders(ordered);
        if (routeOrderId) {
          setSelectedOrderId(routeOrderId);
          setMessagesByOrder((prev) => ({
            ...prev,
            [routeOrderId]: initialThread || [],
          }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [routeOrderId]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const handleSelectOrder = async (ordId) => {
    setSelectedOrderId(ordId);
    setComposerError(null);
    setShowMobileDetail(true);
    if (!messagesByOrder[ordId]) {
      setLoadingThread(true);
      try {
        const thread = await manufacturerService.getClarificationThread(ordId);
        setMessagesByOrder((prev) => ({ ...prev, [ordId]: thread || [] }));
      } finally {
        setLoadingThread(false);
      }
    }
  };

  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase().trim();
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.schoolName.toLowerCase().includes(q) ||
        o.batchName.toLowerCase().includes(q) ||
        o.resellerName.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const threadItems = useMemo(
    () =>
      filteredOrders.map((ord) => {
        const isHold = ord.stage === "clarification";
        return {
          id: ord.id,
          metaLeft: ord.id,
          metaRight: (
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                isHold ? "text-red-700 dark:text-red-400" : "text-[var(--text-muted)]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isHold
                    ? "bg-red-600"
                    : ord.priority === "urgent"
                    ? "bg-amber-500"
                    : "bg-[#6B7280]"
                }`}
              />
              {ord.totalQuantity} cards
            </span>
          ),
          title: ord.batchName,
          participant: `${ord.schoolName} · ${ord.resellerName}`,
          statusLabel: STAGE_LABEL_MAP[ord.stage] || ord.stage,
        };
      }),
    [filteredOrders]
  );

  const currentMessages = useMemo(() => {
    const raw = selectedOrder ? messagesByOrder[selectedOrder.id] || [] : [];
    return raw.map((msg) => ({
      id: msg.id,
      author: msg.sender,
      designation: msg.senderRole === "plant" ? "Central Print Facility" : "Reseller Partner",
      timestamp: msg.timestamp,
      content: msg.text,
      isSelf: msg.senderRole === "plant",
    }));
  }, [selectedOrder, messagesByOrder]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (sending || !selectedOrder) return;
    if (!newMessage.trim()) {
      setComposerError("Enter specification instructions or a clarification reply before sending.");
      return;
    }

    setComposerError(null);
    setSending(true);
    try {
      const msg = await manufacturerService.sendClarificationMessage(
        selectedOrder.id,
        newMessage.trim()
      );
      setMessagesByOrder((prev) => ({
        ...prev,
        [selectedOrder.id]: [...(prev[selectedOrder.id] || []), msg],
      }));
      setNewMessage("");
      setActionSuccess("Message dispatched to reseller partner.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      setComposerError(err?.message || "Failed to dispatch clarification message.");
    } finally {
      setSending(false);
    }
  };

  if (!loading && !selectedOrder && orders.length === 0) {
    return (
      <PageContainer title="Order Not Found">
        <div className="p-8 text-center space-y-3">
          <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
            Production order not found.
          </p>
          <Link
            href="/plant"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Floor</span>
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <ConversationWorkspace
      title={selectedOrder ? `Clarification Thread: ${selectedOrder.id}` : "Plant Clarifications"}
      subtitle={
        selectedOrder
          ? `${selectedOrder.schoolName} · Reseller: ${selectedOrder.resellerName} (${selectedOrder.resellerId})`
          : "Pre-press clarification threads with authorized reseller partners."
      }
      headerActions={
        selectedOrder && (
          <>
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders</span>
            </Link>

            <Link
              href={`/plant/orders/${selectedOrder.id}/prepress`}
              className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Re-run Pre-press Check</span>
            </Link>
          </>
        )
      }
      toast={actionSuccess}
      onDismissToast={() => setActionSuccess(null)}
      listTitle="Production Order Threads"
      totalCount={orders.length}
      threads={threadItems}
      selectedThreadId={selectedOrderId}
      onSelectThread={handleSelectOrder}
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search order ID, school, or reseller..."
      searchAriaLabel="Search order clarification threads"
      isLoadingList={loading}
      loadingListText="Loading clarification threads..."
      emptyListText="No production orders match your search."
      onClearFilters={() => setSearch("")}
      showMobileDetail={showMobileDetail}
      onMobileBack={() => setShowMobileDetail(false)}
      mobileBackLabel="Orders"
      activeThread={selectedOrder}
      activeHeaderMeta={
        selectedOrder && (
          <>
            <span className="tabular-nums font-medium text-[var(--text-primary)]">
              {selectedOrder.id}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span>{selectedOrder.batchId}</span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="tabular-nums">{selectedOrder.totalQuantity} cards</span>
          </>
        )
      }
      activeHeaderActions={
        selectedOrder && (
          <StatusChip
            status={selectedOrder.stage === "clarification" ? "rejected" : "pending"}
            label={
              selectedOrder.stage === "clarification"
                ? "Clarification Required"
                : STAGE_LABEL_MAP[selectedOrder.stage] || selectedOrder.stage
            }
          />
        )
      }
      activeHeaderTitle={selectedOrder ? "Pre-press Specification Thread" : undefined}
      activeHeaderSubtitle={
        selectedOrder && (
          <>
            Reseller: <span className="text-[var(--text-primary)] font-medium">{selectedOrder.resellerName}</span> · {selectedOrder.cardType}
          </>
        )
      }
      activeContextBanner={
        selectedOrder?.stage === "clarification" && (
          <div className="mt-2 px-3 py-2 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 rounded-lg flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>
              <strong className="font-semibold">Order On Hold Pending Revision:</strong> Reseller must update artwork layers in Studio and re-submit pre-press files. Visible layout changes require School Principal re-approval.
            </span>
          </div>
        )
      }
      messages={currentMessages}
      isLoadingThread={loadingThread}
      emptyThreadText="No clarification messages logged yet for this order. Post specification instructions below."
      composerValue={newMessage}
      onComposerChange={(val) => {
        setNewMessage(val);
        if (composerError) setComposerError(null);
      }}
      onSubmitMessage={handleSendMessage}
      composerPlaceholder="Type clarification message or specification instructions to reseller..."
      composerLabel="Clarification message"
      composerError={composerError}
      isSending={sending}
    />
  );
}

export default function ClarificationPage() {
  return (
    <AppShell role="plant">
      <React.Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center p-8 text-xs font-semibold text-[var(--text-muted)]">
            Loading clarification thread...
          </div>
        }
      >
        <ClarificationThreadContent />
      </React.Suspense>
    </AppShell>
  );
}
