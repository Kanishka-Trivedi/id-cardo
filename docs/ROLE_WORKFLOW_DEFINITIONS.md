# ID Cardo — Role Workflow Definitions

Each of the five roles participates in clearly owned stages with explicit prerequisites, handoff triggers, waiting states, and UI actions.

---

## 1. Platform Admin (`admin`)

- **Role Scope**: Global ecosystem governance, institutional KYC/UDISE verification, deterministic PIN-code territory allocation, reseller application vetting, and exception overrides.
- **Primary Workflow Responsibilities**:
  1. Inspect pending institution verification requests (`pending_verification` / `STEP_STATES.WAITING`).
  2. Approve or reject verification via `/admin/schools` (`handleVerify` -> `adminApproveVerification()`).
  3. Confirm or manually reassign fallback schools to territory-matched resellers (`/admin/territories/simulate`).
  4. Approve pending reseller onboarding applications (`/admin/resellers`).
- **Dashboard Guided Experience**:
  - `NextActionBanner role="admin"` surfaces pending verification and reseller review counts and routes directly to `/admin/schools` or `/admin/resellers`.
  - Approving a verification in `/admin/schools` immediately unlocks reseller assignment and school configuration (`classes`, `staff`) for the School Admin role.

---

## 2. School Admin (`school`)

- **Role Scope**: Institutional setup owner, consent/compliance officer, order creator, proof freeze signatory, and delivery receiver.
- **Phase A — Initial Campus Onboarding (`SCHOOL_ONBOARDING_STEPS`, 12 steps)**:
  1. `welcome` — Account Overview (`school`)
  2. `profile` — School Profile & Institutional Details (`school`)
  3. `verification` — Institutional Identity & Verification (`admin` review)
  4. `reseller` — Authorized Reseller Assignment (`admin` allocation)
  5. `form` — Student Form & Data Template (`school`, blocks Aadhaar fields)
  6. `classes` — Classes & Sections Setup (`school`)
  7. `staff` — Staff & Teacher Invitations (`school`)
  8. `collection` — Student Data Collection (`teacher`)
  9. `consent` — Permissions & Parent Consent (`school`)
  10. `sharing` — Data-Sharing Authorization (`school`)
  11. `review` — Complete Setup Review (`school`)
  12. `complete` — Confirmation & First Order Ready (`school`)
- **Phase B — Independent ID Card Orders (`/school/orders/new`, `/school/orders`)**:
  - Launches new orders across selected cohorts (`CreateOrderWizard.jsx`).
  - Reviews teacher-submitted records (`/school/approvals`).
  - Authorizes field-level time-bound data-sharing grants (`/school/sharing`).
  - Approves and legally freezes CR80 proofs (`/school/proofs`).
  - Confirms final campus delivery (`/school/orders`).

---

## 3. Teacher (`teacher`)

- **Role Scope**: Class/section scoped data steward. Strict cohort isolation; cannot alter school-wide reseller sharing or print templates.
- **Primary Workflow Responsibilities**:
  1. Sees active order tasks routed to `"teacher_data_entry"` or `"teacher_submitted"`.
  2. Resolves missing student attributes (blood group, parent phone, 3:4 portrait photo) via `/teacher/incomplete` and `/teacher/photos`.
  3. Submits verified class cohort to School Admin via `/teacher/submit/[classId]` (`handleSubmit` advances order to `"school_data_approved"`).
- **Blocked/Waiting Feedback**:
  - When all cohorts are clean and submitted, banner shows `"All assigned classroom cohorts are submitted"` (waiting on School Admin / Reseller).

---

## 4. Authorized Reseller (`reseller`)

- **Role Scope**: Territory-exclusive batch generator, template compositor, proof compiler, and plant package submitter.
- **Primary Workflow Responsibilities**:
  1. Confirms scoped access grants issued by assigned schools (`/reseller/groups`, `"reseller_data_received"`).
  2. Runs pre-press compilation & generates watermarked CR80 proofs (`/reseller/batches/new`, `"proof_approved"`).
  3. Waits while School Principal reviews proof; cannot release to plant until freeze sign-off.
  4. Releases approved batch package to Central Print Facility (`"released_to_plant"` -> `"prepress_validated"`).
  5. Resolves Plant Pre-Press clarifications or School proof rejections when `order.blocker.responsibleRole === "reseller"`.

---

## 5. Manufacturing Plant (`plant`)

- **Role Scope**: High-volume CR80 print floor, 300 DPI pre-press gatekeeper, QC assurance, and BlueDart logistics dispatch.
- **Primary Workflow Responsibilities**:
  1. Runs 6-point pre-press validation (`300 DPI`, dimensions, bleed margins, font embedding, CMYK gamut, SHA-256 hash) on `/plant/orders/[orderId]/prepress`.
  2. Either passes pre-press (`"printing_in_progress"`) or places order on hold and flags a reseller clarification blocker (`flagOrderException` -> `/plant/orders/[orderId]/clarification`).
  3. Advances floor stages across Printing (`/plant/queue`), QC & Yield Check (`/plant/qc`), and Class-Wise Packing & Dispatch (`/plant/dispatch` -> `"packaged_dispatched"`).
