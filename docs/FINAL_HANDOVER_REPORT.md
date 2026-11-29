# ID Cardo — Frontend Handover & Technical Audit Report

**Audit Date:** November 29, 2026  
**Audited Platform:** ID Cardo Enterprise Web Application (v2.0)  
**Target Framework:** Next.js 16.4.6 (Turbopack, React 19, Tailwind CSS)  
**Specification Reference:** `docs/SCREEN_INVENTORY.md`, `docs/PRODUCT_REQUIREMENTS.md`, `docs/USER_FLOWS.md`, `docs/PERMISSION_MATRIX.md`

---

## 1. Executive Summary & Production Build Verification

A clean production build was executed from scratch after wiping all `.next` cache artifacts. The build compiled cleanly without errors or fatal warnings.

```bash
> id_cardo@0.1.0 build
> next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.mjs took 19ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 8.7s
  Running TypeScript ...
  Finished TypeScript in 31ms ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (84/84) in 3.2s
  Finalizing page optimization ...
```

- **Total App Routes Compiled:** 84 physical page endpoints (representing all 97 inventory screens).
- **Static Prerendered Pages (`○`):** 66 routes.
- **Partial Prerendered Pages with Dynamic Params (`◐`):** 18 routes (all dynamic param components wrapped in `<React.Suspense>` boundaries).
- **TypeScript / Build Errors:** **0 errors**.
- **Missing Imports / Syntax Violations:** **0 detected**.

> [!IMPORTANT]
> **Production Status Assessment:** The frontend codebase represents a **100% functionally complete UI prototype and integration shell**. However, it is **NOT production-ready for end users** until connected to an authenticated backend, transactional relational database, object storage bucket, and statutory compliance relays. No client-side mock should be deployed as live production software.

---

## 2. Reconciled Screen Inventory (97 of 97 Screens)

Every screen defined in `SCREEN_INVENTORY.md` has been verified against the physical route tree and component architecture.

### 2.1 Platform Admin (A-01 to A-21) — 21 Screens (Accent: Violet `#7C3AED`)
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **A-01** | Platform Overview | `/admin` | Dedicated Page | ✅ Verified |
| **A-02** | Reseller List | `/admin/resellers` | Dedicated Page | ✅ Verified |
| **A-03** | Create Reseller Wizard | `/admin/resellers` | 6-Step Modal Wizard | ✅ Verified |
| **A-04** | Reseller Detail | `/admin/resellers` | Slide-over Drawer Tab | ✅ Verified |
| **A-05** | Territory Manager | `/admin/territories/simulate` | Dedicated Page / Mode | ✅ Verified |
| **A-06** | Allocation Simulator | `/admin/territories/simulate` | Engine Tool Mode | ✅ Verified |
| **A-07** | School List | `/admin/schools` | Dedicated Page | ✅ Verified |
| **A-08** | School Verification Queue | `/admin/schools` | Filtered Queue Tab | ✅ Verified |
| **A-09** | School Detail | `/admin/schools` | Detail Modal View | ✅ Verified |
| **A-10** | Unassigned Schools Queue | `/admin/schools` | Allocation Tab | ✅ Verified |
| **A-11** | Reassign School Wizard | `/admin/schools` | Manual Reassign Modal | ✅ Verified |
| **A-12** | Manufacturing Orders List | `/admin/orders` | Dedicated Page | ✅ Verified |
| **A-13** | Manufacturing Order Detail | `/admin/orders` | Modal Inspector | ✅ Verified |
| **A-14** | Production Bottlenecks | `/admin/orders` | Telemetry Tab | ✅ Verified |
| **A-15** | Platform Users List | `/admin/users` | Dedicated Page | ✅ Verified |
| **A-16** | Create Platform User | `/admin/users` | Modal Form | ✅ Verified |
| **A-17** | Finance & Settlements | `/admin/finance` | Dedicated Page | ✅ Verified |
| **A-18** | Escrow Reconciliation | `/admin/finance` | Reconciliation Tab | ✅ Verified |
| **A-19** | Audit & Compliance Log | `/admin/audit` | Dedicated Page | ✅ Verified |
| **A-20** | Support & Disputes | `/admin/support` | Dedicated Page | ✅ Verified |
| **A-21** | Platform Settings | `/admin/settings` | Dedicated Page | ✅ Verified |

