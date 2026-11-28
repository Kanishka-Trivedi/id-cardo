# ID Cardo – Screen Inventory

> **Stack:** Next.js (App Router) · JavaScript  
> **Convention:** Route paths are proposed. Confirm with the team before locking the router structure.  
> **Legend:** ✅ Confirmed · 🔶 Proposed · ❓ Unresolved

---

## Role 1 — ID Cardo Admin (Web Dashboard)

| # | Screen name | Proposed route | Key purpose | UI states |
|---|-------------|----------------|-------------|-----------|
| A-01 | Platform Overview / Analytics | `/admin` | KPIs: schools activated, auto-allocation %, record completion, proof approval rate, reprint rate, on-time dispatch, reseller settlement accuracy | loading, empty, error |
| A-02 | Reseller List | `/admin/resellers` | Browse all resellers, filter by status/territory/state | loading, empty, error, no-permission |
| A-03 | Create Reseller | `/admin/resellers/new` | Multi-step form: business info → KYC → territory → agreement → preview → submit | submitting, validation-error, success |
| A-04 | Reseller Detail / Edit | `/admin/resellers/[resellerId]` | View full profile, change status, view territory, view assigned schools, view orders | loading, error |
| A-05 | Reseller Territory Manager | `/admin/resellers/[resellerId]/territory` | Add/edit PIN codes, districts, states; view effective dates; simulate impact before saving | loading, validation-error, success |
| A-06 | Allocation Simulator | `/admin/territories/simulate` | Preview which reseller a school's PIN code would be assigned to under current or proposed territory config | loading, empty |
| A-07 | School List | `/admin/schools` | Browse all schools; filter by verification status, state, allocated reseller | loading, empty, error |
| A-08 | School Verification Queue | `/admin/schools/verification` | Pending verification submissions; review documents; approve / reject / request more info | loading, empty |
| A-09 | School Detail (Admin view) | `/admin/schools/[schoolId]` | Full school profile, assigned reseller, allocation history, reassignment | loading, error |
| A-10 | Unassigned Schools Queue | `/admin/schools/unassigned` | Schools with no matching reseller territory; manual allocation UI | loading, empty |
| A-11 | Reassign School | `/admin/schools/[schoolId]/reassign` | Select new reseller, record reason; confirmation dialog | submitting, success |
| A-12 | Order Management (Admin) | `/admin/orders` | All manufacturing orders; filter by status, reseller, school, date | loading, empty, error |
| A-13 | Order Detail (Admin) | `/admin/orders/[orderId]` | Full order view; override status if needed; view audit trail | loading, error |
| A-14 | Finance Dashboard | `/admin/finance` | Invoices, settlements, refunds, payment reconciliation | loading, empty, error |
| A-15 | Invoice List | `/admin/finance/invoices` | List of all invoices; filter by school/reseller/status | loading, empty |
| A-16 | Reseller Settlement | `/admin/finance/settlements` | Pending and completed reseller margin settlements | loading, empty |
| A-17 | Refund Management | `/admin/finance/refunds` | Refund requests and approvals (two-person required) | loading, empty |
| A-18 | User Management (Platform) | `/admin/users` | All platform-level users (operations, finance sub-roles); invite, deactivate | loading, empty |
| A-19 | Audit Log Viewer | `/admin/audit` | Tamper-evident log of all platform events; filter by actor/entity/event type/date | loading, empty |
| A-20 | Support & Disputes | `/admin/support` | Dispute tickets, clarification threads with resellers/schools | loading, empty |
| A-21 | Platform Settings | `/admin/settings` | Configuration: ID format pattern, allocation priority rules, price lists, feature flags | loading |

---

## Role 2 — School Admin (Web Dashboard)

