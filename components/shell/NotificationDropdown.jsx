"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, Clock, ShieldCheck, FileCheck, Package, Store, AlertCircle } from "lucide-react";
import { BellIcon } from "@phosphor-icons/react";
import { useRole } from "@/context/RoleContext";

const ROLE_NOTIFICATIONS = {
  admin: [
    {
      id: "N-A1",
      title: "New School Verification Submitted",
      desc: "St. Xavier's High School (Gorakhpur) submitted verification certificate and UDISE documentation.",
      time: "10 mins ago",
      unread: true,
      icon: ShieldCheck,
      iconColor: "text-violet-600 bg-violet-50",
    },
    {
      id: "N-A2",
      title: "Territory Allocation Warning",
      desc: "PIN 273001 had 2 overlapping reseller claims. Auto-priority assigned to Apex ID Solutions.",
      time: "1 hour ago",
      unread: true,
      icon: AlertCircle,
      iconColor: "text-amber-600 bg-amber-50",
    },
  ],
  school: [
    {
      id: "N-S1",
      title: "ID Proof Ready for School Approval",
      desc: "Apex ID Solutions submitted watermarked proof for Class 6A (42 cards) for principal sign-off.",
      time: "25 mins ago",
      unread: true,
      icon: FileCheck,
      iconColor: "text-blue-600 bg-blue-50",
    },
    {
      id: "N-S2",
      title: "12 Parent Consents Confirmed",
      desc: "Digital OTP consent recorded for Class 6A students under DPDP legal basis requirements.",
      time: "2 hours ago",
      unread: false,
      icon: ShieldCheck,
      iconColor: "text-emerald-600 bg-emerald-50",
    },
  ],
  teacher: [
    {
      id: "N-T1",
      title: "Class 6A Roster Ready for Submit",
      desc: "All required student fields and photographs completed for 42 students.",
      time: "15 mins ago",
      unread: true,
      icon: FileCheck,
      iconColor: "text-cyan-600 bg-cyan-50",
    },
    {
      id: "N-T2",
      title: "Correction Request Returned",
      desc: "School Admin returned Vivaan Mukherjee record: verify blood group documentation.",
      time: "3 hours ago",
      unread: false,
      icon: AlertCircle,
      iconColor: "text-amber-600 bg-amber-50",
    },
  ],
  reseller: [
    {
      id: "N-R1",
      title: "New Sharing Grant from DPS R.K. Puram",
      desc: "School Admin shared 'Class 6A Batch 2026' with 42 verified student profiles for card design.",
      time: "35 mins ago",
      unread: true,
      icon: Store,
      iconColor: "text-amber-600 bg-amber-50",
    },
    {
      id: "N-R2",
      title: "Production Batch #BAT-092 Accepted",
      desc: "ID Cardo Plant queued your order for CR80 PVC printing (Scheduled dispatch: 30 Nov).",
      time: "4 hours ago",
      unread: false,
      icon: Package,
      iconColor: "text-emerald-600 bg-emerald-50",
    },
  ],
  plant: [
    {
      id: "N-P1",
      title: "Incoming Manufacturing Order #ORD-2026-081",
      desc: "420 CR80 cards for Delhi Public School from Apex ID Solutions pending pre-press check.",
      time: "12 mins ago",
      unread: true,
      icon: Package,
      iconColor: "text-emerald-600 bg-emerald-50",
    },
    {
      id: "N-P2",
      title: "QC Inspection Passed for Class 10",
      desc: "418 good cards, 2 rejected for edge bleed recalibration. Re-print completed.",
      time: "1 hour ago",
      unread: false,
      icon: ShieldCheck,
      iconColor: "text-blue-600 bg-blue-50",
    },
  ],
};

export default function NotificationDropdown() {
  const { currentRole } = useRole();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(ROLE_NOTIFICATIONS[currentRole] || []);
  const dropdownRef = useRef(null);

  // Sync notifications on role change
  useEffect(() => {
    setNotifications(ROLE_NOTIFICATIONS[currentRole] || []);
  }, [currentRole]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <BellIcon size={19} className="text-slate-700" />
        {unreadCount > 0 && (
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 absolute top-1.5 right-1.5 ring-2 ring-white" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700">
                  {unreadCount} New
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No notifications</div>
            ) : (
              notifications.map((n) => {
                const Icon = n.icon;
                return (
                  <div
                    key={n.id}
                    className={`p-3.5 transition-colors cursor-pointer hover:bg-slate-50 flex items-start gap-3 ${
                      n.unread ? "bg-blue-50/30" : ""
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${n.iconColor}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-xs font-semibold text-slate-900 truncate">{n.title}</span>
                        <span className="text-[10px] text-slate-400 shrink-0 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{n.desc}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
            <span className="text-[11px] text-slate-500 font-medium hover:text-slate-800 cursor-pointer">
              View all notification history →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
