# ID Cardo – Screen Inventory

> **Stack:** Next.js (App Router) · JavaScript  
> **Convention:** Route paths are proposed. Confirm with the team before locking the router structure.  
> **Legend:** ✅ Confirmed · 🔶 Proposed · ❓ Unresolved

---

## Role 1 — ID Cardo Admin (Web Dashboard) — Status: 21 of 21 Implemented ✅

| # | Screen name | Implemented Route / Pattern | Key Purpose & Modular Implementation | Status |
|---|-------------|-----------------------------|--------------------------------------|--------|
| A-01 | Platform Overview / Analytics | `/admin` | Key platform KPIs, verification queue, reseller summaries, two-person approvals | ✅ Implemented |
| A-02 | Reseller List | `/admin/resellers` | Filterable reseller directory, permanent IDs (`ICR-RS-XXXXXX`), capacity gauges | ✅ Implemented |
| A-03 | Create Reseller | `/admin/resellers` (Modal) | Multi-step registration, sequential ID generation, dual-custody pending state | ✅ Implemented |
| A-04 | Reseller Detail / Edit | `/admin/resellers` (Dossier Drawer) | Slide-over drawer: legal profile, KYC, territory list, assigned schools, orders | ✅ Implemented |
| A-05 | Reseller Territory Manager | `/admin/territories/simulate` | Exclusive postal PINs, conflict check, effective dates, district fallbacks | ✅ Implemented |
| A-06 | Allocation Simulator | `/admin/territories/simulate` | Interactive 4-level deterministic PIN lookup engine with test presets | ✅ Implemented |
| A-07 | School List | `/admin/schools` (Tab: All) | Institution directory, board affiliations, assigned resellers, student counts | ✅ Implemented |
| A-08 | School Verification Queue | `/admin/schools` (Tab: Queue) | UDISE validation, document inspection dossier, approve/reject workflow | ✅ Implemented |
| A-09 | School Detail (Admin view) | `/admin/schools` (Dossier Drawer) | Slide-over dossier: address, principal, territory allocation, recognition docs | ✅ Implemented |
| A-10 | Unassigned Schools Queue | `/admin/schools` (Tab: Unassigned) | Fallback queue for unmatched schools (§2.3); zero random assignments | ✅ Implemented |
| A-11 | Reassign School | `/admin/schools` (Reassign Modal) | Administrative reassignment modal; mandatory reason & immutable audit logging | ✅ Implemented |
| A-12 | Order Management (Admin) | `/admin/orders` | Manufacturing order pipeline; filter by prepress, production, dispatch, completed | ✅ Implemented |
| A-13 | Order Detail (Admin) | `/admin/orders` (Detail Drawer) | Prepress check, specifications, plant allocation, carrier tracking details | ✅ Implemented |
| A-14 | Finance Dashboard | `/admin/finance` | Overview: gross billing, margins settled, pending releases, reserve funds | ✅ Implemented |
| A-15 | Invoice List | `/admin/finance` (Tab: Invoices) | School billing invoices with 18% GST breakdown (D3 direct billing model) | ✅ Implemented |
| A-16 | Reseller Settlement | `/admin/finance` (Tab: Settlements) | Post-delivery margin calculations, bank payout status, proof of delivery | ✅ Implemented |
| A-17 | Refund Management | `/admin/finance` (Tab: Refunds) | Two-person approval queue for commercial refunds and plant plate deductions | ✅ Implemented |
| A-18 | User Management (Platform) | `/admin/users` | Headquarters staff directory, RBAC scoping, hardware MFA enforcement (§1.1) | ✅ Implemented |
| A-19 | Audit Log Viewer | `/admin/audit` | Cryptographically signed event stream, category filters, signed CSV export | ✅ Implemented |
| A-20 | Support & Disputes | `/admin/support` | Dispute threads, territory inquiry handling, pre-press exception resolution | ✅ Implemented |
| A-21 | Platform Settings | `/admin/settings` | ID format pattern (OD-07), allocation hierarchy, DPDP Act privacy rules | ✅ Implemented |

---

## Role 2 — School Admin (Web Dashboard) — Status: 22 of 22 Implemented ✅

