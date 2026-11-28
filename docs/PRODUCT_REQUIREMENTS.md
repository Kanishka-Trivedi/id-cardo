# ID Cardo – Product Requirements Document (PRD)

> **Stack:** Next.js · JavaScript (not TypeScript)  
> **Source documents:** `ID_Cardo_Final_Updated_Platform_Workflow.pdf` (v1 Workflow) and `ICARDO_Enterprise_Product_and_Architecture_Specification.pdf` (v2 Spec)  
> **Legend:** ✅ Confirmed in both docs · 📋 Confirmed in one doc · 🔶 Proposed default (pending stakeholder sign-off) · ❓ Unresolved — see OPEN_DECISIONS.md

---

## 1. Product Overview

ID Cardo is a **nationwide, centralized web + mobile platform** that manages the complete school ID card lifecycle: school registration → student data collection → reseller-controlled design → bulk card generation → manufacturing → dispatch.

### 1.1 Core Business Rules (Confirmed ✅)

| Rule | Detail |
|------|--------|
| ID Cardo owns the reseller network | Reseller accounts, unique IDs, and territories are created and managed by ID Cardo only |
| Unique, permanent Reseller IDs | Format example: `ICR-RS-000001`. Never reused even after deactivation |
| Automatic nationwide school allocation | On signup, school's PIN/district/state/national is matched to an active reseller deterministically |
| Fallback to manual queue | Unmatched schools enter ID Cardo's unassigned queue; they are never left without ownership |
| Assignment stability | Territory changes do NOT silently move existing school assignments |
| School controls its data | School admins set field visibility, teacher scope, reseller permissions, print permissions |
| Teacher scope is limited | Each teacher sees only their assigned classes/sections |
| Reseller scope is limited | Only schools assigned to the reseller AND groups explicitly shared are accessible |
| Batch isolation | Each batch is tied to one school, one approved dataset version, one template version |
| Proof approval is mandatory | School approval of proof is always required before production — not optional |
| Centralized manufacturing | All manufacturing orders route to the single ID Cardo manufacturer (plant) |
| Photo metadata accuracy | Capture time ≠ upload time; unavailable GPS is shown as "unavailable" — never fabricated |
| No Aadhaar collection | Form builder must not offer or accept Aadhaar number fields |
| Parent consent required | Under-18 student data requires verifiable parent/guardian consent before entering a dataset |
| No silent overwrites | Reseller correction requests require school approval before any source data changes |
| Frozen production snapshots | Editing data after proof approval does not alter frozen print files |
| QR codes hold no personal data | QR = random signed token only; scanning shows only minimal authorized info |

---

## 2. Five Roles

| # | Role | Created by | Auth method | Primary surface |
|---|------|------------|-------------|-----------------|
| 1 | **ID Cardo Platform Admin** (Super Admin / Operations / Finance sub-roles) | ID Cardo internally | MFA mandatory | Web dashboard |
| 2 | **School Admin** | Activated after school verification by ID Cardo | MFA mandatory | Web dashboard |
| 3 | **Teacher / Department Operator** | Invited by School Admin | OTP + device/session limits | Mobile-first web app |
| 4 | **Reseller** (Owner + Designer + Staff sub-roles) | Created and approved by ID Cardo | MFA mandatory | Web dashboard |
| 5 | **Plant Operator** (ID Cardo Manufacturer) | Created by ID Cardo | MFA mandatory | Web dashboard |

> **Additional actors** (not primary dashboard users):  
> - **Parent / Guardian** — light mobile-web page for consent, data check, correction request  
> - **Platform Super Admin** — break-glass access only, time-boxed and logged

### 2.1 Sub-roles within ID Cardo Admin

| Sub-role | Key capability |
|----------|---------------|
| Super Admin | Break-glass access; time-boxed, fully logged; cannot do routine work |
| Operations | Verify schools, manage resellers/territories, manual allocation, exceptions |
| Finance | Invoices, refunds, reseller settlements; no routine student data access |

