# ID Cardo — Guided Workflow Architecture

## Overview

ID Cardo operates as an interconnected, multi-role identity card lifecycle platform built with **Next.js 16 (App Router)**, **React 19**, **JavaScript/JSX**, and **Tailwind CSS v4**. Rather than presenting each role with isolated dashboards and self-discovered links, a centralized client-side workflow engine coordinates state across all five roles:

1. **Platform Admin** (`/admin`)
2. **School Admin** (`/school`)
3. **Teacher** (`/teacher`)
4. **Authorized Reseller** (`/reseller`)
5. **Manufacturing Plant** (`/plant`)

> **Important Prototype Note**: In this frontend prototype, workflow state, progression transitions, draft persistence, and scenario switches execute in browser memory backed by `localStorage` (`WORKFLOW_STORAGE_KEY = "id_cardo_guided_workflow_v1"`) on top of the existing mock services. Server-side RBAC, persisted database state, and audit ledger signing belong in future backend API integration.

---

## Five-Layer Separation of Concerns

The central workflow architecture in `services/workflowEngine.js` intentionally separates distinct lifecycle domains instead of collapsing everything into one monolithic checklist:

| Layer | Responsibility | Key State Key | Owners |
| :--- | :--- | :--- | :--- |
| **1. Account Onboarding** | Role verification, MFA readiness, KYC, facility activation | `accountOnboarding` | All 5 roles |
| **2. School Configuration** | 12-step institutional setup, verification, reseller allocation, classes, form builder, staff, consent, sharing | `schoolOnboardingSteps`, `schoolSetupComplete`, `schoolOnboardingDraft` | School Admin, Platform Admin, Teacher |
| **3. Independent ID Card Orders** | Multiple concurrent batches progressing independently across 15 lifecycle stages | `orders` (`Array`), `orderDrafts` | School Admin, Teacher, Reseller, Plant |
| **4. Exception & Rejection Blockers** | Explicit rejection reasons, responsible-role routing, resolution CTAs | `order.blocker` / `STEP_STATES.REJECTED` | Reseller, Teacher, School Admin, Plant |
| **5. Contextual Recommendations & Audit** | Dynamic next-action computation and local timeline events | `computeNextActionForRole()`, `auditTrail` | System / All roles |

---

## Core Engine & Provider Modules

- **Engine Core (`services/workflowEngine.js`)**:
  - Exports `STEP_STATES`, `ROLE_LABELS`, `SCHOOL_ONBOARDING_STEPS` (12 steps), `ORDER_LIFECYCLE_STAGES` (15 stages).
  - Exports `recognizeExistingSchoolState()` to inspect mock service state (`schoolService`, `teacherService`, `resellerService`, `manufacturerService`, `platformService`) and hydrate completed onboarding & historical/active orders automatically.
  - Exports `buildScenarioState(scenario)` supporting `"existing_school"`, `"partial_setup"`, and `"new_school"` demo/test modes.
  - Exports `calculateOnboardingProgress()`, `calculateOrderProgress()`, and `computeNextActionForRole(role, state)`.

- **Shared React Context (`context/WorkflowContext.jsx`)**:
  - Mounted once at application root inside `app/layout.js` (`<WorkflowProvider>`) alongside shadcn Sonner `<Toaster />`.
  - Synchronizes updates across role dashboards in real time during navigation (`storage` event listener + `localStorage` persistence).
  - Separates state granularity strictly so **opening/viewing a screen** only records `STEP_STATES.VIEWED` (via `markStepViewed`) and never falsifies completion.

---

## UI Boundary Strategy (`shadcn/ui` Scoping)

To preserve existing visual continuity across previously delivered role interfaces:

- **New Guided Components & Wizards (`shadcn/ui` only)**:
  - All primitives reside in `components/ui/shadcn/` (`button.jsx`, `card.jsx`, `badge.jsx`, `input.jsx`, `feedback.jsx`, `dialog.jsx`, `sheet.jsx`, `tabs.jsx`, `controls.jsx`, `overlays.jsx`) using Radix UI primitives, `class-variance-authority`, `sonner`, and `lucide-react` icons.
  - Guided workflow interfaces in `components/guided/` and new routes (`/school/onboarding`, `/school/orders/new`) compose these isolated shadcn primitives cleanly over ID Cardo's warm palette (`#FAF6F0`, `#FAD4C0`, `#FEE9E1`).
- **Existing Application Preserved**:
  - `BentoDashboardTemplate.jsx`, `Sidebar.jsx`, `TopBar.jsx`, `DataTable.jsx`, legacy `Card.jsx` / `Button.jsx` / `EmptyState.jsx`, and existing role tables/forms retain their exact existing component architecture. Role overview dashboards consume `<NextActionBanner role="..." />` via the existing `banner` prop slot.