| # | Screen name | Implemented Route / Pattern | Key Purpose & Modular Implementation | Status |
|---|-------------|-----------------------------|--------------------------------------|--------|
| S-01 | School Overview | `/school` | Institutional command center: master KPIs, assigned reseller partner card, class readiness grid | ✅ Implemented |
| S-02 | School Profile & Documents | `/school/profile` | Institution details, locked UDISE credentials, board affiliation, campus PIN | ✅ Implemented |
| S-03 | Academic Year Manager | `/school/profile` (Tab: Academic Cycles) | Academic year lifecycle management, active term toggle, historical batch archival | ✅ Implemented |
| S-04 | Classes & Sections | `/school/classes` | Grade level and section grid, student enrollment counts, assigned teachers, class creation | ✅ Implemented |
| S-05 | Staff Management | `/school/staff` | Faculty directory, role assignments, class scope restrictions, OTP/MFA status | ✅ Implemented |
| S-06 | Staff Detail / Permissions | `/school/staff` (Invite Modal & Role Scoping) | Granular cohort permissions, class assignment scope, staff deactivation | ✅ Implemented |
| S-07 | Student List | `/school/students` | Comprehensive roster, class filters, DPDP parent consent tags, print freeze locks | ✅ Implemented |
| S-08 | Student Detail | `/school/students` (Dossier Drawer) | Slide-over student dossier: field attributes, photo preview, DPDP consent audit trail | ✅ Implemented |
| S-09 | Form Builder | `/school/form-builder` | Dynamic student attribute schema, print flags, teacher visibility, Aadhaar prohibited banner | ✅ Implemented |
| S-10 | Data Approval Queue | `/school/approvals` | Teacher cohort review queue (e.g. Class 6A), DPDP verification check, return with notes | ✅ Implemented |
| S-11 | Data Sharing Groups | `/school/sharing` | Active time-bound data sharing grants to assigned reseller partner (Apex ID Solutions) | ✅ Implemented |
| S-12 | Create / Edit Sharing Group | `/school/sharing` (Modal: Create Grant) | Cohort selection, field-level scoping (minimized DPDP export), token validity duration | ✅ Implemented |
| S-13 | Assigned Reseller | `/school` & `/school/profile` | Dedicated partner status card, SLA monitoring, direct contact channels, reassignment link | ✅ Implemented |
| S-14 | Templates & Proofs | `/school/proofs` | Reseller template catalog (CR80 standard, vertical smart RFID) and proof review queue | ✅ Implemented |
| S-15 | Proof Detail / Approval | `/school/proofs` (Proof Approver & Modal) | 1:1 scale watermarked preview, 3mm bleed guide, Principal digital sign-off and production freeze | ✅ Implemented |
| S-16 | Orders | `/school/orders` (Tab: Orders) | ID card manufacturing pipeline, batch volume, plant dispatch status, delivery dates | ✅ Implemented |
| S-17 | Order Detail (School) | `/school/orders` (Order Cards) | Order summary, plant destination, direct billing tracking, BlueDart logistics | ✅ Implemented |
| S-18 | Invoices & Payments | `/school/orders` & `/school/orders` (Order Modal) | Direct institutional invoicing summary (₹45/card base + 18% GST D3 model) | ✅ Implemented |
| S-19 | Delivery Tracking | `/school/orders` (Logistics Strip) | Live BlueDart AWB tracking, campus delivery confirmation, gate dropoff logs | ✅ Implemented |
| S-20 | Reprint Requests | `/school/orders` (Tab: Reprints) | Lost/damaged ID replacement queue, reason tracking, ₹150 card fee authorization | ✅ Implemented |
| S-21 | Activity Log | `/school/activity` | Tamper-evident institutional audit stream, category filters, signed CSV export | ✅ Implemented |
| S-22 | Parent Consent Dashboard | `/school/students` & `/school/activity` | DPDP Act 2023 parent consent tracking (SMS digital sign, paper signed, pending) | ✅ Implemented |

---

## Role 3 — Teacher / Department Operator (Mobile-first Web) — Status: 12 of 12 Implemented ✅

