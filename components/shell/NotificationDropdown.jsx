"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Bell, Clock, ShieldCheck, FileCheck, Package, Store, AlertCircle } from "@/components/ui/icons";
import { useRole } from "@/context/RoleContext";

const ROLE_NOTIFICATIONS = {
  admin: [
    {
      id: "N-A1",
      title: "New School Verification Submitted",
      desc: "St. Xavier's High School (Gorakhpur) submitted UDISE verification.",
      time: "10m",
      unread: true,
      icon: ShieldCheck,
    },
    {
      id: "N-A2",
      title: "Territory Overlap Resolved",
      desc: "PIN 273001 routed to Apex ID Solutions via exact PIN priority.",
      time: "1h",
      unread: true,
      icon: AlertCircle,
    },
  ],
  school: [
    {
      id: "N-S1",
      title: "ID Proof Ready for Approval",
      desc: "Apex ID Solutions submitted watermarked proof for Class 6A (42 cards).",
      time: "25m",
      unread: true,
      icon: FileCheck,
    },
    {
      id: "N-S2",
      title: "12 Parent Consents Confirmed",
      desc: "Digital OTP consent recorded for Class 6A students.",
      time: "2h",
      unread: false,
      icon: ShieldCheck,
    },
  ],
  teacher: [
    {
      id: "N-T1",
      title: "Class 6A Roster Ready",
      desc: "All student fields and portraits completed for 42 students.",
      time: "15m",
      unread: true,
      icon: FileCheck,
    },
    {
      id: "N-T2",
      title: "Correction Requested",
      desc: "Vivaan Mukherjee record requires updated blood group note.",
      time: "3h",
      unread: false,
      icon: AlertCircle,
    },
  ],
  reseller: [
    {
      id: "N-R1",
      title: "New Sharing Grant",
      desc: "DPS R.K. Puram shared 42 verified Class 6A profiles.",
      time: "35m",
      unread: true,
      icon: Store,
    },
    {
      id: "N-R2",
      title: "Batch #BAT-092 Accepted",
      desc: "Manufacturing queued for CR80 PVC printing.",
      time: "4h",
      unread: false,
      icon: Package,
    },
  ],
  plant: [
    {
      id: "N-P1",
      title: "Incoming Order #ORD-2026-081",
      desc: "420 CR80 cards for DPS pending pre-press check.",
      time: "12m",
      unread: true,
      icon: Package,
    },
    {
      id: "N-P2",
      title: "QC Passed for Class 10",
      desc: "418 cards cleared quality check.",
      time: "1h",
      unread: false,
      icon: ShieldCheck,
    },
  ],
};

export default function NotificationDropdown() {
  const { currentRole } = useRole();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(ROLE_NOTIFICATIONS[currentRole] || []);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    setNotifications(ROLE_NOTIFICATIONS[currentRole] || []);
  }, [currentRole]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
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
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
      >
        <Bell className="w-4 h-4" strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-500 absolute top-1.5 right-1.5 ring-2 ring-[var(--bg-workspace)]" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-80 bg-[var(--bg-card)] rounded-2xl shadow-lg border border-[var(--border-subtle)] overflow-hidden z-40 origin-top-right animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Notifications{unreadCount > 0 ? ` (${unreadCount})` : ""}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] text-[var(--text-primary)] hover:underline font-medium cursor-pointer"
              >
                Mark read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {notifications.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--text-muted)]">No notifications</div>
            ) : (
              notifications.map((n) => {
                const Icon = n.icon;
                return (
                  <div
                    key={n.id}
                    className={`p-3 hover:bg-[var(--bg-hover)] transition-colors flex items-start gap-2.5 ${
                      n.unread ? "bg-[var(--bg-workspace)]" : ""
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" strokeWidth={1.75} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">{n.title}</span>
                        <span className="text-[10px] text-[var(--text-muted)] shrink-0 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5 line-clamp-2">{n.desc}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
