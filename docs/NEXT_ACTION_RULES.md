# ID Cardo — Next Action Decision Rules

The single source of truth for contextual role guidance is `computeNextActionForRole(role, state)` inside `services/workflowEngine.js`. It inspects the active `schoolOnboardingSteps`, `schoolSetupComplete`, `platformQueues`, and `orders` array dynamically and returns the highest-priority actionable directive for each role.

---

## Return Payload Schema

Every recommendation returned by `computeNextActionForRole(role, state)` contains:

```js
{
  role,                // "admin" | "school" | "teacher" | "reseller" | "plant"
  status,              // "action_required" | "waiting" | "blocked" | "ready"
  title,               // Clear human-readable headline
  explanation,         // Context explaining why or what is blocking
  responsibleRole,     // Human-readable owner label
  pendingCount,        // Numeric count of actionable items
  progress,            // 0-100 percentage bar value
  orderId,             // Optional target order identifier (e.g., "ORD-2026-0092")
  actionLabel,         // Primary CTA button copy
  actionRoute,         // Deep link route
  secondaryLabel,      // Optional secondary button label
  secondaryRoute,      // Optional secondary deep link
  isWaitingOnOtherRole // Boolean driving UI badge style ("Waiting on ..." vs "Your Next Step")
}
```

---

## Priority Resolution Rules per Role

### 1. School Admin (`school`)

Evaluated top-to-bottom until first match:
1. **`!schoolSetupComplete` -> Verification Rejected**: Shows `"Action Blocked"` (`FIX & RESUBMIT VERIFICATION` -> `/school/onboarding`).
2. **`!schoolSetupComplete` -> Verification Waiting**: Shows `"Waiting on Platform Admin"` while allowing configuration continuation (`/school/onboarding`).
3. **`!schoolSetupComplete` -> Incomplete Steps**: Prompts `"Start Using ID Cardo"` / `"Resume School Onboarding"` on the earliest uncompleted step in `SCHOOL_ONBOARDING_STEPS`.
4. **Pending Proof Approval (`currentStageKey === "proof_approved"`)**: Highest operational priority for verified schools -> `"Review & Freeze Proof"` (`/school/proofs`).
5. **Teacher-Submitted Data Awaiting Review (`school_data_approved`)**: `"Review Student Approvals"` (`/school/approvals`).
6. **Reseller Data-Sharing Grant Pending (`data_sharing_authorized`)**: `"Authorize Sharing Grant"` (`/school/sharing`).
7. **Dispatched Order Awaiting Receipt (`packaged_dispatched`)**: `"Track & Confirm Delivery"` (`/school/orders`).
8. **Waiting on Teachers (`teacher_data_entry` / `teacher_submitted`)**: Waiting badge (`isWaitingOnOtherRole: true`).
9. **Waiting on Reseller Proof Compilation (`reseller_data_received` / `proof_generated` / `proof_submitted`)**: Waiting badge.
10. **Active Manufacturing Batch (`statusCategory === "manufacturing"`)**: Waiting badge with secondary CTA to create a new order (`/school/orders/new`).
11. **Setup Complete & Ready**: Prompts `"Create New ID Card Order"` (`/school/orders/new`).

### 2. Teacher (`teacher`)

1. **Order in `teacher_data_entry` or `teacher_submitted`**: Prioritizes cohort submission (`/teacher/submit/class-6a`).
2. **Incomplete Student Records (`platformQueues.incompleteTeacherStudents > 0`)**: Routes to `/teacher/incomplete` and secondary `/teacher/photos`.
3. **All Submitted**: Shows `"All assigned classroom cohorts are submitted"` waiting on School Admin.

### 3. Authorized Reseller (`reseller`)

1. **Active Blocker (`blocker.responsibleRole === "reseller"`)**: Displays `"Action Blocked"` warning badge (e.g., `ORD-2026-884` pre-press hold) linking to blocker route (`/plant/orders/ORD-2026-884/clarification`).
2. **Actionable Data Grant / Proof / Release (`reseller_data_received`, `proof_generated`, `proof_submitted`, `released_to_plant`)**: Routes to `/reseller/batches/new`.
3. **Waiting on School Principal Sign-off (`proof_approved`)**: Displays waiting banner.
4. **Default Ready**: Prompts batch generation on `/reseller/groups`.

### 4. Manufacturing Plant (`plant`)

1. **Incoming Approved Orders (`prepress_validated` without blockers)**: Routes to `/plant/prepress`.
2. **Active Floor Batches (`printing_in_progress`, `qc_passed`, `packaged_dispatched`)**: Deep links directly to `/plant/queue`, `/plant/qc`, or `/plant/dispatch`.
3. **Floor Caught Up**: Displays waiting banner until next proof-frozen batch arrives.

### 5. Platform Admin (`admin`)

1. **Pending Institutional Verifications or Reseller Applications (`pendingSchoolVerifications > 0` or school `verification === WAITING`)**: Routes directly to `/admin/schools` and `/admin/resellers`.
2. **Healthy Platform State**: Offers quick launch to `/admin/territories/simulate`.
