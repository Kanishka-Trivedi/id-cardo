"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import ConversationWorkspace from "@/components/ui/ConversationWorkspace";
import { platformService } from "@/services/platformService";
import { useRole } from "@/context/RoleContext";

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

  const threadItems = useMemo(
    () =>
      filteredTickets.map((t) => {
        const pMeta = PRIORITY_META[t.priority] || PRIORITY_META.low;
        const { sender, org } = parseSenderInfo(t.raisedBy);
        return {
          id: t.id,
          metaLeft: t.id,
          metaRight: (
            <span className={`inline-flex items-center gap-1.5 font-medium ${pMeta.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dot}`} />
              {pMeta.label}
            </span>
          ),
          title: t.title,
          participant: `${sender}${org ? ` · ${org}` : ""}`,
          statusLabel: STATUS_LABEL_MAP[t.status] || t.status.replace("_", " "),
        };
      }),
    [filteredTickets]
  );

  const normalizedMessages = useMemo(
    () =>
      selectedMessages.map((msg) => ({
        id: msg.id,
        author: msg.author,
        designation: msg.designation,
        timestamp: msg.timestamp,
        content: msg.content,
        isSelf: msg.isAdmin,
      })),
    [selectedMessages]
  );

  return (
    <ConversationWorkspace
      title="Disputes & Helpdesk"
      subtitle="Review partner territory queries, pre-press exceptions, and school verification threads."
      toast={toast}
      onDismissToast={() => setToast(null)}
      listTitle="Active Dispute Threads"
      totalCount={tickets.length}
      threads={threadItems}
      selectedThreadId={selectedTicketId}
      onSelectThread={handleSelectTicket}
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search ID, subject, or sender..."
      searchAriaLabel="Search dispute threads"
      listFilters={
        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="h-8 px-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF] cursor-pointer shrink-0"
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      }
      isLoadingList={isLoading}
      loadingListText="Loading dispute threads..."
      emptyListText="No dispute threads match the current filter."
      onClearFilters={() => {
        setSearch("");
        setPriorityFilter("all");
      }}
      showMobileDetail={showMobileDetail}
      onMobileBack={() => setShowMobileDetail(false)}
      mobileBackLabel="Threads"
      activeThread={selectedTicket}
      activeHeaderMeta={
        selectedTicket && (
          <>
            <span className="tabular-nums font-medium text-[var(--text-primary)]">
              {selectedTicket.id}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span>
              {CATEGORY_LABELS[selectedTicket.type] || selectedTicket.type.replace("_", " ")}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span>Created {selectedTicket.createdAt}</span>
          </>
        )
      }
      activeHeaderActions={
        selectedTicket && (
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
        )
      }
      activeHeaderTitle={selectedTicket?.title}
      activeHeaderSubtitle={
        selectedTicket && (
          <>
            Initiated by{" "}
            <span className="text-[var(--text-primary)] font-medium">{selectedSender.sender}</span>
            {selectedSender.org ? ` (${selectedSender.org})` : ""} · Last updated{" "}
            {selectedTicket.lastUpdated}
          </>
        )
      }
      messages={normalizedMessages}
      emptySelectionText="Select a dispute thread to view its conversation history."
      composerValue={replyText}
      onComposerChange={(val) => {
        setReplyText(val);
        if (replyError) setReplyError(null);
      }}
      onSubmitMessage={handleSendReply}
      composerPlaceholder="Write an official administrative reply or resolution..."
      composerLabel="Official administrative reply"
      composerError={replyError}
      isSending={isSending}
    />
  );
}