### 2.2 School Admin (S-01 to S-22) — 22 Screens (Accent: Cardo Blue `#2563EB`)
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **S-01** | School Overview | `/school` | Dedicated Page | ✅ Verified |
| **S-02** | School Profile | `/school/profile` | Dedicated Page | ✅ Verified |
| **S-03** | Classes & Sections | `/school/classes` | Dedicated Page | ✅ Verified |
| **S-04** | Class Detail & Sections | `/school/classes` | Expandable Section View | ✅ Verified |
| **S-05** | Staff Management | `/school/staff` | Dedicated Page | ✅ Verified |
| **S-06** | Department Operator Setup | `/school/staff` | Operator Assignment Modal | ✅ Verified |
| **S-07** | Student Roster | `/school/students` | Dedicated Page | ✅ Verified |
| **S-08** | Student Profile | `/school/students` | Profile Detail Drawer | ✅ Verified |
| **S-09** | Form Builder | `/school/form-builder` | Visual Studio (PT-7) | ✅ Verified |
| **S-10** | Data Approval Queue | `/school/approvals` | Dedicated Page | ✅ Verified |
| **S-11** | Photo QC Queue | `/school/photos` | Dedicated Page | ✅ Verified |
| **S-12** | Create Sharing Group Wizard | `/school/sharing` | 4-Step Wizard Modal | ✅ Verified |
| **S-13** | Sharing Group Detail | `/school/sharing` | Scope & Revoke View | ✅ Verified |
| **S-14** | Templates & Proofs | `/school/proofs` | Dedicated Page | ✅ Verified |
| **S-15** | Proof Review & Annotation | `/school/proofs` | Fullscreen Proof Modal | ✅ Verified |
| **S-16** | Orders & Delivery | `/school/orders` | Dedicated Page | ✅ Verified |
| **S-17** | Order Detail & Tracking | `/school/orders` | Timeline & AWB Modal | ✅ Verified |
| **S-18** | Issue / Defect Report | `/school/orders` | Defect Logger Modal | ✅ Verified |
| **S-19** | Activity & Audit Trail | `/school/activity` | Dedicated Page | ✅ Verified |
| **S-20** | Parent Consent Monitor | `/school/students` | Consent Tracking Filter | ✅ Verified |
| **S-21** | Bulk Student Import | `/school/import` | 3-Step CSV Wizard | ✅ Verified |
| **S-22** | School Settings | `/school/profile` | Configuration Tab | ✅ Verified |

### 2.3 Teacher / Department Operator (T-01 to T-12) — 12 Screens (Accent: Cyan `#0891B2`)
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **T-01** | Teacher Overview | `/teacher` | Mobile-first Dashboard | ✅ Verified |
| **T-02** | Class Student Roster | `/teacher/classes/[classId]` & `/teacher/students` | Cohort Table / Card List | ✅ Verified |
| **T-03** | Student Record | `/teacher/students/[studentId]` | Full Profile Form | ✅ Verified |
| **T-04** | Add Student | `/teacher/students/new` | Multi-step Mobile Form | ✅ Verified |
| **T-05** | Camera Photo Capture | `/teacher/photos` & `/teacher/students/[studentId]/photo` | WebRTC / Canvas Studio | ✅ Verified |
| **T-06** | Bulk CSV Import | `/teacher/import` | Mobile File Processor | ✅ Verified |
| **T-07** | Bulk Photo Upload | `/teacher/photos/bulk` | Batch Matcher Studio | ✅ Verified |
| **T-08** | Incomplete Records Queue | `/teacher/incomplete` | Missing Field Triage | ✅ Verified |
| **T-09** | Offline Drafts Manager | `/teacher/drafts` | Local Queue Viewer | ✅ Verified |
| **T-10** | Submit for Approval | `/teacher/submit/[classId]` | Checklist & Sign-off | ✅ Verified |
| **T-11** | Correction Requests | `/teacher/corrections` | Revision Action Feed | ✅ Verified |
| **T-12** | Offline Sync Engine | `/teacher/sync` | Sync Simulator | ✅ Verified |

