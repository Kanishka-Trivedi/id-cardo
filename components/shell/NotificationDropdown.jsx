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
      iconColor: "text-[#8A5A2B] bg-[#E9DFCF]",
    },
    {
      id: "N-A2",
      title: "Territory Allocation Warning",
      desc: "PIN 273001 had 2 overlapping reseller claims. Auto-priority assigned to Apex ID Solutions.",
      time: "1 hour ago",
      unread: true,
      icon: AlertCircle,
      iconColor: "text-[#B5651D] bg-[#E9DFCF]",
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
      iconColor: "text-[#8A5A2B] bg-[#E9DFCF]",
    },
    {
      id: "N-S2",
      title: "12 Parent Consents Confirmed",
      desc: "Digital OTP consent recorded for Class 6A students under DPDP legal basis requirements.",
      time: "2 hours ago",
      unread: false,
      icon: ShieldCheck,
      iconColor: "text-[#4E6E58] bg-[#E9DFCF]",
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
      iconColor: "text-[#8A5A2B] bg-[#E9DFCF]",
    },
    {
      id: "N-T2",
      title: "Correction Request Returned",
      desc: "School Admin returned Vivaan Mukherjee record: verify blood group documentation.",
      time: "3 hours ago",
      unread: false,
      icon: AlertCircle,
      iconColor: "text-[#B5651D] bg-[#E9DFCF]",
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
      iconColor: "text-[#B5651D] bg-[#E9DFCF]",
    },
    {
      id: "N-R2",
      title: "Production Batch #BAT-092 Accepted",
      desc: "ID Cardo Plant queued your order for CR80 PVC printing (Scheduled dispatch: 30 Nov).",
      time: "4 hours ago",
      unread: false,
      icon: Package,
      iconColor: "text-[#4E6E58] bg-[#E9DFCF]",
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
      iconColor: "text-[#4E6E58] bg-[#E9DFCF]",
    },
    {
      id: "N-P2",
      title: "QC Inspection Passed for Class 10",
      desc: "418 good cards, 2 rejected for edge bleed recalibration. Re-print completed.",
      time: "1 hour ago",
      unread: false,
      icon: ShieldCheck,
      iconColor: "text-[#8A5A2B] bg-[#E9DFCF]",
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
        className="p-2 rounded-lg text-[#7A6A58] hover:text-[#2B2118] hover:bg-[#E9DFCF] transition-colors relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A2B]"
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <BellIcon size={19} className="text-[#2B2118]" />
        {unreadCount > 0 && (
          <span className="w-2.5 h-2.5 rounded-full bg-[#B5651D] absolute top-1.5 right-1.5 ring-2 ring-[#F6F1E9]" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FBF8F3] rounded-2xl shadow-xl border border-[#D9CDB8] overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 py-3 bg-[#E9DFCF]/70 border-b border-[#D9CDB8] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2B2118]">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#E9DFCF] text-[#8A5A2B] border border-[#D9CDB8]">
                  {unreadCount} New
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] text-[#8A5A2B] hover:text-[#B5651D] font-medium cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[#D9CDB8]/60">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#7A6A58]">No notifications</div>
            ) : (
              notifications.map((n) => {
                const Icon = n.icon;
                return (
                  <div
                    key={n.id}
                    className={`p-3.5 transition-colors cursor-pointer hover:bg-[#E9DFCF]/45 flex items-start gap-3 ${
                      n.unread ? "bg-[#E9DFCF]/25" : ""
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${n.iconColor}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="text-xs font-semibold text-[#2B2118] truncate">{n.title}</span>
                        <span className="text-[10px] text-[#7A6A58] shrink-0 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7A6A58] leading-relaxed line-clamp-2">{n.desc}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 bg-[#E9DFCF]/60 border-t border-[#D9CDB8] text-center">
            <span className="text-[11px] text-[#7A6A58] font-medium hover:text-[#2B2118] cursor-pointer">
              View all notification history →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
