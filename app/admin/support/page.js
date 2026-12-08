"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import Button from "@/components/ui/Button";
import { platformService } from "@/services/platformService";
import { useRole } from "@/context/RoleContext";
import { CheckCircle2, Search, Send, ArrowLeft, Loader2, X } from "@/components/ui/icons";

const PRIORITY_META = {
  high: { label: "High", dot: "bg-red-600", text: "text-red-700 dark:text-red-400" },
  medium: { label: "Medium", dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" },
  low: { label: "Low", dot: "bg-[#6B7280]", text: "text-[var(--text-muted)]" },
};

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "clarification_pending", label: "Clarification Pending" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const STATUS_LABEL_MAP = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label]));

const CATEGORY_LABELS = {
  territory_inquiry: "Territory Inquiry",
  production_query: "Production Query",
  verification_assistance: "Verification Assistance",
};

function parseSenderInfo(raisedBy = "") {
  const match = raisedBy.match(/^(.+?)\s*\((.+)\)$/);
  if (!match) return { sender: raisedBy, org: "" };
  return { sender: match[1].trim(), org: match[2].trim() };
}

function buildInitialMessages(ticket) {
  const { sender, org } = parseSenderInfo(ticket.raisedBy);
  if (ticket.id === "TCK-2026-018") {
    return [
      {
        id: `${ticket.id}-m1`,
        author: sender,
        designation: org || "Authorized Partner",
        isAdmin: false,
        timestamp: ticket.createdAt,
        content:
          "We have detected a potential postal code overlap in the newly published territory boundaries. Please review our signed agreement territorial schedule and confirm priority mapping.",
      },
      {
        id: `${ticket.id}-m2`,
        author: "Vikram Malhotra",
        designation: "Head of Platform Operations",
        isAdmin: true,
        timestamp: "28 Nov 2026, 11:15 IST",
        content:
          "Territory boundaries have been verified against the deterministic PIN simulator. Rule 1 applies exact PIN priority. No overlap exists under current 2026.4 rule version.",
      },
    ];
  }
  if (ticket.id === "TCK-2026-017") {
    return [
      {
        id: `${ticket.id}-m1`,
        author: sender,
        designation: org || "Central Plant",
        isAdmin: false,
        timestamp: ticket.createdAt,
        content:
          "18 student portrait records in Batch #ORD-2026-0086 fall below 300 DPI pre-press threshold. Clarification requested prior to plate release.",
      },
    ];
  }
  return [
    {
      id: `${ticket.id}-m1`,
      author: sender,
      designation: org || "Institution",
      isAdmin: false,
      timestamp: ticket.createdAt,
      content:
        "Submitted updated CBSE Class 10 affiliation annexure for UDISE record verification.",
    },
    {
      id: `${ticket.id}-m2`,
      author: "Priya Sharma",
      designation: "Reseller Network Manager",
      isAdmin: true,
      timestamp: ticket.lastUpdated || ticket.createdAt,
      content:
        "Affiliation annexure reviewed and verified. Institution compliance record updated.",
    },
  ];
}

export default function AdminSupportPage() {
  return (
    <AppShell initialRole="admin">
      <SupportWorkspace />
    </AppShell>
  );
}