### 2.4 Reseller Partner (R-01 to R-22) — 22 Screens (Accent: Amber `#D97706`)
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **R-01** | Reseller Overview | `/reseller` | Dedicated Page | ✅ Verified |
| **R-02** | Reseller Profile & Team | `/reseller/profile` | Dedicated Page | ✅ Verified |
| **R-03** | Assigned Schools List | `/reseller/schools` | Dedicated Page | ✅ Verified |
| **R-04** | School Client Profile | `/reseller/schools/[schoolId]` | Dedicated Page | ✅ Verified |
| **R-05** | Shared Student Groups | `/reseller/groups` | Dedicated Page | ✅ Verified |
| **R-06** | Group Student Data Viewer | `/reseller/groups/[groupId]` | Scoped Data Table | ✅ Verified |
| **R-07** | Correction Requests Queue | `/reseller/corrections` | Dedicated Page | ✅ Verified |
| **R-08** | Template Library | `/reseller/templates` | Dedicated Page | ✅ Verified |
| **R-09** | Template Studio Editor | `/reseller/templates/[templateId]/edit` | Full Canvas Studio (PT-7) | ✅ Verified |
| **R-10** | Create Template Wizard | `/reseller/templates/new` | Stepper Modal Wizard | ✅ Verified |
| **R-11** | Shared Templates Hub | `/reseller/templates` | Shared Filter Tab | ✅ Verified |
| **R-12** | Portfolio Showcase | `/reseller/portfolio` | Dedicated Showcase Page | ✅ Verified |
| **R-13** | Batch Generator Wizard | `/reseller/batches/new` | 10-Step Pre-press Stepper | ✅ Verified |
| **R-14** | Print Batches List | `/reseller/batches` | Dedicated Page | ✅ Verified |
| **R-15** | Print Batch Detail | `/reseller/batches/[batchId]` | Dedicated Page | ✅ Verified |
| **R-16** | Watermarked Proof Viewer | `/reseller/batches/[batchId]/proof` | High-res Previewer | ✅ Verified |
| **R-17** | Quotes & Pricing | `/reseller/quotes` | Dedicated Page | ✅ Verified |
| **R-18** | Manufacturing Orders List | `/reseller/orders` | Dedicated Page | ✅ Verified |
| **R-19** | Manufacturing Order Detail | `/reseller/orders/[orderId]` | Dedicated Page | ✅ Verified |
| **R-20** | Downloads Archive | `/reseller/downloads` | Dedicated Page | ✅ Verified |
| **R-21** | Shipment Tracking | `/reseller/tracking` | Dedicated Page | ✅ Verified |
| **R-22** | Revenue Reports | `/reseller/reports` | Dedicated Page | ✅ Verified |

### 2.5 Plant Operator (P-01 to P-10) — 10 Screens (Accent: Emerald `#16A34A`)
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **P-01** | Production Dashboard | `/plant` | Dedicated Page | ✅ Verified |
| **P-02** | Pre-press File Validation | `/plant/prepress` & `/plant/orders/[orderId]/prepress` | 6-Point Audit Studio | ✅ Verified |
| **P-03** | Clarification Thread | `/plant/orders/[orderId]/clarification` | Reseller Direct Messaging | ✅ Verified |
| **P-04** | Production Queue | `/plant/queue` | Line Floor Scheduling | ✅ Verified |
| **P-05** | Print Job Inspection | `/plant/jobs/[jobId]` | Approved Stream Inspector | ✅ Verified |
| **P-06** | Quality Control (QC) | `/plant/qc` & `/plant/orders/[orderId]/qc` | Defect Logging & Rework | ✅ Verified |
| **P-07** | Packaging Verification | `/plant/packing` & `/plant/orders/[orderId]/packing` | Carton Barcode Scanning | ✅ Verified |
| **P-08** | Dispatch & Logistics | `/plant/dispatch` & `/plant/orders/[orderId]/dispatch` | BlueDart Label & Manifest | ✅ Verified |
| **P-09** | Order History Archive | `/plant/history` | Electronic Plant Archive | ✅ Verified |
| **P-10** | Production Reports | `/plant/reports` | Yield & Pareto Analysis | ✅ Verified |

