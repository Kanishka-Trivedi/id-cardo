"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Receipt,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  DollarSign,
  Download,
  Send,
  Trash2,
  ShieldCheck,
  Info,
} from "@/components/ui/icons";

export default function ResellerQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  // New Quote Form State
  const [newQuoteSchoolId, setNewQuoteSchoolId] = useState("SCH-DEL-001");
  const [newQuoteTitle, setNewQuoteTitle] = useState("Annual Lanyard & Smart Card Accessories Pack");
  const [newQuoteQuantity, setNewQuoteQuantity] = useState(500);
  const [lineItems, setLineItems] = useState([
    { name: "20mm Multi-Color Woven Satin Lanyard with School Logo", unitPrice: 25 },
    { name: "Custom Embossed Metallic Holomark Foil Overlay", unitPrice: 12 },
    { name: "Rigid Polycarbonate Break-Away Card Holders", unitPrice: 18 },
  ]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [qData, sData] = await Promise.all([
        resellerService.getQuotes(),
        resellerService.getAssignedSchools(),
      ]);
      setQuotes(qData);
      setSchools(sData);
    } catch (err) {
      console.error("Failed to load quotes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { name: "Supplementary Custom Service", unitPrice: 10 }]);
  };

  const handleRemoveLineItem = (index) => {
    setLineItems(lineItems.filter((_, idx) => idx !== index));
  };

  const handleUpdateLineItem = (index, field, value) => {
    const updated = [...lineItems];
    updated[index][field] = field === "unitPrice" ? Number(value) || 0 : value;
    setLineItems(updated);
  };

  // Financial calculations
  const subtotal = lineItems.reduce((acc, item) => acc + item.unitPrice * newQuoteQuantity, 0);
  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const handleCreateQuote = async (e) => {
    e.preventDefault();
    try {
      const school = schools.find((s) => s.id === newQuoteSchoolId);
      const quoteData = {
        schoolId: newQuoteSchoolId,
        schoolName: school ? school.name : "Assigned School",
        title: newQuoteTitle,
        cardQuantity: newQuoteQuantity,
        services: lineItems.map((item) => ({
          name: item.name,
          unitPrice: `₹${item.unitPrice.toFixed(2)}`,
          total: `₹${(item.unitPrice * newQuoteQuantity).toLocaleString("en-IN")}`,
        })),
        subtotal: `₹${subtotal.toLocaleString("en-IN")}`,
        gst: `₹${gstAmount.toLocaleString("en-IN")}`,
        grandTotal: `₹${grandTotal.toLocaleString("en-IN")}`,
      };

      await resellerService.createQuote(quoteData);
      setIsModalOpen(false);
      setActionSuccess("Quotation successfully generated and transmitted to School Principal.");
      loadData();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert("Failed to create quote: " + err.message);
    }
  };

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Quotations & Accessory Margins"
        subtitle="Commercial proposals for value-added school accessories (Lanyards, RFID encoding, Smart Holders) under direct billing policy"
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Quotation</span>
          </button>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Quotes List Table */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading quotations...</div>
          ) : quotes.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-muted)]">No quotations found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-4">Quote Details</th>
                    <th className="py-2.5 px-4">Client School</th>
                    <th className="py-2.5 px-4">Volume & Scope</th>
                    <th className="py-2.5 px-4">Financials (excl. Base PVC)</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {quotes.map((q) => (
                    <tr key={q.id} className="hover:bg-[var(--bg-workspace)] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">{q.title}</div>
                        <div className="tabular-nums text-[10px] text-[var(--text-muted)]">Ref: {q.id} • Issued: {q.sentAt}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-[var(--text-primary)] font-medium">{q.schoolName}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">Valid till: {q.validTill}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-amber-700">{q.cardQuantity} Units</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{q.services?.length || 0} line items</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-[var(--text-primary)]">{q.grandTotal}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">Subtotal: {q.subtotal} + GST ({q.gst})</div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusChip
                          status={q.status === "accepted" ? "approved" : "pending"}
                          label={q.status === "accepted" ? "Accepted by School" : "Sent to School"}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => alert(`Downloading formal PDF proposal for ${q.id}`)}
                            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
                            title="Download Quote PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => alert(`Quote reminder resent to ${q.schoolName}`)}
                            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
                            title="Resend to School"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: Create New Quote */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--bg-card)] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[var(--border-subtle)] space-y-4 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Create Supplementary Quotation</h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateQuote} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">Target Client School</label>
                  <select
                    value={newQuoteSchoolId}
                    onChange={(e) => setNewQuoteSchoolId(e.target.value)}
                    className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2 focus:ring-2 focus:ring-[#2563EB]/25"
                  >
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[var(--text-secondary)] mb-1">Quotation Title</label>
                    <input
                      type="text"
                      value={newQuoteTitle}
                      onChange={(e) => setNewQuoteTitle(e.target.value)}
                      className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2 focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[var(--text-secondary)] mb-1">Quantity (Units / Cards)</label>
                    <input
                      type="number"
                      value={newQuoteQuantity}
                      onChange={(e) => setNewQuoteQuantity(Number(e.target.value) || 0)}
                      className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2 focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                  </div>
                </div>

                {/* Line Items Builder */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between font-semibold text-[var(--text-primary)]">
                    <span>Supplementary Line Items</span>
                    <button
                      type="button"
                      onClick={handleAddLineItem}
                      className="text-[11px] text-amber-600 hover:underline flex items-center gap-1 font-bold"
                    >
                      <Plus className="w-3 h-3" />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-2">
                    {lineItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-[var(--bg-workspace)] p-2 rounded-lg border border-[var(--border-subtle)]">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateLineItem(idx, "name", e.target.value)}
                          className="flex-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded p-1.5 text-xs"
                          placeholder="Service or accessory description"
                          required
                        />
                        <div className="flex items-center gap-1 w-28">
                          <span className="text-[var(--text-muted)]">₹</span>
                          <input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateLineItem(idx, "unitPrice", e.target.value)}
                            className="w-full bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded p-1.5 text-xs text-right tabular-nums"
                            placeholder="Unit ₹"
                            required
                          />
                        </div>
                        {lineItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(idx)}
                            className="p-1 text-[var(--text-muted)] hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="p-3 bg-[var(--bg-workspace)] rounded-xl space-y-1.5 border border-[var(--border-subtle)] text-xs">
                  <div className="flex justify-between text-[var(--text-secondary)]">
                    <span>Subtotal ({newQuoteQuantity} sets):</span>
                    <span className="tabular-nums font-semibold text-[var(--text-primary)]">₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-[var(--text-secondary)]">
                    <span>Goods & Services Tax (GST 18%):</span>
                    <span className="tabular-nums text-[var(--text-secondary)]">₹{gstAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-[var(--text-primary)] font-bold pt-1 border-t border-[var(--border-subtle)] text-sm">
                    <span>Total Proposal Value:</span>
                    <span className="tabular-nums text-amber-700">₹{grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs"
                  >
                    Submit Proposal to Principal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
