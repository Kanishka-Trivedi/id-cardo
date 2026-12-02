# ID Cardo — Cross-Role Shared State Model

All dashboards, guided wizards, order drawers, and role action views subscribe to a single React Context provider: `WorkflowProvider` (`context/WorkflowContext.jsx`), mounted globally in `app/layout.js`.

---

## State Structure (`workflowState`)

```json
{
  "scenario": "existing_school | partial_setup | new_school",
  "accountOnboarding": {
    "admin": { "verified": true, "mfaEnabled": true, "label": "..." },
    "school": { "verified": true, "mfaEnabled": true, "termsAccepted": true, "label": "..." },
    "teacher": { "verified": true, "invitationAccepted": true, "classScope": "...", "label": "..." },
    "reseller": { "verified": true, "kycApproved": true, "permanentId": "ICR-RS-000001", "label": "..." },
    "plant": { "verified": true, "facilityId": "NCR-NOIDA-01", "label": "..." }
  },
  "schoolSetupComplete": true,
  "schoolOnboardingSteps": {
    "<stepId>": { "status": "completed | saved | waiting | in_progress | blocked | rejected | viewed | not_started", "owner": "...", "updatedAt": "..." }
  },
  "schoolOnboardingDraft": {
    "schoolName": "...",
    "udise": "...",
    "pincode": "...",
    "verificationDocName": "...",
    "consentMode": "digital_and_paper",
    "blockAadhaar": true
  },
  "orders": [
    {
      "id": "ORD-2026-0092",
      "batchId": "BAT-2026-092",
      "orderName": "...",
      "currentStageKey": "proof_approved",
      "nextRole": "school",
      "statusCategory": "awaiting_approval",
      "frozen": false,
      "blocker": null,
      "history": [ { "stage": "...", "actor": "...", "timestamp": "...", "note": "..." } ]
    }
  ],
  "platformQueues": {
    "pendingSchoolVerifications": 1,
    "unassignedSchools": 1,
    "pendingResellerApprovals": 2,
    "resellerPendingSharing": 1,
    "incompleteTeacherStudents": 1
  },
  "auditTrail": [ ... ]
}
```

---

## Step State Semantics (`STEP_STATES`)

Viewing information never marks progress complete:
- `not_started`: Prerequisite uninitiated.
- `viewed`: Page visited via `markStepViewed()` — explicitly not considered complete.
- `saved`: Form draft saved via `saveOnboardingDraft()`.
- `in_progress`: Work actively underway (e.g., partial student collection).
- `submitted`: Submitted for review (`submitVerificationForAdmin`).
- `waiting`: Blocked awaiting external actor (e.g., Platform Admin UDISE review).
- `approved` / `completed`: Action finalized and verified.
- `blocked`: Mandatory prerequisite incomplete.
- `rejected`: Returned by approver for corrections.

---

## Live Cross-Role Mutation Propagation

Real user actions across existing screens invoke `WorkflowContext` mutators directly:

| Screen / Route | Action Triggered | `WorkflowContext` Mutator | Cross-Role Effect |
| :--- | :--- | :--- | :--- |
| `/admin/schools` | Verify or Reject Institution | `adminApproveVerification()` | Unlocks school reseller/class configuration & clears admin verification queue count |
| `/school/onboarding` | Save / Submit / Finalize | `saveOnboardingDraft()`, `submitVerificationForAdmin()`, `finalizeSchoolOnboarding()` | Updates Admin verification banner & unlocks School Order creation |
| `/school/orders/new` | Launch New Order / Draft | `createOrder()` | Routes submitted order directly into Teacher dashboard Next Action |
| `/teacher/submit/[classId]` | Submit Cohort | `advanceOrderStage(..., "school_data_approved")` | Moves Teacher task to done; raises School Admin Approval task |
| `/school/approvals` | Approve Cohort Batch | `advanceOrderStage(..., "data_sharing_authorized")` | Prompts School Admin to issue reseller sharing grant |
| `/school/sharing` | Authorize Data Grant | `advanceOrderStage(..., "reseller_data_received")` | Unlocks Reseller Batch Generation task |
| `/reseller/batches/new` | Generate & Submit Proof | `advanceOrderStage(..., "proof_approved")` | Surfacing pending proof sign-off on School Admin dashboard |
| `/school/proofs` | Approve & Freeze Proof | `advanceOrderStage(..., "released_to_plant")` | Sets `frozen: true` snapshot & queues order for Manufacturing Plant |
| `/plant/orders/[id]/prepress` | Pass Pre-Press / Hold | `advanceOrderStage(..., "printing_in_progress")` / `flagOrderException()` | Moves to press floor OR flags blocking clarification onto Reseller banner |