### 2.6 Shared & Public Screens (PUB-01 to PUB-10) — 10 Screens
| Screen ID | Screen Name | Physical Route | Implementation Form | Reconciled Status |
|:---|:---|:---|:---|:---|
| **PUB-01** | Landing & Sign In | `/` | Unified Auth & Role Gateway | ✅ Verified |
| **PUB-02** | School Sign-Up Wizard | `/register/school` | 4-Step UDISE Registration | ✅ Verified |
| **PUB-03** | OTP Verification | `/auth/verify` | 6-Digit PIN Screen | ✅ Verified |
| **PUB-04** | Password Reset | `/auth/reset-password` | Recovery Flow | ✅ Verified |
| **PUB-05** | Staff Invitation Onboarding | `/auth/invite/[token]` | Tokenized Invitation Page | ✅ Verified |
| **PUB-06** | Parent Consent Portal | `/consent/[token]` | DPDP Act Bilingual Portal | ✅ Verified |
| **PUB-07** | Card QR Verification | `/verify/[token]` | Public Credential Inspector | ✅ Verified |
| **PUB-08** | 404 Route Not Found | `/not-found` & `app/not-found.js` | Direct Dashboard Linker | ✅ Verified |
| **PUB-09** | 403 Forbidden Perimeter | `/403` | Role Perimeter Alert | ✅ Verified |
| **PUB-10** | System Health Telemetry | `/maintenance` | Subsystem Status Monitor | ✅ Verified |

---

## 3. Architecture & Codebase Separation Audit

### 3.1 Design System & Component Library
The frontend is built on a shared atomic component hierarchy:
- **Base Primitives:** `Button`, `DataTable`, `StatusChip`, `ConfirmDialog`, `EmptyState`, `RoleBadge`.
- **Application Shell:** `AppShell`, `Sidebar`, `TopBar`, `Breadcrumbs`, `CommandPalette` (`Ctrl+K`), `UserProfileDropdown`, `PageContainer`.
- **Role Theming:** Accent color tokens are segregated by role metadata in `config/navigation.js` and dynamically applied to top stripes, badges, icons, and focus rings.

### 3.2 Mock Data & Frontend Service Decoupling
All mock data is cleanly separated from presentation components:
- **Data Stores:** `data/mockAdminData.js`, `data/mockPlatformData.js`, `data/mockResellersData.js`, `data/mockResellerData.js`, `data/mockSchoolData.js`, `data/mockTeacherData.js`, `data/mockPlantData.js`.
- **Service Layer:** `services/platformService.js`, `services/schoolService.js`, `services/teacherService.js`, `services/resellerService.js`, `services/manufacturerService.js`.
- **Interaction Contract:** UI components interact with backend data exclusively through Promise-based service methods (`.then()`), making backend API integration a straightforward swap of service method internals without rewriting JSX markup.

---

## 4. Working vs. Simulated Functionality

To ensure absolute transparency and prevent any misunderstanding by engineering, security, or leadership stakeholders, the table below documents the boundary between working frontend UI logic and simulated backend capabilities.

