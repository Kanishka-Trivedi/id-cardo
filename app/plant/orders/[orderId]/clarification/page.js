"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import {
  MessageSquare,
  ArrowLeft,
  Send,
  AlertTriangle,
  Building2,
  CheckSquare,
  User,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

function ClarificationThreadContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (orderId) {
      loadData();
    }
  }, [orderId]);

  const loadData = async () => {
    try {
      const [ord, thread] = await Promise.all([
        manufacturerService.getOrderById(orderId),
        manufacturerService.getClarificationThread(orderId),
      ]);
      setOrder(ord);
      setMessages(thread);
    } catch (err) {
      console.error("Failed to load clarification thread:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const msg = await manufacturerService.sendClarificationMessage(orderId, newMessage);
      setMessages((prev) => [...prev, msg]);
      setNewMessage("");
      setActionSuccess("Message dispatched to reseller partner.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      alert("Error sending message: " + err.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Loading Thread...">
          <div className="p-8 text-center text-xs text-slate-400">Loading clarification messages...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell currentRole="plant">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Production order not found.</p>
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Floor</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell currentRole="plant">
      <PageContainer
        title={`Clarification Thread: ${order.id}`}
        subtitle={`${order.schoolName} • Reseller: ${order.resellerName} (${order.resellerId})`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders</span>
            </Link>

            <Link
              href={`/plant/orders/${order.id}/prepress`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Re-run Pre-press Check</span>
            </Link>
          </div>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Hold Notice Banner */}
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-rose-950 leading-relaxed">
            <span className="font-semibold">Order On Hold Pending Artwork / File Revision:</span> This production batch is locked in the plant scheduling queue. Reseller must adjust artwork layers in Template Studio and upload a clean pre-press revision. If artwork changes affect visible student data or badges, School Principal re-approval is triggered.
          </div>
        </div>

        {/* Chat / Clarification Thread Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[520px] overflow-hidden">
          {/* Thread Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-900">Pre-press Specification Thread</span>
            </div>
            <StatusChip status="rejected" label="Clarification Required" />
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40">
            {messages.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No clarification messages logged yet. Post a query below.
              </div>
            ) : (
              messages.map((msg) => {
                const isPlant = msg.senderRole === "plant";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${
                      isPlant ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1">
                      <span className="font-semibold text-slate-700">{msg.sender}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isPlant
                          ? "bg-emerald-600 text-white rounded-br-none shadow-sm"
                          : "bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Reply Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type clarification message or specification instructions to reseller..."
              className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
              required
            />
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm disabled:opacity-50 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ClarificationPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-slate-400">Loading clarification thread...</div>
        </div>
      }
    >
      <ClarificationThreadContent />
    </React.Suspense>
  );
}