| # | Screen name | Implemented Route / Pattern | Key Purpose & Modular Implementation | Status |
|---|-------------|-----------------------------|--------------------------------------|--------|
| T-01 | My Classes | `/teacher` | Mobile-first operations hub: assigned cohorts (Class 6A & 6B), completion readiness gauges, offline simulator toggle | ✅ Implemented |
| T-02 | Class Student List | `/teacher/classes/[classId]` & `/teacher/students` | Assigned cohort student list, status filters, photo status tags, DPDP parent consent indicators | ✅ Implemented |
| T-03 | Student Record (Teacher view) | `/teacher/students/[studentId]` | Teacher-visible student attributes, edit identity details, masked administrative/financial fields | ✅ Implemented |
| T-04 | Add Student | `/teacher/students/new` | Registration form into assigned cohort, roll number assignment, emergency contact capture, Aadhaar blocked | ✅ Implemented |
| T-05 | Photo Capture | `/teacher/photos` & `/teacher/students/[studentId]/photo` | 3:4 passport aspect ratio camera studio, simulated face guide, shutter trigger, file fallback, AI background neutralizer | ✅ Implemented |
| T-06 | Bulk CSV Import | `/teacher/import` | 4-step cohort onboarding: CSV upload, column mapping to schema, dry-run validation preview, commit to class | ✅ Implemented |
| T-07 | Bulk Photo Upload | `/teacher/photos/bulk` | Upload ZIP or multiple photos; automatic file matching by admission number (`ICR-2026-XXXX`) or roll number | ✅ Implemented |
| T-08 | Incomplete Records | `/teacher/incomplete` | Action queue for records missing 300 DPI photos or blood group certifications with direct quick-action links | ✅ Implemented |
| T-09 | Drafts | `/teacher/drafts` | Offline local draft records stored in client IndexedDB cache; batch sync to central cloud | ✅ Implemented |
| T-10 | Submit for Approval | `/teacher/submit/[classId]` | Cohort completion audit, mandatory teacher attestation checklist, optional admin notes, dispatch to School Admin queue | ✅ Implemented |
| T-11 | Correction Requests | `/teacher/corrections` | School Admin return notes queue (e.g. Dr. Sunita Rao feedback), inline field correction, resubmission | ✅ Implemented |
| T-12 | Offline Sync Status | `/teacher/sync` | IndexedDB client cache monitor, online/offline network mode toggle, deterministic conflict resolution telemetry | ✅ Implemented |

---

## Role 4 — Reseller (Web Dashboard) — Status: 22 of 22 Implemented ✅