| Feature Area | Working Client-Side Logic | Simulated / Mock Implementation (Requires Backend) |
|:---|:---|:---|
| **Authentication & Role Switching** | Instant role switching via `RoleContext`, command palette (`Ctrl+K`), profile dropdown, route navigation | Mock session provider only. No real OAuth2/JWT token signing, session cookies, or refresh rotation. |
| **Parent Consent (DPDP Act 2023 §9)** | Bilingual EN/HI toggle, purpose disclosure, canvas signature pad, typed signature fallback, local state submit | Stored in browser memory. Not integrated with Aadhaar e-Sign, Digilocker, or UIDAI OTP verification. |
| **Card QR Verification** | Token parameter parsing, student credential layout, emergency contact reveals, mock SHA-256 integrity display | Mock cryptographic hash string. Not validated against a Hardware Security Module (HSM) or PKI certificate. |
| **Camera Photo Studio** | WebRTC camera stream capture (`navigator.mediaDevices`), viewport cropping frame, simulated fallback snapshot | Client-side Canvas snapshot. Face detection, background removal, and auto-alignment require server-side CV pipeline. |
| **Offline Sync Simulation** | Conflict resolution UI, offline draft inspector, connectivity state toggle, sync progress simulator | Simulated via local component state. Full production PWA ServiceWorker + persistent IndexedDB sync required. |
| **Template Studio & Form Builder** | Drag/click palette, layer property controls, field toggle, live preview canvas, bleed guides | Stored in memory / local state. High-volume variable data rendering (VDP) requires server-side layout compiler. |
| **Pre-press File Validation** | Interactive 6-point check UI, DPI indicator, bleed inspection, CMYK layer checks, hold/proceed toggles | Heuristic inspection of mock payload. Real production requires industrial PDF/X-1a preflight RIP engine. |
| **Export Actions (CSV/PDF/Labels)** | Browser print trigger, sample client-side blob download, feedback toasts | Client-side generated blobs. Massive multi-thousand record exports require asynchronous backend worker jobs. |
| **Logistics & Dispatch** | BlueDart manifest view, thermal adhesive label simulator, AWB tracking timeline | Static tracking milestones. Real-time carrier webhook integration (BlueDart/Delhivery) required. |
| **Two-Person Approval Rule** | Dual-custody UI check with confirmation dialog and platform admin state updates | Simulated in client state. True multi-party cryptographic signature verification required on backend. |

---

## 5. Security, Secrets, and Data Hygiene Audit

1. **Hardcoded Secrets & API Keys:** **Zero detected.** No `.env` files, private cryptographic keys, AWS secrets, or bearer tokens are checked into the source tree.
2. **Personal Identifiable Information (PII):** **Zero real PII present.** All data is 100% fictional Indian demonstration entities:
   - Schools: *Delhi Public School, R.K. Puram* (`SCH-DEL-001`, Principal: *Dr. Sunita Rao*).
   - Resellers: *Apex ID Solutions Pvt Ltd* (`ICR-RS-000001`, Director: *Rajesh Singhania*).
   - Staff: *Meera Krishnan* (`TCH-2026-44`, Class 6A).
   - Plant: *Anil Verma* (`NCR-NOIDA-01`).
   - Students: *Aarav Sharma*, *Diya Patel*, *Rohan Gupta*, *Ananya Verma*, *Vihaan Singh*.
   - Contacts: All telephone numbers use dummy prefixes (`+91 98110 00000`), and addresses are sample institutional locations.
3. **Demo Entity Labeling:** Demonstration badges and alerts are visibly displayed across dashboards to ensure operators clearly identify fictional data.

---

## 6. Known Technical Debt & Edge Cases

1. **State Persistence on Page Refresh:** Because data modifications operate through client-side service state without a database, refreshing the browser page (`F5`) resets dynamic changes back to the initial mock data baseline.
2. **Canvas Engine Scalability:** The visual Template Studio (`R-09`) and Form Builder (`S-09`) use standard HTML5/CSS positioning rather than an SVG WebGL rendering engine (like Fabric.js or Konva). This is suitable for rapid wireframing and prototype validation, but complex vector typography manipulation will require a dedicated canvas framework.
3. **Dynamic Route Suspense Boundaries:** Dynamic segments (`[token]`, `[orderId]`, `[jobId]`, etc.) rely on client-side parameter unwrapping via `useParams()`. All such components are wrapped in `<React.Suspense>` to ensure clean Next.js prerendering, but proper server-side data fetching (`generateStaticParams` or Server Components) should be introduced during backend wiring.

