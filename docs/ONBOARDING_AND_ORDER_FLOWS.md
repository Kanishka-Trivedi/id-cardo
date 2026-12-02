# ID Cardo — Onboarding and Order Creation Flows

This document details the two flagship shadcn/ui multi-step wizards added to ID Cardo: the **12-Step School Onboarding Wizard** (`/school/onboarding`) and the **11-Step Create New ID Card Order Wizard** (`/school/orders/new`).

---

## Flow 1: First-Time School Onboarding Wizard (`/school/onboarding`)

Implemented in `components/guided/SchoolOnboardingWizard.jsx` using isolated shadcn components (`Card`, `Button`, `Badge`, `Progress`, `Alert`, `Input`, `Label`, `Select`, `Switch`, `Checkbox`, `Separator`).

### Step Sequence & Behavior

1. **Account Overview (`welcome`)**: Introduces verified workflow stages and displays live progress plus quick scenario selector for reviewers (`Existing School`, `Partial Setup`, `New School`).
2. **School Profile (`profile`)**: Captures institution name, UDISE code, education board, affiliation number, address, PIN code, city/district/state, and principal contact fields. Validates required inputs before saving draft (`STEP_STATES.SAVED`).
3. **Institutional Verification (`verification`)**: Uploads accreditation/UDISE document and captures legal terms acknowledgment. Submitting transitions step to `STEP_STATES.WAITING` (owned by `admin`) and increments `platformQueues.pendingSchoolVerifications`. Includes a sandbox "Simulate Admin Verification Approval" helper in wizard preview alongside real `/admin/schools` action.
4. **Authorized Reseller Assignment (`reseller`)**: Uses `platformService.simulateAllocation(pincode, district, state)` to preview deterministic PIN-code territory allocation (`ICR-RS-000001`, etc.) or show Pending Fallback Queue if unmatched.
5. **Form & Student Data Template (`form`)**: Configures student schema fields (`Full Name`, `Admission No`, `Class & Section`, `Blood Group`, `Emergency Contact`, `3:4 Portrait`) with DPDP Aadhaar-blocking compliance toggle (`blockAadhaar`).
6. **Classes & Sections (`classes`)**: Lets School Admin review/add grade-section cohorts. Locked with prerequisite notice if mandatory prerequisites (verification/profile) are incomplete in strict order.
7. **Staff & Teachers (`staff`)**: Allows inviting class teachers scoped strictly to specific sections.
8. **Student Data Collection Readiness (`collection`)**: Summarizes assigned teachers and indicates teacher-owned roster population (`/teacher`).
9. **Permissions & Parent Consent (`consent`)**: Sets consent collection mode (`digital_and_paper`) and consent expiry window (e.g. `30` days).
10. **Data-Sharing Authorization (`sharing`)**: Previews field-level time-bound sharing grant (`selectedSharingFields`, `sharingDefaultDays`) scoped to the assigned reseller.
11. **Complete Setup Review (`review`)**: Summarizes all previous configurations with completion status badges.
12. **Confirmation & Next Action (`complete`)**: Final confirmation screen calling `finalizeSchoolOnboarding()`, unlocking `"Create New ID Card Order"` (`/school/orders/new`).

### Existing School Protection

If `workflowState.schoolSetupComplete === true` (such as DPS R.K. Puram recognized automatically on load), `/school/onboarding` renders a polished **"Your school setup is complete."** recognition card summarizing all 12 completed milestones, active reseller assignment, configured cohorts, and direct buttons to create a new ID card order or inspect/modify settings without forcing re-entry.

---

## Flow 2: Create New ID Card Order Wizard (`/school/orders/new`)

Implemented in `components/guided/CreateOrderWizard.jsx` for verified/configured schools to launch multiple independent production orders.

### 11 Wizard Steps

| Step | ID | Purpose |
| :--- | :--- | :--- |
| 1 | `basics` | Order Name & Academic Session (`2026-27`) |
| 2 | `classes` | Select Classes & Sections included in batch |
| 3 | `students` | Select target Student scope (All in cohorts vs verified-only) |
| 4 | `readiness` | Live Student Data Readiness Check (highlights incomplete records / missing photos) |
| 5 | `validation` | Required Fields & Photos Check (confirms 3:4 portrait + mandatory fields coverage) |
| 6 | `reseller` | Confirm Authorized Territory Reseller (`ICR-RS-000001` or matched partner) |
| 7 | `template` | Select Card Template (`30 mil Composite PVC CR80`, `Solid Core`, or `RFID Smart Card`) |
| 8 | `sharing` | Review Data-Sharing Permissions & field whitelist for this batch |
| 9 | `production` | Quantities, PVC material, protective lamination finish & delivery mode |
| 10 | `review` | Complete Order Summary prior to submission |
| 11 | `confirm` | Submit Order (`saveAsDraft: false`) or Save as Draft (`saveAsDraft: true`) |

Upon submission, `createOrder()` adds an independent order object to `workflowState.orders`:
- **Saved as Draft**: `currentStageKey = "order_created"`, `statusCategory = "draft"`, `nextRole = "school"`.
- **Submitted**: `currentStageKey = "teacher_data_entry"`, `statusCategory = "in_progress"`, `nextRole = "teacher"`, automatically updating Teacher, School Admin, Reseller, and Overview dashboards.

---

## Flow 3: 15-Stage End-to-End Order Lifecycle

Once created, each independent order moves through `ORDER_LIFECYCLE_STAGES`:

1. `order_created` (`school`)
2. `teacher_data_entry` (`teacher`)
3. `teacher_submitted` (`teacher`)
4. `school_data_approved` (`school`)
5. `data_sharing_authorized` (`school`)
6. `reseller_data_received` (`reseller`)
7. `proof_generated` (`reseller`)
8. `proof_submitted` (`reseller`)
9. `proof_approved` (`school` — **Production Snapshot Freeze Point**)
10. `released_to_plant` (`reseller`)
11. `prepress_validated` (`plant`)
12. `printing_in_progress` (`plant`)
13. `qc_passed` (`plant`)
14. `packaged_dispatched` (`plant`)
15. `delivered` (`school`)

Viewing or inspecting an order in `OrderLifecycleDrawer.jsx` provides timeline visualization, frozen snapshot protection details, and explicit exception/clarification blocker creation (`flagOrderException()`).