| # | Screen name | Implemented Route / Pattern | Key Purpose & Modular Implementation | Status |
|---|-------------|-----------------------------|--------------------------------------|--------|
| R-01 | Reseller Overview | `/reseller` | Reseller Command Center: territory quota banner, key metrics, active assigned schools list, active batches, quick shortcuts | ✅ Implemented |
| R-02 | Reseller Profile & Unique ID | `/reseller/profile` | Locked permanent ID (`ICR-RS-000001`), locked GSTIN/PAN/CIN, territory credentials, settlement bank details, editable operational contact form | ✅ Implemented |
| R-03 | Assigned Schools | `/reseller/schools` | Assigned schools directory with UDISE, principal contact, student count, active sharing grant badges, batch creation triggers | ✅ Implemented |
| R-04 | School Detail (Reseller view) | `/reseller/schools/[schoolId]` | School detail with tabs for Shared Data Groups, Card Batches, and Quotations; wrapped in Suspense | ✅ Implemented |
| R-05 | Shared Groups (Data) | `/reseller/groups` | Shared student data groups list with cohort breakdown, permitted print fields, statutorily excluded sensitive fields (DPDP minimization), token expiration timers | ✅ Implemented |
| R-06 | Group Detail / Student Data | `/reseller/groups/[groupId]` | Scoped student data viewer with search, photo preview, pre-flight check tags, inline "Propose Correction" modal; wrapped in Suspense | ✅ Implemented |
| R-07 | Correction Requests | `/reseller/corrections` | Proposed student data corrections queue tracking proposals sent to School Admin, original vs proposed values, verification reasons, approval status | ✅ Implemented |
| R-08 | Template Library | `/reseller/templates` (Tab: My Templates) | Browse and manage own card templates, CR80 card visual previews, usage counts, studio links | ✅ Implemented |
| R-09 | Template Editor (Studio) | `/reseller/templates/[templateId]/edit` | Full Canva-like card Studio Editor with front/back toggle, 3mm bleed guide overlay, dynamic layer toggles, color theme customizers, pre-flight validation check; wrapped in Suspense | ✅ Implemented |
| R-10 | Create Template | `/reseller/templates/new` | Create template picker with presets (Horizontal CR80, Vertical RFID Smart, Blank Canvas) leading directly to Studio Editor | ✅ Implemented |
| R-11 | Shared Templates | `/reseller/templates` (Tab: Shared Templates) | Network-shared approved card templates with clone and adapt capabilities | ✅ Implemented |
| R-12 | Portfolio Showcase | `/reseller/portfolio` | Public-facing portfolio showcase showing synthetic demo cards only (DPDP safe), filter by category, "Preview as Client" mode, inspection modal | ✅ Implemented |
| R-13 | Batch Generator (Wizard) | `/reseller/batches/new` | 10-Step wizard: School & group -> Token check -> Cohort filter -> Student selection -> Template -> Field mapping -> Pre-press preflight -> Sample preview -> Proof compilation -> Cryptographic confirmation | ✅ Implemented |
| R-14 | Batch List | `/reseller/batches` | Card batch directory with status filters, student count, SHA-256 cryptographic hashes, proof inspection links, submission triggers | ✅ Implemented |
| R-15 | Batch Detail | `/reseller/batches/[batchId]` | Detailed batch summary, pre-press specifications, audit hash, lifecycle timeline, quick links to proof viewer and plant orders; wrapped in Suspense | ✅ Implemented |
| R-16 | Proof Viewer | `/reseller/batches/[batchId]/proof` | High-fidelity watermarked digital proof viewer ("DIGITAL PROOF - NOT FOR ISSUE"), 1:1 scale preview of CR80 card front/back, zoom/pan controls, submission to School Admin for sign-off; wrapped in Suspense | ✅ Implemented |
| R-17 | Quotes & Pricing | `/reseller/quotes` | Quotation list for client schools (lanyards, RFID encoding, holomarks), "Create New Quotation" modal with auto-calculation, clear D3 direct billing policy notice | ✅ Implemented |
| R-18 | Manufacturing Orders | `/reseller/orders` | Manufacturing orders submitted to ID Cardo for plant printing, status tracking (`queued`, `under_print`, `dispatched`, `delivered`), pre-press status, BlueDart AWB links | ✅ Implemented |
| R-19 | Order Detail (Reseller) | `/reseller/orders/[orderId]` | Order detail view: file integrity hash, quantity breakdown, carrier details (BlueDart), industrial print pipeline timeline; wrapped in Suspense | ✅ Implemented |
| R-20 | Downloads | `/reseller/downloads` | Download center for watermarked proof PDFs with prominent notice regarding Decision D2 (production PDFs routed directly to manufacturing plant) | ✅ Implemented |
| R-21 | Tracking | `/reseller/tracking` | Live logistics tracking interface showing active consignments with BlueDart AWB numbers, dispatch dates, delivery checkpoints, signed POD; wrapped in Suspense | ✅ Implemented |
| R-22 | Reports | `/reseller/reports` | Comprehensive business analytics: cards printed YTD, settled margins, pending settlements, monthly production volume chart, school-wise breakdown, payout bank details | ✅ Implemented |

---

## Role 5 — Plant Operator / ID Cardo Manufacturer (Web Dashboard) — Status: 10 of 10 Implemented ✅