### 2.2 Sub-roles within Reseller

| Sub-role | Key capability |
|----------|---------------|
| Reseller Owner | Quote, submit, track orders; full template studio access |
| Reseller Designer | Design and generate only; no order financials |
| Reseller Staff | View shared groups only (configurable) |

### 2.3 Separation of Duties (Confirmed ✅)

- The person who creates a reseller cannot alone approve it.
- Refunds and bulk reassignments require two people.

---

## 3. Platform Surfaces

| Surface | Primary role(s) | Key distinction |
|---------|-----------------|-----------------|
| **Web dashboard** (Next.js) | Admin, School Admin, Reseller, Plant Operator | Full-featured; MFA-protected |
| **Mobile-friendly web** (Next.js responsive) | Teacher, Department Operator | Offline-capable; camera access; OTP auth |
| **Parent light page** | Parent/Guardian | Consent, data check, correction request; no login account per se |

---

## 4. Functional Requirements by Domain

### 4.1 Reseller Network Management (ID Cardo Admin)

**Confirmed ✅**
- Create reseller account with: business name, owner/contact, address, KYC, GSTIN (where applicable), bank details, signed agreement, data processing terms.
- System generates a permanent unique Reseller ID on creation.
- Reseller lifecycle states: `Draft → Under Review → Approved → Active → Suspended → Deactivated`
- Assign service territories at PIN / district-city / state / national levels with effective dates.
- One reseller marked primary per area+date range; database rejects two primaries for same area.
- Territory uses a maintained PIN master list.
- Admin can simulate a territory change before publishing.
- Territory changes do not move existing school assignments.
- Reseller suspension: immediately blocks new assignments and revokes all data grants.
- Operations must reassign schools and decide each open order (continue / transfer / cancel) after suspension.
- Full assignment history stored: old reseller, new reseller, reason, actor, timestamp.
- Resellers can request territory changes; schools can request reassignment; ID Cardo must approve both.

### 4.2 School Onboarding & Verification

**Confirmed ✅**
- School self-registers with: name, UDISE+ code (where available), full address + PIN, official contacts, principal details, proof of institution, logo, student count, classes, branding requirements, signed data terms.
- Duplicate detection: match UDISE+ code + phone + email + address to prevent double registration.
- School lifecycle states: `Registered → Under Verification → Active → Suspended → Closed` (with `Rejected` and `More Information Needed`)
- After verification: system runs automatic allocation (PIN → district → state → national → unassigned queue).
- Allocation is deterministic; inputs, rule version, candidates and outcome stored per run.
- School sees only: assigned reseller's business name, unique Reseller ID, approved contact details.
- School cannot change reseller directly; must submit reassignment request to ID Cardo.

### 4.3 School Internal Setup

**Confirmed ✅**
- School Admin creates: academic years, classes, sections.
- School Admin invites teachers and department operators, assigns only their needed classes/tasks.
- School Admin can edit assignments, pause or deactivate a user at any time.
- Annual access review: school admins review all staff access each academic year.
- Invitations expire; deactivation ends sessions immediately.

### 4.4 Dynamic Student Form Builder

**Confirmed ✅**
- Google Forms-like drag-and-drop field builder.
- Supported field types: short text, long text, date, number, dropdown/choice, checkbox/multiple choice, yes/no, photo.
- Per field configuration: label, required/optional, validation, purpose, teacher visibility, reseller visibility (hidden / view / view+edit), print permission (allowed / not allowed).
- Forms are versioned; published versions are immutable.
- Aadhaar number fields must be blocked.

### 4.5 Student Data Entry

**Confirmed ✅**
- Manual entry by teacher/operator.
- Mobile camera capture (with permission request; consent flow).
- Gallery/computer upload.
- Excel/CSV import with column mapping; dry run showing row-level errors before commit.
- Bulk photo upload matched by admission number or other unique key.
- Pre-submit validation: missing values, duplicates, invalid formats.
- Student record states: `Draft → Submitted → Consent Pending → Approved → Locked in Dataset` (with `Returned for Correction`)
- A change after approval creates a new version, not an overwrite.

