/**
 * ID Cardo - Navigation Configuration for All 5 Roles
 * Kept strictly separate from UI components (§5).
 * 
 * Roles:
 * 1. admin: Platform Super Admin / Operations / Finance
 * 2. school: School Principal / Administrator
 * 3. teacher: Class Teacher / ID Department Operator
 * 4. reseller: Authorized Reseller Partner / Designer
 * 5. plant: ID Cardo Central Manufacturer / Plant Operator
 */

export const ROLE_DEFINITIONS = {
  admin: {
    id: "admin",
    name: "Platform Admin",
    shortName: "Admin",
    accentColor: "#7C3AED", // Violet-600
    accentColorName: "violet",
    topStripeClass: "bg-violet-600",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    activeItemClass: "bg-slate-800 text-white font-semibold",
    activeIconClass: "text-violet-400",
    defaultIdentifier: "ID: ADM-HQ-01",
    sampleUser: {
      name: "Vikram Malhotra",
      designation: "Head of Platform Operations",
      organization: "ID Cardo Central Headquarters",
      avatarInitials: "VM",
      email: "v.malhotra@idcardo.internal",
    },
    sections: [
      {
        title: "Platform Overview",
        items: [
          { label: "Overview & Analytics", path: "/admin", icon: "LayoutDashboard" },
          { label: "Audit & Compliance Log", path: "/admin/audit", icon: "ShieldCheck" },
        ],
      },
      {
        title: "Network & Tenancy",
        items: [
          { label: "Resellers Management", path: "/admin/resellers", icon: "Store", badge: "18 Active" },
          { label: "Territories & Allocation", path: "/admin/territories/simulate", icon: "MapPin", pill: "Engine" },
          { label: "Schools & Verification", path: "/admin/schools", icon: "Building2", badge: "4 Pending", badgeColor: "bg-amber-500/20 text-amber-300" },
          { label: "Platform Users", path: "/admin/users", icon: "Users" },
        ],
      },
      {
        title: "Commerce & Fulfillment",
        items: [
          { label: "Manufacturing Orders", path: "/admin/orders", icon: "Package", badge: "32 Open" },
          { label: "Finance & Settlements", path: "/admin/finance", icon: "Receipt" },
          { label: "Support & Disputes", path: "/admin/support", icon: "LifeBuoy" },
          { label: "Platform Settings", path: "/admin/settings", icon: "Sliders" },
        ],
      },
    ],
  },

  school: {
    id: "school",
    name: "School Admin",
    shortName: "School",
    accentColor: "#2563EB", // Cardo Blue / blue-600
    accentColorName: "blue",
    topStripeClass: "bg-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    activeItemClass: "bg-slate-800 text-white font-semibold",
    activeIconClass: "text-blue-400",
    defaultIdentifier: "UDISE: 070402001",
    sampleUser: {
      name: "Dr. Sunita Rao",
      designation: "Principal & Administrator",
      organization: "Delhi Public School, R.K. Puram",
      avatarInitials: "SR",
      email: "principal@dpsrkp.edu.in",
    },
    partnerCard: {
      type: "Assigned Reseller",
      name: "Apex ID Solutions",
      id: "ICR-RS-000001",
      status: "Active Partner",
    },
    sections: [
      {
        title: "Core Setup",
        items: [
          { label: "Overview", path: "/school", icon: "LayoutDashboard" },
          { label: "Guided Setup", path: "/school/onboarding", icon: "Sparkles" },
          { label: "School Profile", path: "/school/profile", icon: "Building2" },
          { label: "Classes & Sections", path: "/school/classes", icon: "Layers" },
          { label: "Staff & Teachers", path: "/school/staff", icon: "UserCheck" },
          { label: "Students Roster", path: "/school/students", icon: "Users" },
          { label: "Bulk CSV Import", path: "/school/import", icon: "FileSpreadsheet" },
          { label: "Form Builder", path: "/school/form-builder", icon: "Sparkles", pill: "Studio" },
        ],
      },
      {
        title: "ID Card Operations",
        items: [
          { label: "Photo QC Queue", path: "/school/photos", icon: "Camera", badge: "1 Crop" },
          { label: "Teacher Approvals", path: "/school/approvals", icon: "CheckSquare", badge: "2 Pending", badgeColor: "bg-amber-500/20 text-amber-300" },
          { label: "Data Sharing", path: "/school/sharing", icon: "Share2" },
          { label: "Templates & Proofs", path: "/school/proofs", icon: "FileCheck2", badge: "1 Proof", badgeColor: "bg-blue-500/20 text-blue-300" },
          { label: "New ID Card Order", path: "/school/orders/new", icon: "Layers" },
          { label: "Orders & Delivery", path: "/school/orders", icon: "Package" },
          { label: "Activity & Audit", path: "/school/activity", icon: "History" },
        ],
      },
    ],
  },

  teacher: {
    id: "teacher",
    name: "Teacher / Dept",
    shortName: "Teacher",
    accentColor: "#0891B2", // Cyan-600
    accentColorName: "cyan",
    topStripeClass: "bg-cyan-600",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    activeItemClass: "bg-slate-800 text-white font-semibold",
    activeIconClass: "text-cyan-400",
    defaultIdentifier: "ID: TCH-2026-44",
    sampleUser: {
      name: "Meera Krishnan",
      designation: "Class 6A Teacher",
      organization: "Delhi Public School, R.K. Puram",
      avatarInitials: "MK",
      email: "m.krishnan@dpsrkp.edu.in",
    },
    sections: [
      {
        title: "Classroom Workflow",
        items: [
          { label: "My Assigned Classes", path: "/teacher", icon: "GraduationCap" },
          { label: "Students Roster", path: "/teacher/students", icon: "Users" },
          { label: "Photo Studio", path: "/teacher/photos", icon: "Camera", pill: "Camera" },
          { label: "Bulk Photo Upload", path: "/teacher/photos/bulk", icon: "UploadCloud" },
          { label: "Bulk CSV Import", path: "/teacher/import", icon: "FileSpreadsheet" },
        ],
      },
      {
        title: "Submission & Sync",
        items: [
          { label: "Incomplete Records", path: "/teacher/incomplete", icon: "AlertCircle", badge: "3 Items", badgeColor: "bg-rose-500/20 text-rose-300" },
          { label: "Offline Drafts", path: "/teacher/drafts", icon: "WifiOff", pill: "IndexedDB" },
          { label: "Submit for Approval", path: "/teacher/submit/class-6a", icon: "Send" },
          { label: "Correction Requests", path: "/teacher/corrections", icon: "MessageSquare", badge: "1 Note", badgeColor: "bg-amber-500/20 text-amber-300" },
          { label: "Offline Sync Engine", path: "/teacher/sync", icon: "RefreshCw" },
        ],
      },
    ],
  },

  reseller: {
    id: "reseller",
    name: "Reseller Partner",
    shortName: "Reseller",
    accentColor: "#D97706", // Amber-600
    accentColorName: "amber",
    topStripeClass: "bg-amber-600",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    activeItemClass: "bg-slate-800 text-white font-semibold",
    activeIconClass: "text-amber-400",
    defaultIdentifier: "RESELLER: ICR-RS-000001",
    sampleUser: {
      name: "Rajesh Singhania",
      designation: "Authorized Reseller Director",
      organization: "Apex ID Solutions Pvt Ltd",
      avatarInitials: "RS",
      email: "rajesh@apexidsolutions.in",
    },
    partnerCard: {
      type: "Territory Assignment",
      name: "Delhi Central & South PINs",
      id: "PINs: 110001 - 110025",
      status: "Exclusive Primary",
    },
    sections: [
      {
        title: "Client Portfolio",
        items: [
          { label: "Reseller Overview", path: "/reseller", icon: "LayoutDashboard" },
          { label: "Assigned Schools", path: "/reseller/schools", icon: "Building2", badge: "8 Schools" },
          { label: "Shared Student Groups", path: "/reseller/groups", icon: "Share2" },
        ],
      },
      {
        title: "Design Studio & Batches",
        items: [
          { label: "Template Studio", path: "/reseller/templates", icon: "Palette", pill: "Editor" },
          { label: "Batch Card Generator", path: "/reseller/batches", icon: "Layers", pill: "10-Step" },
          { label: "Portfolio Showcase", path: "/reseller/portfolio", icon: "Sparkles" },
        ],
      },
      {
        title: "Production & Billing",
        items: [
          { label: "Quotes & Margins", path: "/reseller/quotes", icon: "Receipt" },
          { label: "Manufacturing Orders", path: "/reseller/orders", icon: "Package", badge: "2 Live" },
          { label: "Shipment Tracking", path: "/reseller/tracking", icon: "Truck" },
          { label: "Revenue Reports", path: "/reseller/reports", icon: "BarChart3" },
        ],
      },
    ],
  },

  plant: {
    id: "plant",
    name: "Plant Operator",
    shortName: "Plant",
    accentColor: "#16A34A", // Emerald-600
    accentColorName: "emerald",
    topStripeClass: "bg-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    activeItemClass: "bg-slate-800 text-white font-semibold",
    activeIconClass: "text-emerald-400",
    defaultIdentifier: "PLANT: NCR-NOIDA-01",
    sampleUser: {
      name: "Anil Verma",
      designation: "Chief Plant Production Lead",
      organization: "ID Cardo Manufacturing Facility 1",
      avatarInitials: "AV",
      email: "anil.production@idcardo.internal",
    },
    sections: [
      {
        title: "Print Floor Pipeline",
        items: [
          { label: "Incoming Orders", path: "/plant", icon: "Inbox", badge: "5 New", badgeColor: "bg-blue-500/20 text-blue-300" },
          { label: "Pre-press Validation", path: "/plant/prepress", icon: "CheckSquare", pill: "300 DPI" },
          { label: "Production Queue", path: "/plant/queue", icon: "PlayCircle", badge: "3 Active" },
        ],
      },
      {
        title: "Fulfillment & QC",
        items: [
          { label: "Quality Control (QC)", path: "/plant/qc", icon: "ShieldCheck" },
          { label: "Packaging Verification", path: "/plant/packing", icon: "Box" },
          { label: "Dispatch & Tracking", path: "/plant/dispatch", icon: "Truck" },
          { label: "Production History", path: "/plant/history", icon: "History" },
          { label: "Yield & Defect Reports", path: "/plant/reports", icon: "BarChart3" },
        ],
      },
    ],
  },
};
