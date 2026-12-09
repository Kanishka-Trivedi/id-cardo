"use client";

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import {
  X,
  Store,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  MapPin,
  Building2,
  FileCheck,
} from "@/components/ui/icons";
import { generateNextResellerId } from "@/data/mockResellersData";

export default function RegisterResellerModal({
  isOpen,
  onClose,
  onSubmit,
  currentResellers = [],
}) {
  const nextId = generateNextResellerId(currentResellers);

  const [formData, setFormData] = useState({
    name: "",
    tradeName: "",
    owner: "",
    email: "",
    phone: "",
    city: "",
    state: "Delhi",
    primaryZone: "North Zone",
    gstin: "",
    pan: "",
    pinsInput: "",
    districtsInput: "",
    pricingTier: "Tier 2 - Standard (₹18.50 / card)",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Legal business name is required.";
    if (!formData.owner.trim()) errs.owner = "Authorized signatory / owner name is required.";
    if (!formData.email.trim() || !formData.email.includes("@")) {
      errs.email = "Valid official email address is required.";
    }
    if (!formData.phone.trim()) errs.phone = "Contact phone number is required.";
    if (!formData.city.trim()) errs.city = "City is required.";
    if (!formData.gstin.trim() || formData.gstin.trim().length !== 15) {
      errs.gstin = "Valid 15-character GSTIN is required.";
    }
    if (!formData.pan.trim() || formData.pan.trim().length !== 10) {
      errs.pan = "Valid 10-character PAN is required.";
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      // Parse PINs
      const pins = formData.pinsInput
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length === 6);

      const districts = formData.districtsInput
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);

      const newPartner = {
        id: nextId,
        name: formData.name.trim(),
        tradeName: formData.tradeName.trim() || formData.name.trim(),
        owner: formData.owner.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        state: formData.state,
        primaryZone: formData.primaryZone,
        territory: {
          description: `${formData.city} & Surrounding Districts`,
          pins: pins.length > 0 ? pins : ["110001"],
          districts: districts.length > 0 ? districts : [formData.city],
          states: [formData.state],
          effectiveFrom: "Pending Approval",
        },
        assignedSchoolsCount: 0,
        activeOrdersCount: 0,
        cardsDelivered: "0",
        capacity: 0,
        status: "pending", // Starts as pending per Dual-Custody Flow 1
        kyc: {
          gstin: formData.gstin.trim().toUpperCase(),
          pan: formData.pan.trim().toUpperCase(),
          bankVerified: true,
          bankName: "Verified Commercial Current Account",
          agreementSigned: true,
          dpaSigned: true,
          approvalStatus: "pending_secondary",
          createdBy: "Platform Admin (Current Session)",
          approvedBy: null, // Requires second admin approval
          approvedAt: null,
        },
        pricingTier: formData.pricingTier,
        commissionRate: "11.5% Margin per delivered batch",
        sampleSchools: [],
        isFictionalDemo: true,
      };

      onSubmit?.(newPartner);
      setIsSubmitting(false);
      onClose();
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-[var(--bg-card)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-[#18181B] dark:bg-[#2C303A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white flex items-center justify-center font-bold text-xs">
              ICR
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Register New Reseller Partner
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Permanent ID will be permanently assigned: <span className="tabular-nums text-neutral-300 font-semibold">{nextId}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[72vh] overflow-y-auto text-xs sm:text-sm">
            {/* Dual-Custody Notice */}
            <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg flex items-start gap-2.5 text-xs text-[var(--text-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--text-primary)] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Separation of Duties & Dual-Custody Rule:</span>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed mt-0.5">
                  Registering a partner reserves their permanent ID and saves credentials in <strong>Pending KYC</strong> status. Per governance policy, a second administrator must review and approve before territory allocation becomes operational.
                </p>
              </div>
            </div>

            {/* Grid Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Business Name */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Legal Business Name <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Haryana Secure Print Solutions Pvt Ltd"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.name ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.name && <p className="text-[11px] text-rose-600 font-medium">{errors.name}</p>}
              </div>

              {/* Trade Name */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Trade / Brand Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Haryana Card Hub"
                  value={formData.tradeName}
                  onChange={(e) => handleChange("tradeName", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              {/* Owner / Signatory */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Authorized Signatory / Owner <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar Sharma"
                  value={formData.owner}
                  onChange={(e) => handleChange("owner", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.owner ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.owner && <p className="text-[11px] text-rose-600 font-medium">{errors.owner}</p>}
              </div>

              {/* Official Email */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Official Email Address <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. admin@haryanacards.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.email ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.email && <p className="text-[11px] text-rose-600 font-medium">{errors.email}</p>}
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Contact Phone Number <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="+91 98120 44556"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.phone ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.phone && <p className="text-[11px] text-rose-600 font-medium">{errors.phone}</p>}
              </div>

              {/* City */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Registered City <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Gurugram"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                    errors.city ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.city && <p className="text-[11px] text-rose-600 font-medium">{errors.city}</p>}
              </div>

              {/* Primary Zone */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Primary Territory Zone
                </label>
                <select
                  value={formData.primaryZone}
                  onChange={(e) => handleChange("primaryZone", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 bg-[var(--bg-workspace)]"
                >
                  <option value="North Zone">North Zone (Delhi, UP, Haryana, Punjab, Rajasthan)</option>
                  <option value="West Zone">West Zone (Maharashtra, Gujarat, Goa)</option>
                  <option value="South Zone">South Zone (Karnataka, Tamil Nadu, Kerala, Telangana)</option>
                  <option value="East Zone">East Zone (Assam, West Bengal, Odisha, Northeast)</option>
                </select>
              </div>

              {/* State */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  State / Territory
                </label>
                <input
                  type="text"
                  placeholder="e.g. Haryana"
                  value={formData.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              {/* GSTIN */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  GSTIN Identification <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="06AABCH1234D1Z8 (15 chars)"
                  value={formData.gstin}
                  onChange={(e) => handleChange("gstin", e.target.value)}
                  maxLength={15}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] tabular-nums text-xs sm:text-sm focus:outline-none focus:ring-2 uppercase ${
                    errors.gstin ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.gstin && <p className="text-[11px] text-rose-600 font-medium">{errors.gstin}</p>}
              </div>

              {/* PAN */}
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Entity PAN <span className="text-red-700 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="AABCH1234D (10 chars)"
                  value={formData.pan}
                  onChange={(e) => handleChange("pan", e.target.value)}
                  maxLength={10}
                  className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] tabular-nums text-xs sm:text-sm focus:outline-none focus:ring-2 uppercase ${
                    errors.pan ? "border-rose-300 focus:ring-rose-500 bg-rose-50/30" : "border-[var(--border-subtle)] focus:ring-[#2563EB]/25"
                  }`}
                />
                {errors.pan && <p className="text-[11px] text-rose-600 font-medium">{errors.pan}</p>}
              </div>

              {/* Initial PIN codes */}
              <div className="space-y-1 col-span-1 sm:col-span-2">
                <label className="font-semibold text-[var(--text-primary)] text-xs">
                  Initial Postal PIN Codes (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 122001, 122002, 122003"
                  value={formData.pinsInput}
                  onChange={(e) => handleChange("pinsInput", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] tabular-nums text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
                <p className="text-[11px] text-[var(--text-muted)]">
                  Exact PINs assigned to this partner. Deterministic engine maps institutions to this reseller upon school signup.
                </p>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-6 py-4 bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-xs text-[var(--text-muted)]">
              Assigned ID: <strong className="tabular-nums font-semibold text-[var(--text-primary)]">{nextId}</strong>
            </span>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" type="button" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                isLoading={isSubmitting}
              >
                Register Reseller Partner
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