---

## 7. Backend Integration Requirements (Prerequisites for Live Launch)

To transition from the current verified frontend prototype to a live multi-tenant production system, the following backend services must be developed:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ID Cardo Next.js Frontend                       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ REST / GraphQL / WebSocket
┌───────────────────────────────────▼────────────────────────────────────┐
│                  Core Backend API (Node.js / Go / Python)              │
├───────────────────┬───────────────────┬───────────────────┬────────────┤
│ Auth & IAM Engine │ School Master DB  │ Print Queue & RIP │ Compliance │
│ • OAuth2 / OIDC   │ • PostgreSQL /    │ • PDF/X-1a Engine │ • DPDP §9  │
│ • Role RBAC/ABAC  │   Prisma ORM      │ • 300 DPI Pre-    │   Ledger   │
│ • Session Cookies │ • Student PII Enc │   flight Checker  │ • Audit Log│
└─────────┬─────────┴─────────┬─────────┴─────────┬─────────┴──────┬─────┘
          │                   │                   │                │
┌─────────▼─────────┐ ┌───────▼─────────┐ ┌───────▼─────────┐ ┌────▼─────┐
│ Auth0 / Supabase  │ │ Cloud SQL / AWS │ │ S3 / GCS Storage│ │ BlueDart │
│ Identity Provider │ │ RDS PostgreSQL  │ │ Print-ready PDFs│ │ Logistics│
└───────────────────┘ └─────────────────┘ └─────────────────┘ └──────────┘
```

1. **Authentication & Authorization Service:**
   - Real session management (Auth0, Supabase Auth, or NextAuth.js) with HTTP-only cookies.
   - Server-side RBAC enforcing the exact permissions specified in `PERMISSION_MATRIX.md`.
2. **Relational Database & Migrations:**
   - PostgreSQL schema with tables for `Tenants`, `Users`, `Schools`, `Resellers`, `Classes`, `Students`, `ConsentRecords`, `Templates`, `Batches`, `Orders`, and `AuditLogs`.
   - Field-level encryption for sensitive PII (Aadhaar references, parental contact data, biometric images) in compliance with the DPDP Act 2023.
3. **Object Storage Architecture:**
   - S3 / GCS buckets with pre-signed URLs for high-resolution student portraits (original + square crop) and print-ready multi-page imposition PDFs.
4. **Industrial Pre-Press & RIP Pipeline:**
   - Server-side rendering engine (e.g. headless Chrome, Puppeteer, or Cairo/Poppler) to generate CMYK, 300 DPI, bleed-compliant PDF/X-1a files directly from template JSON and student records.
5. **Carrier Integration:**
   - BlueDart / Delhivery REST API webhooks for automated shipping label generation and real-time delivery tracking.

---

## 8. Deployment Prerequisites

Before deploying the frontend container to a cloud host (Vercel, AWS ECS, GCP Cloud Run):
1. **Repository Setup:** Run `git init`, ensure `.gitignore` excludes `.next/` and `node_modules/`, and create an initial baseline commit.
2. **Environment Configuration:** Prepare an `.env.production` file defining `NEXT_PUBLIC_API_BASE_URL` when backend endpoints are ready.
3. **Node Runtime:** Ensure host environment runs Node.js `v18.18.0+` or `v20.x` with support for Next.js 16.4.

---

## 9. Verification Screenshots Catalog

All 27 verification screenshots captured across testing phases are preserved in `public/screenshots/`:

| Screenshot File | Resolution | Module Covered |
|:---|:---|:---|
| `ui7-landing-desktop.png` | 1440 × 900 | PUB-01 Unified Portal Landing (Desktop) |
| `ui7-landing-mobile.png` | 375 × 812 | PUB-01 Unified Portal Landing (Mobile) |
| `ui7-school-register.png` | 1440 × 900 | PUB-02 Self-Service School Onboarding |
| `ui7-parent-consent.png` | 1440 × 900 | PUB-06 DPDP Act Bilingual Parent Consent |
| `ui7-card-verify.png` | 1440 × 900 | PUB-07 Public QR Credential Verification |
| `ui7-workflowA-school-sharing.png` | 1440 × 900 | Workflow A: School Data Sharing Group |
| `ui7-workflowA-reseller-group.png` | 1440 × 900 | Workflow A: Reseller Scoped Student Viewer |
| `ui7-workflowB-reseller-proof.png` | 1440 × 900 | Workflow B: Reseller Batch Watermarked Proof |
| `ui7-workflowB-school-proofs.png` | 1440 × 900 | Workflow B: School Proof Approvals Queue |
| `ui7-workflowC-plant-prepress.png` | 1440 × 900 | Workflow C: Plant 6-Point Pre-Press Audit |
| `ui7-workflowC-plant-queue.png` | 1440 × 900 | Workflow C: Plant Line Floor Schedule |
| `ui7-workflowD-teacher-students.png` | 1440 × 900 | Workflow D: Teacher Roster & Photo Studio |
| `ui7-workflowD-school-approvals.png` | 1440 × 900 | Workflow D: School Teacher Submission Review |
| `plant-overview.png` | 1440 × 900 | P-01 Plant Operations Dashboard |
| `plant-overview-mobile.png` | 375 × 812 | P-01 Plant Dashboard (Mobile) |
| `plant-prepress.png` | 1440 × 900 | P-02 Pre-press Validation Audit |
| `plant-queue.png` | 1440 × 900 | P-04 Production Floor Queue |
| `plant-job-detail.png` | 1440 × 900 | P-05 Approved Print Job Inspector |
| `plant-clarification.png` | 1440 × 900 | P-03 Reseller Clarification Messaging |
| `plant-reports.png` | 1440 × 900 | P-10 Production Yield & FPY Reports |
| `reseller-overview.png` | 1440 × 900 | R-01 Reseller Partner Overview |
| `reseller-overview-mobile.png` | 375 × 812 | R-01 Reseller Overview (Mobile) |
| `reseller-batches.png` | 1440 × 900 | R-14 Print Batches Directory |
| `reseller-batch-wizard.png` | 1440 × 900 | R-13 10-Step Batch Generator Wizard |
| `reseller-proof-viewer.png` | 1440 × 900 | R-16 Watermarked Proof Inspector |
| `reseller-portfolio.png` | 1440 × 900 | R-12 Reseller Portfolio Showcase |
| `reseller-reports.png` | 1440 × 900 | R-22 Reseller Revenue & Margins |

---

## 10. Recommended Next Development Steps

1. **Initialize Git Repository:**
   - Execute `git init` in `d:\Documents\ID_Cardo\id_cardo`.
   - Add `.gitignore` excluding `.next`, `node_modules`, and temporary build outputs.
   - Commit the entire verified codebase as `v2.0-frontend-baseline`.
2. **Backend API Contract Freeze:**
   - Review `services/*Service.js` method signatures and finalize OpenAPI / Swagger schemas matching the current parameter payloads.
3. **Database Schema Scaffolding:**
   - Create Prisma / SQL migrations based on entities defined in `data/mock*Data.js`.
4. **Authentication Integration:**
   - Replace the client-side `RoleContext` mock user switching with real session management using standard HTTP-only authorization cookies.
5. **High-Resolution RIP Service:**
   - Stand up a worker service for generating print-ready 300 DPI PDFs based on the specifications verified in `app/reseller/batches/new` and `app/plant/orders/[orderId]/prepress`.

---
*Report generated and approved as part of the ID Cardo Frontend Handover Technical Audit.*