| # | Screen name | Proposed route | Key purpose | UI states |
|---|-------------|----------------|-------------|-----------|
| S-01 | School Overview | `/school` | Student count, class completion %, pending submissions, active orders, assigned reseller card | loading, empty, error |
| S-02 | School Profile & Documents | `/school/profile` | Edit institution details, logo, certificate, contact info | submitting, validation-error, success |
| S-03 | Academic Year Manager | `/school/academic-years` | Create/archive academic years | loading, empty |
| S-04 | Classes & Sections | `/school/classes` | Create classes, add sections, view student count per class | loading, empty |
| S-05 | Staff Management | `/school/staff` | Invite teachers and department operators; assign classes; pause/deactivate | loading, empty |
| S-06 | Staff Detail / Permissions | `/school/staff/[userId]` | View assigned classes, edit permissions, deactivate | loading |
| S-07 | Student List | `/school/students` | Search, filter (class/section/status), bulk actions | loading, empty, error |
| S-08 | Student Detail | `/school/students/[studentId]` | Full student record, field values, photos, record version history, consent status | loading, error |
| S-09 | Form Builder | `/school/form-builder` | Drag-and-drop field editor; configure per-field visibility, edit, print permissions | loading |
| S-10 | Data Approval Queue | `/school/approvals` | Submitted teacher batches awaiting review; approve / return for correction | loading, empty |
| S-11 | Data Sharing Groups | `/school/sharing` | List all sharing groups, their reseller, mode, fields shared, expiry, status | loading, empty |
| S-12 | Create / Edit Sharing Group | `/school/sharing/new` · `/school/sharing/[groupId]` | Select students/classes, set reseller, per-field access mode, expiry, generate access grant | submitting, validation-error |
| S-13 | Assigned Reseller | `/school/reseller` | View assigned reseller's name, ID, contacts; request reassignment (routed to ID Cardo) | loading |
| S-14 | Templates & Proofs | `/school/proofs` | View proofs sent by reseller; approve or reject with comments | loading, empty |
| S-15 | Proof Detail / Approval | `/school/proofs/[proofId]` | Watermarked proof viewer, approve / reject action, comment thread | loading, error |
| S-16 | Orders | `/school/orders` | List all orders with status; filter by class/batch/date | loading, empty |
| S-17 | Order Detail (School) | `/school/orders/[orderId]` | Order summary, payment status, timeline, delivery status | loading |
| S-18 | Invoices & Payments | `/school/invoices` | List invoices, payment history, pay outstanding balance | loading, empty |
| S-19 | Delivery Tracking | `/school/delivery` | Track shipments; confirm receipt | loading, empty |
| S-20 | Reprint Requests | `/school/reprints` | Request reprints; select students; provide reason | submitting, validation-error |
| S-21 | Activity Log | `/school/activity` | School-scoped audit log: data edits, photo uploads, sharing changes, order events | loading, empty |
| S-22 | Parent Consent Dashboard | `/school/consent` | Consent status per student; chase outstanding consents; view withdrawal requests | loading, empty |

---

## Role 3 — Teacher / Department Operator (Mobile-first Web)

| # | Screen name | Proposed route | Key purpose | UI states |
|---|-------------|----------------|-------------|-----------|
| T-01 | My Classes | `/teacher` | List assigned classes/sections with completion indicators | loading, empty, error |
| T-02 | Class Student List | `/teacher/classes/[classId]` | Students in assigned class; completion status per student | loading, empty |
| T-03 | Student Record (Teacher view) | `/teacher/students/[studentId]` | View/edit assigned fields; photo capture/upload; save draft | loading, offline, submitting |
| T-04 | Add Student | `/teacher/students/new` | New student form for assigned class | submitting, validation-error |
| T-05 | Photo Capture | `/teacher/students/[studentId]/photo` | Camera capture (permission request flow) or gallery/file upload | loading, error |
| T-06 | Bulk CSV Import | `/teacher/import` | Upload CSV, column-mapping UI, dry-run preview with row-level errors, confirm import | submitting, validation-error |
| T-07 | Bulk Photo Upload | `/teacher/photos/bulk` | Upload ZIP or multiple photos; match by admission number | submitting, validation-error |
| T-08 | Incomplete Records | `/teacher/incomplete` | Students missing required fields or photos; direct link to each record | loading, empty |
| T-09 | Drafts | `/teacher/drafts` | Unsaved / unsubmitted records (including offline drafts pending sync) | loading, empty, offline |
| T-10 | Submit for Approval | `/teacher/submit/[classId]` | Review class summary, confirm count, submit to School Admin | submitting, success |
| T-11 | Correction Requests | `/teacher/corrections` | Records returned by School Admin; view feedback, make corrections | loading, empty |
| T-12 | Offline Sync Status | `/teacher/sync` | Shows pending uploads, conflicts, sync progress | loading, offline |

---

## Role 4 — Reseller (Web Dashboard)

