"use client";

import React, { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { platformService } from "@/services/platformService";
import {
  LifeBuoy,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Clock,
  Send,
  Building2,
  Store,
  Info,
  X,
} from "lucide-react";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    platformService.getSupportTickets().then((data) => {
      setTickets(data);
      if (data.length > 0) setSelectedTicket(data[0]);
    });
  }, []);

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setToast("Official administrative resolution recorded and dispatched to dispute parties.");
    setReplyText("");
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <AppShell initialRole="admin">
      <PageContainer
        title="Disputes, Queries & Exception Helpdesk"
        subtitle="Manage communication threads, territory overlap inquiries, pre-press file exceptions, and commercial clarifications."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="admin" />
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
              Screen A-20
            </span>
          </div>
        }
      >
        {/* Synthetic Demonstration Notice */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Fictional Enterprise Demonstration Dataset:</strong> Dispute tickets, partner threads, and query messages are synthetic mocks for platform UI/UX verification.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-bold uppercase shrink-0">
            Mock Data
          </span>
        </div>

        {/* Global Toast */}
        {toast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-bold text-emerald-700 hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Support Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tickets List */}
          <Card className="lg:col-span-1">
            <Card.Header>
              <Card.Title>Active Dispute & Inquiry Threads</Card.Title>
              <Card.Description>Open queries requiring headquarters intervention.</Card.Description>
            </Card.Header>

            <Card.Body className="p-0">
              <div className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-4 transition-colors cursor-pointer space-y-1 ${
                      selectedTicket?.id === t.id
                        ? "bg-violet-50/80 border-l-4 border-violet-600"
                        : "hover:bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-700">{t.id}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                          t.priority === "high"
                            ? "bg-rose-100 text-rose-800"
                            : t.priority === "medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>

                    <div className="font-semibold text-slate-900 text-xs line-clamp-2">
                      {t.title}
                    </div>

                    <div className="text-[11px] text-slate-500 truncate">
                      From: {t.raisedBy}
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* Ticket Detail / Conversation Thread */}
          <Card className="lg:col-span-2 flex flex-col h-[520px]">
            {selectedTicket ? (
              <>
                <Card.Header className="shrink-0 border-b border-slate-100">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded border border-violet-200">
                          {selectedTicket.id}
                        </span>
                        <span className="text-xs text-slate-400 capitalize">
                          {selectedTicket.type.replace("_", " ")}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                        {selectedTicket.title}
                      </h3>
                      <div className="text-xs text-slate-500">
                        Initiated by: <strong>{selectedTicket.raisedBy}</strong> · {selectedTicket.createdAt}
                      </div>
                    </div>
                  </div>
                </Card.Header>

                <Card.Body className="flex-1 overflow-y-auto space-y-3 p-4 bg-slate-50/50">
                  <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span>{selectedTicket.raisedBy}</span>
                      <span className="text-slate-400 font-normal">{selectedTicket.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      We have detected a potential postal code overlap in the newly published territory boundaries. Please review our signed agreement territorial schedule and confirm priority mapping.
                    </p>
                  </div>

                  <div className="p-3.5 bg-violet-50/80 rounded-xl border border-violet-200 space-y-1 ml-6">
                    <div className="flex items-center justify-between text-xs font-semibold text-violet-950">
                      <span>Vikram Malhotra (Platform Lead Admin)</span>
                      <span className="text-slate-400 font-normal">28 Nov 2026, 11:15 IST</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Territory boundaries have been verified against the deterministic PIN simulator (§2.3). Rule 1 applies exact PIN priority. No overlap exists under current 2026.4 rule version.
                    </p>
                  </div>
                </Card.Body>

                <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
                  <form onSubmit={handleSendReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type official administrative reply or resolution..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      type="submit"
                      className="bg-violet-600 hover:bg-violet-700"
                      leftIcon={<Send className="w-3.5 h-3.5" />}
                    >
                      Send
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <Card.Body className="flex items-center justify-center h-full text-slate-400 text-xs">
                Select a dispute or support thread from the left list.
              </Card.Body>
            )}
          </Card>
        </div>
      </PageContainer>
    </AppShell>
  );
}