| # | Screen name | Implemented Route / Pattern | Key Purpose & Modular Implementation | Status |
|---|-------------|-----------------------------|--------------------------------------|--------|
| P-01 | Incoming Orders | `/plant` | Plant Operations Dashboard: press floor KPIs, machine utilization, incoming Principal-approved orders table with stage & priority filters | ✅ Implemented |
| P-02 | Pre-press Validation | `/plant/prepress` & `/plant/orders/[orderId]/prepress` | 6-point industrial checklist (dimensions, 3mm bleed, 300 DPI, font embedding, CMYK gamut, SHA-256 hash), visual bleed margin overlay, press line scheduler | ✅ Implemented |
| P-03 | Clarification Thread | `/plant/orders/[orderId]/clarification` | Interactive communication thread with reseller for artwork/spec queries, file revisions, pre-press hold status | ✅ Implemented |
| P-04 | Production Queue | `/plant/queue` | Floor scheduling board: press line assignment (Lines #1–#4), queue sequence, live printing progress bars, machine status monitors | ✅ Implemented |
| P-05 | Print Job Detail | `/plant/jobs/[jobId]` | Approved production stream viewer: unwatermarked 300 DPI card preview, class breakdown, strictly permitted student print attributes (DPDP safe) | ✅ Implemented |
| P-06 | Quality Control | `/plant/qc` & `/plant/orders/[orderId]/qc` | Good vs rejected card count logger, defect root-cause classification, 7-day free reprint compliance, QA inspector sign-off | ✅ Implemented |
| P-07 | Packing | `/plant/packing` & `/plant/orders/[orderId]/packing` | Class and cohort sorting verification, master carton box creation, barcode scan simulator, tamper-evident security tape seal logging | ✅ Implemented |
| P-08 | Dispatch | `/plant/dispatch` & `/plant/orders/[orderId]/dispatch` | Logistics carrier handoff (BlueDart Air Priority), AWB tracking entry, thermal adhesive shipping label generator, express manifest dispatches | ✅ Implemented |
| P-09 | Order History | `/plant/history` | Searchable electronic production archive: filter by Order ID, School, AWB, signed delivery receipt (POD) verification, CSV export | ✅ Implemented |
| P-10 | Production Reports | `/plant/reports` | First-pass yield (FPY: 99.4%), press line speed and utilization telemetry, defect Pareto root cause analysis, quality audit export | ✅ Implemented |

---

## Shared / Public Screens

| # | Screen name | Proposed route | Audience | UI states | Status |
|---|-------------|----------------|----------|-----------|--------|
| PUB-01 | Landing / Sign In | `/` | All unauthenticated users | loading, role quick switch | ✅ Implemented |
| PUB-02 | School Sign-Up | `/register/school` | New schools | submitting, validation-error, success | ✅ Implemented |
| PUB-03 | Email / OTP Verification | `/auth/verify` | Teachers, parents | submitting, error, resend | ✅ Implemented |
| PUB-04 | Forgot Password / Reset | `/auth/reset-password` | All users | submitting, success | ✅ Implemented |
| PUB-05 | Invitation Accept | `/auth/invite/[token]` | Teachers, operators (invited by school) | loading, error, success | ✅ Implemented |
| PUB-06 | Parent Consent Page | `/consent/[token]` | Parents/guardians | loading, submitting, success, error, dual-language | ✅ Implemented |
| PUB-07 | Card QR Scan Result | `/verify/[token]` | Anyone who scans a card QR | loading, error, cryptographic hash | ✅ Implemented |
| PUB-08 | 404 Not Found | `/not-found` | All | direct role dashboard links | ✅ Implemented |
| PUB-09 | 403 Forbidden | `/403` | All | security alert, role isolation perimeter | ✅ Implemented |
| PUB-10 | Maintenance Page | `/maintenance` | All | subsystem telemetry, health monitor | ✅ Implemented |

---

## Screen Count Summary

| Dashboard | Screen count | Implementation Status |
|-----------|-------------|-----------------------|
| ID Cardo Admin | 21 | 21 of 21 Implemented (100%) ✅ |
| School Admin | 22 | 22 of 22 Implemented (100%) ✅ |
| Teacher / Dept. Operator | 12 | 12 of 12 Implemented (100%) ✅ |
| Reseller | 22 | 22 of 22 Implemented (100%) ✅ |
| Plant Operator | 10 | 10 of 10 Implemented (100%) ✅ |
| Public / Shared | 10 | 10 of 10 Implemented (100%) ✅ |
| **Total** | **97** | **97 of 97 Implemented (100% Complete) ✅** |