| # | Screen name | Proposed route | Key purpose | UI states |
|---|-------------|----------------|-------------|-----------|
| R-01 | Reseller Overview | `/reseller` | Assigned school count, open batches, pending orders, revenue summary | loading, empty, error |
| R-02 | Reseller Profile & Unique ID | `/reseller/profile` | View business info, Reseller ID (read-only); edit contact details | loading |
| R-03 | Assigned Schools | `/reseller/schools` | List schools assigned by ID Cardo; view their sharing status | loading, empty |
| R-04 | School Detail (Reseller view) | `/reseller/schools/[schoolId]` | View school's shared groups, reseller contacts, active batches | loading |
| R-05 | Shared Groups (Data) | `/reseller/groups` | All groups shared with this reseller; filter by school/mode/expiry | loading, empty |
| R-06 | Group Detail / Student Data | `/reseller/groups/[groupId]` | View authorized student records (permitted fields only); no hidden fields | loading, error, no-permission |
| R-07 | Correction Requests | `/reseller/corrections` | Propose data corrections for school approval; view status | submitting, empty |
| R-08 | Template Library | `/reseller/templates` | Browse own templates; filter by status (draft/published) | loading, empty |
| R-09 | Template Editor (Studio) | `/reseller/templates/[templateId]/edit` | Full Canva-like editor: front/back canvas, layers, placeholders, print validation | loading, submitting |
| R-10 | Create Template | `/reseller/templates/new` | Choose: built-in / upload file / blank canvas | — |
| R-11 | Shared Templates | `/reseller/templates/shared` | Templates shared by other approved resellers | loading, empty |
| R-12 | Portfolio | `/reseller/portfolio` | Manage public portfolio; add/remove items; preview as school would see it (synthetic data only) | loading, empty |
| R-13 | Batch Generator (Wizard) | `/reseller/batches/new` | Multi-step: school+group → dataset version → classes/students → template → map fields → validate → sample → proof | submitting, validation-error |
| R-14 | Batch List | `/reseller/batches` | All batches; filter by school/status/date | loading, empty |
| R-15 | Batch Detail | `/reseller/batches/[batchId]` | Batch summary, proof status, revision history, freeze status | loading |
| R-16 | Proof Viewer | `/reseller/batches/[batchId]/proof` | Watermarked proof preview; submit to school for approval | loading |
| R-17 | Quotes & Pricing | `/reseller/quotes` | View and manage quotations for schools; submit for school acceptance | loading, empty |
| R-18 | Manufacturing Orders | `/reseller/orders` | List of orders submitted to ID Cardo; filter by status | loading, empty |
| R-19 | Order Detail (Reseller) | `/reseller/orders/[orderId]` | Full order view, timeline, file integrity status, delivery tracking | loading |
| R-20 | Downloads | `/reseller/downloads` | Download centre for approved print-ready PDFs (watermarked for proofs; production files need exception — see D2) | loading, empty |
| R-21 | Tracking | `/reseller/tracking` | Shipment tracking for dispatched orders | loading, empty |
| R-22 | Reports | `/reseller/reports` | Business reports: cards produced, orders, revenue, school-wise breakdown | loading, empty |

---

## Role 5 — Plant Operator / ID Cardo Manufacturer (Web Dashboard)

| # | Screen name | Proposed route | Key purpose | UI states |
|---|-------------|----------------|-------------|-----------|
| P-01 | Incoming Orders | `/plant` | New orders awaiting pre-press; filter by date/priority | loading, empty |
| P-02 | Pre-press Validation | `/plant/orders/[orderId]/prepress` | Check dimensions, bleed, resolution, fonts, color, file integrity; pass or raise query | loading, submitting |
| P-03 | Clarification Thread | `/plant/orders/[orderId]/clarification` | Message thread with reseller for file/spec issues | loading, empty |
| P-04 | Production Queue | `/plant/queue` | Accepted orders scheduled for printing; order by priority/date | loading, empty |
| P-05 | Print Job Detail | `/plant/jobs/[jobId]` | Print file viewer, quantity by class, production notes | loading |
| P-06 | Quality Control | `/plant/orders/[orderId]/qc` | Log good count, rejected count per class; mark QC pass/fail | submitting |
| P-07 | Packing | `/plant/orders/[orderId]/packing` | Record packing by school/class/batch; scan package barcodes | submitting |
| P-08 | Dispatch | `/plant/orders/[orderId]/dispatch` | Record carrier, tracking number, dispatch date; confirm dispatch | submitting, success |
| P-09 | Order History | `/plant/history` | Completed orders; searchable archive | loading, empty |
| P-10 | Production Reports | `/plant/reports` | Volume, defect rates, on-time dispatch, class-wise breakdown | loading, empty |

---

## Shared / Public Screens

| # | Screen name | Proposed route | Audience | UI states |
|---|-------------|----------------|----------|-----------|
| PUB-01 | Landing / Sign In | `/` | All unauthenticated users | loading |
| PUB-02 | School Sign-Up | `/register/school` | New schools | submitting, validation-error, success |
| PUB-03 | Email / OTP Verification | `/auth/verify` | Teachers, parents | submitting, error |
| PUB-04 | Forgot Password / Reset | `/auth/reset-password` | All users | submitting, success |
| PUB-05 | Invitation Accept | `/auth/invite/[token]` | Teachers, operators (invited by school) | loading, error, success |
| PUB-06 | Parent Consent Page | `/consent/[token]` | Parents/guardians | loading, submitting, success, error |
| PUB-07 | Card QR Scan Result | `/verify/[token]` | Anyone who scans a card QR | loading, error |
| PUB-08 | 404 Not Found | `/not-found` | All | — |
| PUB-09 | 403 Forbidden | (component, not route) | All | — |
| PUB-10 | Maintenance Page | `/maintenance` | All | — |

---

## Screen Count Summary

| Dashboard | Screen count |
|-----------|-------------|
| ID Cardo Admin | 21 |
| School Admin | 22 |
| Teacher / Dept. Operator | 12 |
| Reseller | 22 |
| Plant Operator | 10 |
| Public / Shared | 10 |
| **Total** | **97** |
