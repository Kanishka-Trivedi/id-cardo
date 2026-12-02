# ID Cardo — Existing-Record Migration & Recognition Rules

## Design Principle

Schools already active in ID Cardo—with saved UDISE profiles, verified status, assigned territory resellers, configured classes/teachers, student rosters, data-sharing grants, and live orders—must **never** be forced back through a first-time welcome wizard.

---

## Recognition Engine (`recognizeExistingSchoolState()`)

Executed on initial client state initialization inside `services/workflowEngine.js`, this inspector reads live records from existing domain services:

- `schoolService` (`profile`, `classes`, `staff`, `students`, `formFields`, `sharingGroups`, `proofs`, `orders`)
- `teacherService` (`students`)
- `resellerService` (`schools`)
- `manufacturerService` (`orders`)
- `platformService` (`schools`, `resellers`)

### Evaluation Conditions

| Onboarding Step | Automated Recognition Rule |
| :--- | :--- |
| `profile` | `Boolean(profile.name && profile.udise && profile.pincode)` -> `COMPLETED` |
| `verification` | `profile.verificationStatus === "verified"` -> `COMPLETED` (else `"rejected"` -> `REJECTED`, else `WAITING`) |
| `reseller` | `Boolean(profile.assignedReseller?.id)` -> `COMPLETED` (else `WAITING` if verified, or `BLOCKED`) |
| `form` | `formFields.length > 0 && !formFields.some((f) => /aadhaar/i.test(f.key \|\| f.label))` -> `COMPLETED` |
| `classes` | `classes.length > 0` -> `COMPLETED` |
| `staff` | `staff.some((s) => s.role !== "School Admin")` -> `COMPLETED` |
| `collection` | `students.length > 0` -> `COMPLETED` (else `IN_PROGRESS` if classes & staff exist, else `BLOCKED`) |
| `consent` | `students.some((s) => s.consentStatus === "verified" \|\| s.consentStatus === "paper_signed")` -> `COMPLETED` |
| `sharing` | `sharingGroups.some((g) => g.status === "active")` -> `COMPLETED` |
| `welcome`, `review`, `complete` | Marked `COMPLETED` when all nine domain prerequisites evaluate true (`setupComplete = true`) |

---

## Existing Order Reconstruction

Active and historical orders across mock data are preserved and mapped cleanly to their true workflow positions:

1. **`ORD-2026-0092` (Pending Proof `PRF-2026-092`)**:
   - Mapped to `currentStageKey: "proof_approved"`, `nextRole: "school"`, `statusCategory: "awaiting_approval"`.
   - Surfaces immediately on School Admin dashboard as `"Review the card proofs awaiting your approval"`.
2. **`ORD-2026-0089` (Active Print Batch)**:
   - Mapped to `currentStageKey: "qc_passed"`, `nextRole: "plant"`, `statusCategory: "manufacturing"`, `frozen: true`.
3. **`ORD-2026-0045` (Completed Delivery `BLU-90218491`)**:
   - Mapped to `currentStageKey: "delivered"`, `nextRole: null`, `statusCategory: "delivered"`, `frozen: true`.
4. **`ORD-2026-883` (Incoming Plant Queue)**:
   - Mapped to `currentStageKey: "prepress_validated"`, `nextRole: "plant"`, `statusCategory: "manufacturing"`, `frozen: true`.
5. **`ORD-2026-884` (Plant Clarification Hold)**:
   - Mapped to `currentStageKey: "prepress_validated"`, `nextRole: "reseller"`, `statusCategory: "blocked"` with an active `prepress_clarification` blocker linking directly to `/plant/orders/ORD-2026-884/clarification`.

---

## Scenario Switching Support (Testing & Demonstration)

`buildScenarioState(scenario)` provides deterministic presets accessible via the `Demo Scenario` popover inside `NextActionBanner.jsx` and `SchoolOnboardingWizard.jsx`:

- **`existing_school`** (Default): DPS R.K. Puram with 100% onboarding recognition, 5 active/historical orders, proof approval pending for School Admin, and Pre-Press hold for Reseller.
- **`partial_setup`**: Verified school with reseller (`ICR-RS-000001`), form template, and 7 classes configured; teacher invites and parent consent configuration still pending/in progress (`schoolSetupComplete: false`).
- **`new_school`**: Unverified clean-slate school (`schoolSetupComplete: false`, `orders: []`) triggering `"Start Using ID Cardo"` onboarding experience cleanly from Step 1.
