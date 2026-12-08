/**
 * ID Cardo - Navigation Configuration for All 5 Roles
 * Kept strictly separate from UI components.
 */

export const ROLE_DEFINITIONS = {
  admin: {
    id: "admin",
    name: "Platform Admin",
    shortName: "Admin",
    brandTitle: "Console",
    accentColor: "#8A5A2B",
    defaultIdentifier: "ADM-HQ-01",
    sampleUser: {
      name: "Vikram Malhotra",
      designation: "Head of Platform Operations",
      organization: "ID Cardo Central HQ",
      avatarInitials: "VM",
      email: "v.malhotra@idcardo.internal",
    },
    sections: [
      {
        id: "workspace",
        title: "Workspace",
        icon: "LayoutGrid",
        items: [
          { label: "Overview", path: "/admin", icon: "LayoutGrid" },
          { label: "Resellers", path: "/admin/resellers", icon: "Store" },
          { label: "Schools", path: "/admin/schools", icon: "Building2" },
          { label: "Manufacturing Orders", path: "/admin/orders", icon: "Package" },
          { label: "Finance", path: "/admin/finance", icon: "Receipt" },
        ],
      },
      {
        id: "governance",
        title: "Governance",
        icon: "ShieldCheck",
        secondary: true,
        items: [
          { label: "Territory Management", path: "/admin/territories/simulate", icon: "MapPin" },
          { label: "Platform Users", path: "/admin/users", icon: "Users" },
          { label: "Support", path: "/admin/support", icon: "LifeBuoy" },
          { label: "Audit & Compliance", path: "/admin/audit", icon: "ShieldCheck" },
          { label: "Settings", path: "/admin/settings", icon: "Settings" },
        ],
      },
    ],
  },

  school: {
    id: "school",
    name: "School Admin",
    shortName: "School",
    brandTitle: "Campus",
    accentColor: "#8A5A2B",
    defaultIdentifier: "UDISE: 070402001",
    sampleUser: {
      name: "Dr. Sunita Rao",
      designation: "Principal & Administrator",
      organization: "Delhi Public School, R.K. Puram",
      avatarInitials: "SR",
      email: "principal@dpsrkp.edu.in",
    },
    partnerCard: {
      type: "Partner",
      name: "Apex ID Solutions",
      id: "ICR-RS-000001",
    },
    sections: [
      {
        id: "campus",
        title: "Campus",
        icon: "Building2",
        items: [
          { label: "Overview", path: "/school", icon: "LayoutGrid" },
          { label: "Guided Setup", path: "/school/onboarding", icon: "Compass", pinned: true },
          { label: "Staff & Teachers", path: "/school/staff", icon: "UserCheck" },
          { label: "Students", path: "/school/students", icon: "Users" },
          { label: "Approvals", path: "/school/approvals", icon: "CheckSquare" },
          { label: "Templates & Proofs", path: "/school/proofs", icon: "FileCheck2" },
          { label: "Orders", path: "/school/orders", icon: "Package" },
        ],
      },
      {
        id: "setup",
        title: "Setup & Tools",
        icon: "SlidersHorizontal",
        secondary: true,
        items: [
          { label: "School Profile", path: "/school/profile", icon: "Building2" },
          { label: "Classes & Sections", path: "/school/classes", icon: "Layers" },
          { label: "Bulk CSV Import", path: "/school/import", icon: "FileSpreadsheet" },
          { label: "Form Builder", path: "/school/form-builder", icon: "ClipboardList" },
          { label: "Photo QC Queue", path: "/school/photos", icon: "Camera" },
          { label: "Data Sharing", path: "/school/sharing", icon: "Share2" },
          { label: "New ID Card Order", path: "/school/orders/new", icon: "PlusCircle" },
          { label: "Activity Log", path: "/school/activity", icon: "History" },
        ],
      },
    ],
  },

  teacher: {
    id: "teacher",
    name: "Teacher",
    shortName: "Teacher",
    brandTitle: "Campus",
    accentColor: "#8A5A2B",
    defaultIdentifier: "TCH-2026-44",
    sampleUser: {
      name: "Meera Krishnan",
      designation: "Class 6A Teacher",
      organization: "Delhi Public School, R.K. Puram",
      avatarInitials: "MK",
      email: "m.krishnan@dpsrkp.edu.in",
    },
    sections: [
      {
        id: "classroom",
        title: "Classroom",
        icon: "GraduationCap",
        items: [
          { label: "Overview", path: "/teacher", icon: "LayoutGrid" },
          { label: "Students & Forms", path: "/teacher/students", icon: "Users" },
          { label: "Photo Studio", path: "/teacher/photos", icon: "Camera" },
          { label: "Incomplete Records", path: "/teacher/incomplete", icon: "AlertCircle" },
          { label: "Submit for Approval", path: "/teacher/submit/class-6a", icon: "Send" },
        ],
      },
      {
        id: "sync",
        title: "Tools & Sync",
        icon: "RefreshCw",
        secondary: true,
        items: [
          { label: "Bulk Photo Upload", path: "/teacher/photos/bulk", icon: "UploadCloud" },
          { label: "Bulk CSV Import", path: "/teacher/import", icon: "FileSpreadsheet" },
          { label: "Corrections", path: "/teacher/corrections", icon: "MessageSquare" },
          { label: "Offline Drafts", path: "/teacher/drafts", icon: "WifiOff" },
          { label: "Sync Queue", path: "/teacher/sync", icon: "RefreshCw" },
        ],
      },
    ],
  },

  reseller: {
    id: "reseller",
    name: "Reseller",
    shortName: "Reseller",
    brandTitle: "Partner",
    accentColor: "#B5651D",
    defaultIdentifier: "ICR-RS-000001",
    sampleUser: {
      name: "Rajesh Singhania",
      designation: "Authorized Reseller Director",
      organization: "Apex ID Solutions Pvt Ltd",
      avatarInitials: "RS",
      email: "rajesh@apexidsolutions.in",
    },
    partnerCard: {
      type: "Territory",
      name: "Delhi Central & South",
      id: "PINs 110001 - 110025",
    },
    sections: [
      {
        id: "partner",
        title: "Studio & Schools",
        icon: "Palette",
        items: [
          { label: "Overview", path: "/reseller", icon: "LayoutGrid" },
          { label: "Assigned Schools", path: "/reseller/schools", icon: "Building2" },
          { label: "Template Studio", path: "/reseller/templates", icon: "Palette" },
          { label: "Batch Generator", path: "/reseller/batches", icon: "Layers" },
          { label: "Orders", path: "/reseller/orders", icon: "Package" },
        ],
      },
      {
        id: "fulfillment",
        title: "Billing & Tracking",
        icon: "Receipt",
        secondary: true,
        items: [
          { label: "Shared Groups", path: "/reseller/groups", icon: "Share2" },
          { label: "Portfolio", path: "/reseller/portfolio", icon: "FolderOpen" },
          { label: "Quotes & Margins", path: "/reseller/quotes", icon: "Receipt" },
          { label: "Delivery Tracking", path: "/reseller/tracking", icon: "Truck" },
          { label: "Revenue Reports", path: "/reseller/reports", icon: "BarChart3" },
        ],
      },
    ],
  },

  plant: {
    id: "plant",
    name: "Plant Operator",
    shortName: "Plant",
    brandTitle: "ERP",
    accentColor: "#4E6E58",
    defaultIdentifier: "NCR-NOIDA-01",
    sampleUser: {
      name: "Anil Verma",
      designation: "Chief Plant Production Lead",
      organization: "ID Cardo Facility 1",
      avatarInitials: "AV",
      email: "anil.production@idcardo.internal",
    },
    sections: [
      {
        id: "production",
        title: "Production Floor",
        icon: "Factory",
        items: [
          { label: "Incoming Orders", path: "/plant", icon: "Inbox" },
          { label: "Pre-Press", path: "/plant/prepress", icon: "CheckSquare" },
          { label: "Print Queue", path: "/plant/queue", icon: "PlayCircle" },
          { label: "Quality Control", path: "/plant/qc", icon: "ShieldCheck" },
          { label: "Dispatch", path: "/plant/dispatch", icon: "Truck" },
        ],
      },
      {
        id: "packing",
        title: "Packing & Yield",
        icon: "BarChart3",
        secondary: true,
        items: [
          { label: "Packaging", path: "/plant/packing", icon: "Box" },
          { label: "History", path: "/plant/history", icon: "History" },
          { label: "Yield Reports", path: "/plant/reports", icon: "BarChart3" },
        ],
      },
    ],
  },
};
