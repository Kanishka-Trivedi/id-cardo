# ID Cardo — New Guided UX Components (`shadcn/ui`)

This catalog documents every newly created guided component and its strict isolation from ID Cardo's pre-existing dashboard/table/sidebar UI components.

---

## 1. Isolated `shadcn/ui` Primitive Layer (`components/ui/shadcn/`)

Configured via `components.json` (`tsx: false`, Tailwind v4 tokens, Lucide icons) without overwriting any legacy `components/ui/*` files:

- `button.jsx`: Role-styled Button (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`) using `class-variance-authority` and `@radix-ui/react-slot`.
- `card.jsx`: Warm-surface `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` (`bg-[#FAF6F0] border-[#DFD2C1]`).
- `badge.jsx`: Semantic workflow badges (`default`, `secondary`, `destructive`, `outline`, `success`, `warning`, `info`, `violet`, `cyan`).
- `input.jsx`: Form `Input`, `Label`, `Textarea`.
- `feedback.jsx`: `Progress`, `Separator`, `Skeleton`, `Alert`, `AlertTitle`, `AlertDescription`.
- `dialog.jsx` & `sheet.jsx`: Modal dialogs and right-side slide-over sheets (`@radix-ui/react-dialog`).
- `tabs.jsx`: Accessible filter `Tabs` & `Accordion` (`@radix-ui/react-tabs`, `@radix-ui/react-accordion`).
- `controls.jsx`: `Select`, `Checkbox`, `Switch`, `RadioGroup`.
- `overlays.jsx`: `Tooltip`, `Popover`, `Avatar`, `Breadcrumb`, and `sonner` `Toaster` / `toast`.

---

## 2. Guided Application Components (`components/guided/`)

| Component | Purpose | Mounted On |
| :--- | :--- | :--- |
| **`NextActionBanner.jsx`** | Role-aware contextual recommendation banner (`Your Next Step`, `Action Blocked`, `Waiting on ...`), progress percentage bar, primary/secondary action CTAs, "Create New Order" quick button, Order Timeline drawer launch, and Demo Scenario switcher popover. | All 5 role overview dashboards (`/admin`, `/school`, `/teacher`, `/reseller`, `/plant`) via `BentoDashboardTemplate`'s `banner` prop |
| **`SchoolOnboardingWizard.jsx`** | Full 12-step interactive School Onboarding experience with draft persistence, prerequisite gating, PIN allocation preview, compliance guards, complete review screen, and `"Your school setup is complete"` recognition mode for existing schools. | `/school/onboarding` |
| **`CreateOrderWizard.jsx`** | 11-step Order Creation Wizard supporting draft saves, cohort selection, data/photo readiness validation, template selection, sharing confirmation, and submission. | `/school/orders/new` |
| **`GuidedOrdersOverview.jsx`** | Independent multi-order progress overview featuring filterable shadcn Tabs (`All orders`, `Draft`, `In progress`, `Awaiting approval`, `Blocked`, `Manufacturing`, `Dispatched`, `Delivered`, `Archived`). | `/school/orders` |
| **`OrderLifecycleDrawer.jsx`** | Right-side shadcn Sheet displaying the 15-stage order timeline, frozen snapshot lock badge, active exception blocker details with resolution routing, and role-safe step advancement/flagging controls. | Triggered from `NextActionBanner` & `GuidedOrdersOverview` |

---

## 3. Navigation & Breadcrumb Integration

- `config/navigation.js`: Added `"Guided Setup"` (`/school/onboarding`) under `Core Setup` and `"New ID Card Order"` (`/school/orders/new`) under `ID Card Operations` for the School Admin navigation section.
- `components/shell/Breadcrumbs.jsx`: Added segment translations (`onboarding: "Guided Setup"`, `new: "Create New Order"`).