function SupportWorkspace() {
  const { currentUser } = useRole();
  const [tickets, setTickets] = useState([]);
  const [messagesByTicket, setMessagesByTicket] = useState({});
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    platformService
      .getSupportTickets()
      .then((data) => {
        setTickets(data);
        const initialThreads = {};
        for (const t of data) {
          initialThreads[t.id] = buildInitialMessages(t);
        }
        setMessagesByTicket(initialThreads);
        if (data.length > 0) setSelectedTicketId(data[0].id);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchId = t.id.toLowerCase().includes(q);
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchSender = t.raisedBy.toLowerCase().includes(q);
        if (!matchId && !matchTitle && !matchSender) return false;
      }
      return true;
    });
  }, [tickets, priorityFilter, search]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const selectedMessages = selectedTicket ? messagesByTicket[selectedTicket.id] || [] : [];

  const handleSelectTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
    setReplyError(null);
    setShowMobileDetail(true);
  };

  const handleStatusChange = (newStatus) => {
    if (!selectedTicket) return;
    const nowTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const updatedLabel = `Today, ${nowTime}`;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id ? { ...t, status: newStatus, lastUpdated: updatedLabel } : t
      )
    );
    setToast(
      `Ticket ${selectedTicket.id} updated to ${STATUS_LABEL_MAP[newStatus] || newStatus}.`
    );
    setTimeout(() => setToast(null), 4000);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (isSending || !selectedTicket) return;

    if (!replyText.trim()) {
      setReplyError("Enter an official administrative reply or resolution before sending.");
      return;
    }

    setReplyError(null);
    setIsSending(true);

    const nowTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const timestamp = `Today, ${nowTime} IST`;

    setTimeout(() => {
      const newMsg = {
        id: `${selectedTicket.id}-m-${Date.now()}`,
        author: currentUser?.name || "Vikram Malhotra",
        designation: currentUser?.designation || "Head of Platform Operations",
        isAdmin: true,
        timestamp,
        content: replyText.trim(),
      };

      setMessagesByTicket((prev) => ({
        ...prev,
        [selectedTicket.id]: [...(prev[selectedTicket.id] || []), newMsg],
      }));

      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? {
                ...t,
                lastUpdated: timestamp,
                messagesCount: (t.messagesCount || 0) + 1,
                status: t.status === "open" ? "in_progress" : t.status,
              }
            : t
        )
      );

      setReplyText("");
      setIsSending(false);
      setToast("Official administrative resolution recorded and dispatched to dispute parties.");
      setTimeout(() => setToast(null), 4000);
    }, 200);
  };

  const selectedSender = selectedTicket ? parseSenderInfo(selectedTicket.raisedBy) : { sender: "", org: "" };

  return (
    <PageContainer
      title="Disputes & Helpdesk"
      subtitle="Review partner territory queries, pre-press exceptions, and school verification threads."
    >
        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer ml-3"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Unified Two-Column Support Inbox */}
        <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
          {/* Left Panel: Dispute Thread List */}
          <div
            className={`lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex flex-col ${
              showMobileDetail ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Active Dispute Threads
                </h2>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {filteredTickets.length} of {tickets.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    placeholder="Search ID, subject, or sender..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search dispute threads"
                    className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear thread search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="h-8 px-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {isLoading ? (
                <div className="p-6 text-xs text-[var(--text-muted)]">Loading dispute threads...</div>
              ) : filteredTickets.length === 0 ? (
                <div className="p-6 text-xs text-[var(--text-muted)] text-center space-y-2">
                  <p>No dispute threads match the current filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPriorityFilter("all");
                    }}
                    className="text-xs font-medium text-[var(--text-primary)] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                filteredTickets.map((t) => {
                  const isSelected = selectedTicket?.id === t.id;
                  const pMeta = PRIORITY_META[t.priority] || PRIORITY_META.low;
                  const { sender, org } = parseSenderInfo(t.raisedBy);

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTicket(t.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer space-y-1 ${
                        isSelected
                          ? "bg-[var(--bg-secondary)] border-l-2 border-l-[#18181B] dark:border-l-[#F4F4F5]"
                          : "hover:bg-[var(--bg-hover)] border-l-2 border-l-transparent"
                      }`}
                    >
                      {/* Top line: Ticket ID & understated Priority */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-[var(--text-muted)] tabular-nums">{t.id}</span>
                        <span className={`inline-flex items-center gap-1.5 font-medium ${pMeta.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dot}`} />
                          {pMeta.label}
                        </span>
                      </div>

                      {/* Main line: Subject */}
                      <div className="text-[13px] font-medium text-[var(--text-primary)] leading-snug line-clamp-2">
                        {t.title}
                      </div>

                      {/* Secondary line: Sender/Org & status */}
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] pt-0.5">
                        <span className="truncate">
                          {sender}
                          {org ? ` · ${org}` : ""}
                        </span>
                        <span className="shrink-0">
                          {STATUS_LABEL_MAP[t.status] || t.status.replace("_", " ")}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Panel: Conversation Workspace */}
          <div
            className={`lg:col-span-7 xl:col-span-8 flex flex-col min-h-[520px] ${
              showMobileDetail ? "flex" : "hidden lg:flex"
            }`}
          >
            {selectedTicket ? (
              <>
                {/* Conversation Header */}
                <div className="px-5 py-4 border-b border-[var(--border-subtle)] space-y-1.5 shrink-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--text-muted)]">
                      <button
                        type="button"
                        onClick={() => setShowMobileDetail(false)}
                        className="lg:hidden inline-flex items-center gap-1 text-[var(--text-primary)] font-medium mr-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Threads</span>
                      </button>
                      <span className="tabular-nums font-medium text-[var(--text-primary)]">
                        {selectedTicket.id}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span>
                        {CATEGORY_LABELS[selectedTicket.type] ||
                          selectedTicket.type.replace("_", " ")}
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span>Created {selectedTicket.createdAt}</span>
                    </div>

                    <select
                      aria-label="Ticket status"
                      value={selectedTicket.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="h-7 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                    {selectedTicket.title}
                  </h3>

                  <div className="text-xs text-[var(--text-muted)]">
                    Initiated by{" "}
                    <span className="text-[var(--text-primary)] font-medium">{selectedSender.sender}</span>
                    {selectedSender.org ? ` (${selectedSender.org})` : ""} · Last updated{" "}
                    {selectedTicket.lastUpdated}
                  </div>
                </div>

                {/* Conversation Timeline */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[var(--bg-workspace)]">
                  {selectedMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl px-4 py-3 border border-[var(--border-subtle)] space-y-1.5 ${
                        msg.isAdmin
                          ? "ml-6 sm:ml-12 bg-[var(--bg-secondary)]"
                          : "mr-6 sm:mr-12 bg-[var(--bg-card)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <div>
                          <span className="font-semibold text-[var(--text-primary)]">{msg.author}</span>
                          {msg.designation && (
                            <span className="text-[var(--text-muted)] ml-1.5">· {msg.designation}</span>
                          )}
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-primary)] leading-relaxed">{msg.content}</p>
                    </div>
                  ))}
                </div>

                {/* Reply Composer */}
                <div className="px-5 py-3.5 bg-[var(--bg-card)] border-t border-[var(--border-subtle)] shrink-0">
                  <form onSubmit={handleSendReply} noValidate className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
                      <div className="flex-1 space-y-1">
                        <label htmlFor="support-reply" className="sr-only">
                          Official administrative reply
                        </label>
                        <textarea
                          id="support-reply"
                          rows={2}
                          placeholder="Write an official administrative reply or resolution..."
                          value={replyText}
                          onChange={(e) => {
                            setReplyText(e.target.value);
                            if (replyError) setReplyError(null);
                          }}
                          className={`w-full px-3 py-2 text-xs sm:text-sm rounded-lg border bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none ${
                            replyError
                              ? "border-red-300 dark:border-red-500/40"
                              : "border-[var(--border-subtle)] focus:border-[#9CA3AF]"
                          }`}
                        />
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        type="submit"
                        disabled={isSending}
                        className="h-9 px-4 rounded-lg shrink-0"
                        leftIcon={
                          isSending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {isSending ? "Sending..." : "Send"}
                      </Button>
                    </div>

                    {replyError && (
                      <p role="alert" className="text-[11px] text-red-700 dark:text-red-400">
                        {replyError}
                      </p>
                    )}
                  </form>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-[var(--text-muted)] text-xs p-8">
                Select a dispute thread to view its conversation history.
              </div>
            )}
          </div>
        </section>
      </PageContainer>
  );
}