**Offline capability (Confirmed ✅ — v2 Spec)**
- Teachers can capture data without network.
- Drafts encrypted on device, synced with conflict warnings, then deleted locally.

### 4.6 Photo Management

**Confirmed ✅**
- Capture time and upload time stored separately with uploader identity.
- Original EXIF data labeled as such.
- GPS: 🔶 proposed OFF by default; location stripped from images at upload.
- If GPS is kept (pending D6 decision): capture location ≠ upload location, labeled separately; "Location unavailable" shown when missing; never shown to resellers or plant.
- 🔶 Proposed photo standard: ≥ 413 × 531 px, one face, plain background; blur/brightness checks; teacher can override with reason.
- Keep original and print-crop as separate versions in private storage.
- Short-lived signed links for photo access; role-restricted.
- School admins can replace, remove photos and set retention rules.

### 4.7 Parent Consent

**Confirmed ✅ (v2 Spec)**
- Required for under-18 students before record enters a dataset.
- Itemized consent notice in English or parent's language.
- Parent identity must be verifiable adult.
- Record: purpose, notice version, method, timestamp.
- Support paper form path, withdrawal, and no-consent path.
- No student record reaches a reseller without valid legal basis + school approval + explicit sharing grant.

### 4.8 Data Sharing & Secure Groups

**Confirmed ✅**
- School Admin creates sharing groups (e.g. "Class 6A – ID Card Batch 2026").
- Group composition: select classes, sections, or individual students.
- Assign group to the school's reseller; define per-field access and expiry.
- 🔶 Access protection: named expiring access grants with MFA (replaces v1's shared group password).
- Revocation takes effect immediately for all new access including new download links.
- All group views, downloads, edits, exports and permission changes are logged.

**Reseller access modes (Confirmed ✅)**

| Mode | Reseller can | Source data |
|------|-------------|-------------|
| Preview | View records and samples | No change |
| Design | Use permitted fields in templates | No change |
| Correction | Propose changes for school approval | Only after approval |
| Production | Generate from locked dataset, submit orders | No change |

**Field visibility rules (Confirmed ✅)**
- `Hidden`: field never appears in screens, APIs, exports, logs sent to resellers.
- `View only`: reseller can read but not change.
- `View + edit`: reseller can propose a change — goes to school approval, never overwrites.
- `Print allowed` / `Do not print`: whether field may appear on the physical ID card.

### 4.9 Template Studio (Reseller)

**Confirmed ✅**
- Three template sources: built-in library, file upload (formats TBD — see OPEN_DECISIONS), custom editor.
- Design both front and back sides; configure card dimensions, bleed, safe areas.
- Editor features: drag-and-drop, layers, alignment guides, snapping, zoom, undo/redo.
- Text controls: font, size, weight, alignment, color, line spacing.
- Image controls: crop, fit, position, frame, replace.
- Elements: text, shapes, school logo, backgrounds, photo frames, QR codes/barcodes.
- Dynamic placeholders: `{{student_name}}`, `{{class}}`, `{{admission_no}}`, plus school custom fields.
- Print validation: overflow, minimum 300 dpi, embedded licensed fonts, CMYK output.
- Hindi and other Indian scripts must render correctly.
- Preview with sample students (synthetic data only in portfolios — no real student data).
- Published template versions are immutable; drafts are private.
- School-specific templates stay with that school and its authorized reseller only.
- Generic templates only can be shared between resellers.
- Portfolios use synthetic students; school templates are never shareable.

**Template visibility (Confirmed ✅)**

| Visibility | Who can access |
|------------|---------------|
| Private draft | Owning reseller and authorized collaborators only |
| Published (portfolio) | Schools can view samples; editing access is not automatic |
| Shared reseller template | Other approved resellers per sharing settings |
| School-specific template | School + authorized reseller for that school/order |

### 4.10 Bulk ID Card Generation

**Confirmed ✅**
- Steps: Select school/group → Pin approved dataset version → Select classes/students → Choose one template version → Map fields → Validate → Generate sample → Full proof → Reseller check → School approval → Freeze manifest + file checksums → Export/order.
- Batch isolation rules:
  - Every batch has a unique batch ID, school ID, approved dataset version, student selection, template version, renderer version.
  - Changing a template creates a new batch/revision; it never silently changes an approved batch.
  - Duplicate students prevented unless reprint is explicitly requested with a reason.
  - Production snapshot frozen after approval; later edits cannot alter frozen print files.
  - Card count must equal the eligible student selection — auditable.
- Validation shows: selected class names, student count, template name, missing data warnings, overflow alerts.

### 4.11 Manufacturing & Order Workflow

**Confirmed ✅**
- An order enters production only with: frozen batch + school proof approval + cleared payment or approved credit.
- Order contents: order ID, batch ID, school details, reseller ID, class-wise quantity, locked dataset + print files, card dimensions, material, thickness, finish, sides, accessories, packing, delivery address+contact, required date, approval evidence, quote, charges, GST, shipping, payment status.

**Order states (11 total — Confirmed ✅)**:  
`Quote → Accepted → Proforma → Advance/Credit Cleared → Tax Invoice Issued → Balance Due → Manufacture Queued → Printing → QC → Packing → Dispatched → Completed`  
Every state transition records actor, time, reason. A visible change after approval sends the order back to proof.

**Manufacturer stages (Confirmed ✅)**:  
`Order Received → Pre-press Validation → Clarification (if needed) → Accepted/Queued → Printing → Quality Check → Packaging → Dispatch → Completed`

**Exception rules (🔶 Proposed defaults)**:

| Event | Rule |
|-------|------|
| Cancel before acceptance | Full refund |
| Cancel after acceptance, before printing | Refund less documented setup cost |
| Cancel after printing starts | No refund for produced cards |
| Manufacturing defect | Free reprint if reported within 7 days of delivery |
| School data error after approval | Chargeable reprint |
| Missing/damaged shipment | Claim with proof; ID Cardo reships |
| File problem in pre-press | Hold; reseller revises; school reapproves any visible change |

### 4.12 Card Verification

**Confirmed ✅ (v2 Spec)**
- QR code holds only a random signed token — no personal data.
- Scanning by authorized school staff: shows minimal details.
- Scanning by others: shows only "valid" or "revoked" status.
- Lost or replaced cards are revoked.

### 4.13 Payment & Commercials

**Confirmed ✅ — structure; 🔶 Proposed — specific figures**
- Money lifecycle: `Quote → Accepted → Proforma → Advance or Credit → Tax Invoice → Balance → Reseller Settlement`
- Price lists versioned by product and quantity.
- Payment gateway integration (card data never reaches ID Cardo directly).
- Payment callbacks are idempotent and reconciled daily.
- GST invoicing required (Finance to confirm treatment).
- Reseller earns a margin; ID Cardo invoices the school; settled after delivery.

### 4.14 Notifications

**Confirmed ✅ (channel list from v2 Spec)**
- Channels: SMS, WhatsApp, email (all three supported).
- Key triggers: school verification complete, reseller assigned, teacher invitation, student record returned, proof ready for approval, payment due, order dispatched, delivery confirmed.
- Webhooks: signed, carry no student data, transactional outbox pattern.

---

## 5. Non-Functional Requirements

### 5.1 Security & Privacy

**Confirmed ✅**
- Server-side role, object, and field checks on every request, export, and download (frontend checks are UI convenience only — they do NOT replace server-side enforcement).
- TLS in transit; encryption at rest; managed keys and secrets; strong password hashing.
- MFA mandatory for ID Cardo staff, school admins, reseller users.
- OTP + device/session limits for teachers and parents.
- Private object storage for photos and print files; short-lived signed links.
- Malware scanning and type checks on all uploads; safe handling of spreadsheet formulas.
- Watermarks on proofs; alerts on bulk export.
- Tamper-evident audit log: sign-ins, edits, photo access, exports, grants, assignments, orders.
- Time-boxed support (break-glass) access with reason logged.
- Dependency and code scanning; penetration test before launch and yearly.
- Tenant isolation: every record carries its tenant ID, enforced at application and database layer.

### 5.2 Compliance (Indian DPDP, CERT-In)

**Confirmed ✅ (v2 Spec §11)**
- Under-18 data requires verifiable parent consent (DPDP Act; children's data duties effective mid-May 2027 — build for them at launch).
- No tracking, behavioural monitoring, or targeted advertising of students.
- DPDP breach notice: tell the board and affected people without delay; detailed board report within 72 hours.
- Audit logs kept at minimum 1 year; 180 days of logs kept in India (CERT-In).
- CERT-In: report incidents within 6 hours; 24×7 on-call; incident runbook; named point of contact.
- Rights and grievances: access, correction, erasure, nomination; resolve within 90 days.
- Likely DPDP model: School = data fiduciary; ID Cardo = processor; resellers/couriers/cloud = sub-processors. ❓ Confirm with legal counsel.

### 5.3 Performance Targets (🔶 Proposed — verify against sales forecast)

| Area | Target |
|------|--------|
| Availability | 99.9% monthly (web + API) |
| API reads | 95th percentile < 500 ms |
| API writes | < 1 s |
| Bulk card rendering | 1,000 two-sided cards within 10 minutes |
| CSV/Excel import | 5,000 rows validated within 3 minutes |
| Peak load headroom | 5× average at academic-year start |
| RPO (data loss) | ≤ 15 minutes |
| RTO (service restore) | ≤ 4 hours |
| Backup restore test | Quarterly |

### 5.4 Accessibility & Internationalisation

**Confirmed ✅ (v2 Spec §12)**
- WCAG 2.2 AA for all web surfaces.
- English and Hindi at launch; additional regional languages by region.
- Low-end Android and slow networks (2G/3G) must be tested.
- Correct shaping of Hindi and other Indian scripts in template output.

### 5.5 Retention (🔶 Proposed)

- Print files deleted 90 days after order closure.
- Student data erased on school instruction, subject to legal minimum retention.
- Logs kept ≥ 1 year (reconcile with erasure rights).

---

## 6. Data Entities (Summary)

| Domain | Core entities |
|--------|--------------|
| Identity | Organization, User, Membership, Role, Session |
| Network | Reseller, ResellerTerritory, PINMaster, School, AllocationRun, AssignmentHistory |
| Academic | AcademicYear, Class, Section, Student, Enrollment, TeacherAssignment |
| Data | FormVersion, FieldDefinition, FieldValue, PhotoAsset, RecordVersion |
| Privacy | NoticeVersion, ConsentRecord, AccessGrant, RightsRequest, RetentionRule |
| Design | Template, TemplateVersion, PortfolioItem |
| Production | DatasetVersion, Batch, BatchStudent, Proof, Approval, Card, PrintFile |
| Commerce | PriceList, Quote, Order, OrderEvent, Payment, Invoice, Settlement, Refund |
| Fulfilment | ProductionJob, QCResult, Package, Shipment, Reprint, Dispute |
| Platform | AuditEvent, Notification, OutboxEvent, IdempotencyKey |

**Key constraints (Confirmed ✅)**
- One active reseller assignment per school at a time.
- Admission number unique within a school.
- One enrollment per student per academic year.
- A batch references exactly one school + one dataset version + one template version.
- An order references one approved, frozen batch.
- Database rejects two primary resellers for the same area + date range.

---

## 7. Reusable UI Components (Frontend)

> These are frontend components needed across multiple dashboards. They do not encode access control — all permission checks happen on the server.

| Component | Used in |
|-----------|---------|
| `RoleBadge` | All dashboards |
| `StatusChip` (order, school, reseller states) | Admin, School, Reseller, Plant |
| `DataTable` (sortable, filterable, paginated) | All dashboards |
| `SearchBar` with filters | All dashboards |
| `ConfirmDialog` (destructive actions) | All dashboards |
| `FileUploadZone` (drag-drop + malware-safe) | School, Reseller, Teacher |
| `PhotoCapture` (camera + gallery) | Teacher mobile |
| `CSVImporter` (column mapping + dry-run preview) | School, Teacher |
| `FormFieldBuilder` (drag-drop field editor) | School admin |
| `TemplateEditor` (canvas, layers, placeholders) | Reseller |
| `BatchWizard` (multi-step) | Reseller |
| `ProofViewer` (PDF, watermarked) | School, Reseller |
| `OrderTimeline` (state machine display) | School, Reseller, Admin, Plant |
| `ConsentForm` (parent flow) | Parent light page |
| `AuditLogViewer` | Admin |
| `TerritoryMap` / `TerritoryTable` | Admin |
| `AllocationSimulator` | Admin |
| `NotificationBell` + `NotificationList` | All dashboards |
| `EmptyState` | All dashboards |
| `ErrorBoundary` | All dashboards |
| `OfflineBanner` | Teacher mobile |
| `WatermarkedImage` | Proof viewer |

---

## 8. UI States Required

For every data-driven screen, handle:

| State | Description |
|-------|-------------|
| `loading` | Skeleton / spinner while fetching |
| `empty` | No data exists yet — with actionable CTA |
| `error` | API failure — show message + retry |
| `no-permission` | User role lacks access — show explanation, not blank |
| `offline` | Network unavailable (teacher mobile) — show cached state + banner |
| `stale` | Cached data may be outdated — warn user |
| `submitting` | Form in-flight — disable submit, show progress |
| `success` | Action completed — confirmation feedback |
| `validation-error` | Inline field errors + summary |

---

## 9. API Requirements

| Standard | Requirement |
|----------|-------------|
| Protocol | Versioned REST (e.g. `/api/v1/...`) with OpenAPI contract |
| Pagination | Cursor or offset pagination on all list endpoints |
| Error codes | Consistent error envelope: `{ code, message, field? }` |
| Idempotency | `Idempotency-Key` header on orders and payment mutations |
| Concurrency | Optimistic concurrency on critical records (ETag / version field) |
| Rate limits | Per-tenant, enforced server-side |
| Webhooks | Signed payloads; no student data in payload body |
| Auth | Session token + MFA result; short-lived; refresh pattern |
| File upload | Multipart to signed private storage; server validates type + scans |

---

## 10. Development Phases (from v2 Spec)

| Phase | Scope | Exit gate |
|-------|-------|-----------|
| **0. Decide & Design** | Sign off D1–D8, legal review, wireframes, permission matrix, API contracts, threat model | Signed decisions |
| **1. Foundation** | Identity, tenancy, audit logs, resellers, territories, school verification, allocation | Isolation + allocation tests pass |
| **2. School Data** | Classes, forms, import, photos, offline capture, consent, approvals | Pilot school completes a dataset |
| **3. Controlled Production** | Sharing grants, fixed templates, batches, proofs, server-side rendering | Printed samples match proofs |
| **4. Fulfilment & Money** | Orders, payments, invoices, plant dashboard, QC, shipping, reprints | Paid pilot order delivered |
| **5. Design Studio** | Full Canva-like editor, template uploads, portfolio, shared templates | Resellers publish templates unaided |
| **6. Scale** | Analytics, settlement automation, courier integrations, load drills, recovery drills | Peak-season readiness sign-off |

> ⚠️ **Phase 0 must be complete before any code is written.** This means D1–D8 decisions (see OPEN_DECISIONS.md) must be signed off by the appropriate stakeholders.
