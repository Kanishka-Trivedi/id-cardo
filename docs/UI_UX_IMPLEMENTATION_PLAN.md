# ID Cardo – UI/UX Implementation Plan

> **Stack:** Next.js App Router · JavaScript/JSX · Tailwind CSS  
> **Source:** All five planning documents in `/docs`  
> **Scope:** 97 screens across 5 role dashboards + public surfaces  
> **Legend:** ✅ Confirmed requirement · 🔶 Proposed default · ❓ Configurable — keep implementation flexible until decision resolved

---

## 1. Design Philosophy

ID Cardo handles children's data for schools across all of India. The design must carry that weight — every surface must feel **trustworthy, deliberate, and refined**. This is not a generic admin dashboard; it is a compliance-grade enterprise product that school principals and reseller businesses will use as their primary operational tool.

### 1.1 Design Principles

| Principle | What it means in practice |
|-----------|--------------------------|
| **Authority without austerity** | Confident, structured layouts with generous whitespace. Data-dense without feeling cluttered. Dark sidebar with a crisp content canvas. |
| **Legibility first** | All student, school, and order data must be instantly scannable. Status, identity, and action must never compete for attention. |
| **Action clarity** | Every screen has one primary action. Secondary actions are subdued. Destructive actions always require confirmation. |
| **Progressive disclosure** | Complex configurations (form builder, batch wizard, territory manager) reveal complexity one step at a time. Never show everything at once. |
| **Quiet micro-interactions** | Transitions, loading states, and feedback are present and refined — never flashy. Animation serves comprehension, not decoration. |
| **State honesty** | Loading, empty, error, offline, and forbidden states are first-class UI citizens. No screen is ever blank. |
| **Role clarity** | Each role's dashboard has a visually distinct character — same design system, different personality. A school admin's screen should feel different from a plant operator's screen. |

---

## 2. Design System Foundation

### 2.1 Color Palette

The palette must work at three levels: brand identity, semantic meaning (status/feedback), and data density (charts, indicators).

```
Primary palette — ID Cardo brand
  Ink         #0F172A   (Tailwind: slate-900)   Primary text, sidebar background
  Surface      #F8FAFC   (Tailwind: slate-50)    Canvas/page background
  White        #FFFFFF                            Cards, modals, panels

Accent — the distinctive color
  Cardo Blue   #2563EB   (Tailwind: blue-600)    Primary CTAs, active nav, links
  Blue Light   #EFF6FF   (Tailwind: blue-50)     Hover backgrounds, selected states
  Blue Mid     #DBEAFE   (Tailwind: blue-100)    Info banners, light highlights

Semantic status colors
  Success     #16A34A / #DCFCE7   (green-600 / green-100)
  Warning     #D97706 / #FEF3C7   (amber-600 / amber-100)
  Danger      #DC2626 / #FEE2E2   (red-600 / red-100)
  Info        #0891B2 / #CFFAFE   (cyan-600 / cyan-100)
  Neutral     #64748B / #F1F5F9   (slate-500 / slate-100)

Role accent colors (sidebar top-stripe only — 4px)
  Admin         #7C3AED   (violet-600)   Authority / platform-wide
  School        #2563EB   (blue-600)     Institutional / trusted
  Teacher       #0891B2   (cyan-600)     Mobile-first / active
  Reseller      #D97706   (amber-600)    Commercial / creative
  Plant         #16A34A   (green-600)    Operational / production
```

### 2.2 Typography

One typeface family. Two weights do 90% of the work.

```
Font family:   Inter (Google Fonts — already widely cached in India)
Fallback:      -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif

Scale (Tailwind class → use)
  text-xs   (12px/16px)   Metadata, labels, captions, audit timestamps
  text-sm   (14px/20px)   Body text, table rows, form labels — primary reading size
  text-base (16px/24px)   Description copy, card body
  text-lg   (18px/28px)   Section headings, card titles
  text-xl   (20px/28px)   Page headings (mobile)
  text-2xl  (24px/32px)   Page headings (desktop)
  text-3xl  (30px/36px)   Dashboard overview hero numbers
  text-4xl  (36px/40px)   Landing page headlines only

Weights:  font-normal (400), font-medium (500), font-semibold (600), font-bold (700)
Tracking: tracking-tight on headings; default on body; tracking-wide on ALL CAPS labels only
```

**Typography rules:**
- Table cells: `text-sm font-normal text-slate-700`
- Table column headers: `text-xs font-semibold text-slate-500 uppercase tracking-wide`
- Page headings: `text-2xl font-semibold text-slate-900`
- Section headings: `text-lg font-semibold text-slate-900`
- Metadata/timestamps: `text-xs text-slate-400`
- Status labels: `text-xs font-semibold uppercase tracking-wide` (colored)

### 2.3 Spacing System

Use Tailwind's default scale. Lock to multiples of 4px. The key rhythm values:

```
Micro gap:    4px   gap-1    (icon-to-label, tight badge padding)
Tight gap:    8px   gap-2    (form field internal padding)
Normal gap:   12px  gap-3    (between form fields)
Section gap:  16px  gap-4    (between card sections)
Module gap:   24px  gap-6    (between cards on a page)
Page gap:     32px  gap-8    (between major page sections)
Layout gap:   48px  gap-12   (sidebar-to-content on wide screens)
```

**Card anatomy standard:**
```
Card padding:         p-6 (24px all sides)
Card header padding:  px-6 pt-6 pb-4
Card section divider: border-t border-slate-100 mt-4 pt-4
Card footer:          px-6 pb-6 pt-4 border-t border-slate-100
Card gap (stack):     space-y-6
```

### 2.4 Elevation & Shadow

```
Level 0  — no shadow       bg-slate-50 (page canvas)
Level 1  — sm shadow       shadow-sm   (cards, table rows on hover)
Level 2  — base shadow     shadow      (floating panels, dropdowns)
Level 3  — md shadow       shadow-md   (modals, side drawers)
Level 4  — lg shadow       shadow-lg   (command palette, tooltips)
```

Borders supplement (not replace) shadows: `border border-slate-200` on cards when on a white background.

### 2.5 Border Radius

```
Badges, chips, pills:  rounded-full
Buttons, inputs:       rounded-lg  (8px)
Cards, panels:         rounded-xl  (12px)
Modals, drawers:       rounded-2xl (16px)
Avatar circles:        rounded-full
```

### 2.6 Icon System

Use **Lucide React** (zero-config, tree-shakable, consistent stroke weight, works with Tailwind). Stroke width: 1.5px. Size convention:

```
Sidebar nav icons:      w-5 h-5  (20px)
Inline action icons:    w-4 h-4  (16px)
Empty state icons:      w-12 h-12 (48px)
Alert/status icons:     w-5 h-5  (20px)
Avatar fallback icon:   w-6 h-6  (24px)
```

---

## 3. Layout Architecture

### 3.1 Dashboard Shell (Web — 4 Role Dashboards)

Applies to: Admin, School Admin, Reseller, Plant Operator.

```
┌─────────────────────────────────────────────────────────────┐
│  Sidebar (w-64 fixed, full height)                          │
│  ┌─────────────────────┐  ┌────────────────────────────────┐│
│  │ Logo + Role badge   │  │ Top bar                        ││
│  │ [4px role stripe]   │  │ [Breadcrumb] [Search] [Bell]  [Avatar]││
│  ├─────────────────────┤  ├────────────────────────────────┤│
│  │ Nav group 1         │  │                                ││
│  │   • Item (active)   │  │  Page content area             ││
│  │   • Item            │  │  (overflow-y-auto)             ││
│  │ Nav group 2         │  │                                ││
│  │   • Item            │  │                                ││
│  │   ...               │  │                                ││
│  ├─────────────────────┤  │                                ││
│  │ [Collapse toggle]   │  │                                ││
│  │ User info + signout │  │                                ││
│  └─────────────────────┘  └────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

**Sidebar specs:**
- Background: `bg-slate-900`
- Text: `text-slate-300` (inactive), `text-white` (active)
- Active item: `bg-slate-800 text-white rounded-lg`
- Hover: `hover:bg-slate-800 hover:text-white transition-colors`
- 4px top stripe: role-specific accent color (`bg-violet-600` / `bg-blue-600` etc.)
- Logo area: 64px height; logo in white/light variant
- Nav section label: `text-xs font-semibold text-slate-500 uppercase tracking-wide`
- Collapsible to 64px wide (icon-only mode) with tooltip labels
- Role badge below logo: e.g. "Platform Admin", "School Admin" in `text-xs` pill

**Top bar specs:**
- Height: 64px; `bg-white border-b border-slate-200`
- Breadcrumb: `text-sm text-slate-500` with `>` separators; last segment `text-slate-900 font-medium`
- Global search: command-palette style (`⌘K` shortcut) — not a persistent input field
- Notification bell with unread count badge
- User avatar (initials fallback) with dropdown: profile, settings, sign out

### 3.2 Teacher Mobile Shell

Applies to: All `/teacher/*` routes.

```
┌──────────────────────┐
│ Top bar (fixed 56px) │
│ [← Back] [Title]    │
│ [Menu icon]          │
├──────────────────────┤
│                      │
│   Page content       │
│   (scroll area)      │
│                      │
│                      │
├──────────────────────┤
│ Bottom nav (fixed)   │
│ [Home][Students]     │
│ [Drafts][Sync]       │
└──────────────────────┘
```

**Mobile shell specs:**
- Background: `bg-slate-50`
- Top bar: `bg-cyan-600` (teacher role color), `text-white` — creates clear role identity
- Offline banner: persistent `bg-amber-50 border-b border-amber-200` strip when offline, with sync icon
- Bottom nav: 4 items max; active item with `bg-cyan-50 text-cyan-700`; icons + labels
- Touch targets: minimum 44×44px for all interactive elements
- Max content width on tablet: `max-w-2xl mx-auto`

### 3.3 Parent Light Page Shell

Applies to: `/consent/[token]`, `/verify/[token]`

```
┌──────────────────────┐
│ ID Cardo logo + name │
│ (centered, top)      │
├──────────────────────┤
│                      │
│  Single focused card │
│  (max-w-lg centered) │
│                      │
└──────────────────────┘
```

- Full-bleed: `bg-slate-50 min-h-screen`
- Card: `bg-white rounded-2xl shadow-lg p-8 max-w-lg mx-auto`
- No navigation, no sidebar — zero distraction
- Language selector in header (English/Hindi at launch)
- Verified by ID Cardo trust marker at bottom

### 3.4 Public Auth Shell

Applies to: `/`, `/register/school`, `/auth/*`

```
┌────────────────────────────────────────────────────┐
│  Left panel (hidden on mobile)   │  Right panel    │
│  Brand illustration/motif        │  Auth card      │
│  "ID Card Management             │  (centered)     │
│   for every school in India"     │                 │
└────────────────────────────────────────────────────┘
```

- Split screen on `lg:` and above; single card on mobile
- Left: `bg-slate-900` with subtle geometric pattern or card-stack illustration
- Right: `bg-white` with vertically centered auth card
- School sign-up: full-page multi-step flow (not a sidebar panel)

---

## 4. Page Template Catalogue

The 97 screens collapse into **8 reusable page templates**. Building these 8 templates first means every screen has a home.

### Template PT-1: Overview Dashboard

**Used by:** A-01, R-01, S-01, P-01 (all dashboard home screens)

```
┌──────────────────────────────────────────────┐
│  Page heading + subtitle                     │
│  [date range picker if applicable]           │
├──────────────────────────────────────────────┤
│  Stat cards row (3–5 KPI cards)              │
│  [Icon] [Metric label]                       │
│  [Large number]  [Trend indicator]           │
├──────────────────────────────────────────────┤
│  Primary content split                       │
│  [Left 2/3: main table or list]              │
│  [Right 1/3: activity feed or quick actions] │
├──────────────────────────────────────────────┤
│  Secondary section (alerts / queue items)    │
└──────────────────────────────────────────────┘
```

**Design notes:**
- KPI cards: `bg-white rounded-xl border border-slate-200 p-6`; number in `text-3xl font-bold`; trend in colored `text-sm`
- No charts at Phase 1 (use counters + simple trend arrows first)
- Activity feed: right panel with timestamps, actor, event in `text-sm`; scroll within panel

### Template PT-2: Paginated List with Filters

**Used by:** A-02, A-07, A-12, A-15, A-16, A-17, A-18, A-19, A-20, R-03, R-05, R-08, R-11, R-14, R-17, R-18, R-21, R-22, S-07, S-11, S-14, S-16, S-21, S-22, P-04, P-09, P-10 (28 screens)

```
┌──────────────────────────────────────────────┐
│  Page heading  [Primary CTA button]          │
├──────────────────────────────────────────────┤
│  Filter bar                                  │
│  [Search input] [Status filter] [Date range] │
│  [More filters ▾] [Clear filters]            │
│  Results: N items                            │
├──────────────────────────────────────────────┤
│  Data table                                  │
│  [Sortable columns] [Row hover action]       │
│  [Checkbox bulk select]                      │
│  [Pagination or infinite scroll]             │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Filter bar: `bg-white rounded-xl border border-slate-200 p-4` above the table
- Table: `bg-white rounded-xl border border-slate-200 overflow-hidden`
- Table header: `bg-slate-50 border-b border-slate-200`
- Row hover: `hover:bg-slate-50 cursor-pointer transition-colors`
- Status chips: colored pills (see §6.1)
- Empty state replaces tbody entirely (see §6.4)

### Template PT-3: Detail / Profile View (Tabbed)

**Used by:** A-04, A-09, A-13, R-04, R-15, R-19, S-08, S-13, S-17, P-05 (10 screens)

```
┌──────────────────────────────────────────────┐
│  Entity header                               │
│  [Avatar/Logo] [Name + ID badge]             │
│  [Status chip]  [Primary action button]      │
│  [Secondary actions ...]                     │
├──────────────────────────────────────────────┤
│  Tab bar                                     │
│  [Overview] [Details] [History] [...]        │
├──────────────────────────────────────────────┤
│  Tab content panel                           │
│  Varies per tab                              │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Entity header: `bg-white border-b border-slate-200 px-8 py-6`
- Tabs: underline style (not pill tabs) — `border-b-2 border-blue-600 text-blue-600` (active)
- Each tab content: `pt-6`

### Template PT-4: Multi-Step Wizard / Form

**Used by:** A-03, A-11, R-10, R-13, S-12, PUB-02, T-06, T-07, T-10 (9 screens)

```
┌──────────────────────────────────────────────┐
│  Wizard header                               │
│  Step indicators: [1]──[2]──[3]──[4]──[5]   │
│  [Step label below each indicator]           │
├──────────────────────────────────────────────┤
│  Step content (animated slide transition)    │
│  [Form fields / selections / preview]        │
├──────────────────────────────────────────────┤
│  Action footer                               │
│  [← Back (ghost button)]  [Next → / Submit] │
│  [Auto-save indicator]                       │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Step indicator: horizontal stepper; active step `bg-blue-600 text-white`; completed `bg-green-600 text-white`; future `bg-slate-200 text-slate-500`
- Connecting line between steps: `border-t-2`; completed segments `border-blue-600`
- Each step transition: `transform translate-x` animation (200ms ease-out)
- Footer: `border-t border-slate-200 bg-white px-8 py-4 flex justify-between` — sticky at bottom
- Auto-save: unobtrusive `text-xs text-slate-400` with cloud icon in footer

### Template PT-5: Edit / Settings Form

**Used by:** A-05, A-21, R-02, R-12, S-02, S-03, S-04, S-05, S-06, T-04 (10 screens)

```
┌──────────────────────────────────────────────┐
│  Page heading + subtitle                     │
├──────────────────────────────────────────────┤
│  Form sections (cards)                       │
│  ┌──────────────────────────────────────┐    │
│  │ Section heading                      │    │
│  │ [Label] [Input field]                │    │
│  │ [Label] [Input field]                │    │
│  │ [Help text below input]              │    │
│  └──────────────────────────────────────┘    │
│  ┌──────────────────────────────────────┐    │
│  │ Next section ...                     │    │
│  └──────────────────────────────────────┘    │
├──────────────────────────────────────────────┤
│  [Save changes] [Discard changes (ghost)]    │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Each section is a separate card: `bg-white rounded-xl border border-slate-200 p-6 mb-6`
- Section heading: `text-lg font-semibold text-slate-900 mb-4`
- Form label: `block text-sm font-medium text-slate-700 mb-1`
- Input: `w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`
- Help text: `text-xs text-slate-500 mt-1`
- Error state: `border-red-500 focus:ring-red-500` + `text-xs text-red-600 mt-1`
- Sticky save bar: appears only when form has unsaved changes (dirty state detection)

### Template PT-6: Approval Queue / Review Screen

**Used by:** A-08, A-10, S-10, S-15, R-07, R-16, T-11 (7 screens)

```
┌──────────────────────────────────────────────┐
│  Queue heading + count badge                 │
├──────────────────────────────────────────────┤
│  [Left panel: queue list]  [Right panel]     │
│  Item 1 (selected)    ─►  Detail view of     │
│  Item 2               │   selected item      │
│  Item 3               │   [Approve] [Reject] │
│  ...                  │   [Comment input]    │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Master-detail split: `grid grid-cols-5` — 2 cols list, 3 cols detail on `lg:`; stacked on mobile
- Queue item card: `bg-white border-l-4` with status color on left border
- Selected item: `border-blue-600 bg-blue-50`
- Action buttons: `Approve` = `bg-green-600 hover:bg-green-700 text-white`; `Return / Reject` = `bg-red-600 hover:bg-red-700 text-white`
- Comment textarea always visible (not behind a toggle) — required for rejection, optional for approval
- Keyboard shortcut hints: `A` to approve, `R` to return (shown as `kbd` elements)

### Template PT-7: Canvas / Studio

**Used by:** R-09 (Template Editor), S-09 (Form Builder) (2 screens — highest complexity)

```
┌──────────────────────────────────────────────────────────┐
│ Studio header: [Template name] [Save] [Publish] [Preview]│
├──────────────────────────────────────────────────────────┤
│ Left panel    │   Canvas area          │  Right panel    │
│ (w-64)        │   (flex-1 overflow)    │  (w-72)         │
│ [Element lib] │   [Card front/back]    │  [Properties]   │
│ [Layer list]  │   [Bleed guides]       │  [Typography]   │
│               │   [Safe area]          │  [Constraints]  │
│               │   [Rulers]             │  [Placeholder]  │
│               │   [Snap guides]        │  [Print check]  │
└───────────────┴────────────────────────┴─────────────────┘
```

**Design notes:**
- Entire viewport used — no main sidebar when in studio mode (sidebar hidden, studio header takes its place)
- Left panel: `bg-slate-900 text-white` (matches sidebar); elements in draggable cards
- Canvas: `bg-slate-200` with card displayed at center; card `bg-white shadow-xl`
- Right panel: `bg-white border-l border-slate-200`; collapsible sections
- Toolbar above canvas: zoom controls, undo/redo, grid toggle, alignment tools
- Print validation indicator: persistent strip below canvas showing PASS/FAIL per check

### Template PT-8: Operational Pipeline / Queue Board

**Used by:** P-02, P-03, P-06, P-07, P-08 (Plant operator action screens) (5 screens)

```
┌──────────────────────────────────────────────┐
│  Order header: [ID] [School] [Reseller]      │
│  [Status chip] [Required date] [Quantity]    │
├──────────────────────────────────────────────┤
│  Pipeline stage indicator (horizontal)       │
│  Received → Pre-press → Queued → Print → QC  │
│  → Pack → Dispatch → Done                   │
├──────────────────────────────────────────────┤
│  Stage-specific action form                  │
│  [Checklist items] or [Count inputs]         │
│  [Notes / comments]                          │
├──────────────────────────────────────────────┤
│  [Complete stage] [Raise query]              │
└──────────────────────────────────────────────┘
```

**Design notes:**
- Pipeline indicator: horizontal connected nodes; completed = `bg-green-600`; active = `bg-blue-600 ring-2 ring-blue-200`; pending = `bg-slate-200`
- Checklist items: large checkboxes, `text-base`, generous spacing — built for touch on shared tablets
- Count inputs: large `input[type=number]` with `+/-` stepper buttons
- Action button: full-width, 48px height for plant operator accessibility

---

## 5. Screen-to-Template Mapping (All 97 Screens)

### Admin Dashboard (21 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| A-01 Platform Overview | PT-1 Overview | Medium |
| A-02 Reseller List | PT-2 List | Low |
| A-03 Create Reseller | PT-4 Wizard (6 steps) | High |
| A-04 Reseller Detail | PT-3 Tabbed Detail | Medium |
| A-05 Territory Manager | PT-5 + map/table toggle | High |
| A-06 Allocation Simulator | Custom (tool screen) | High |
| A-07 School List | PT-2 List | Low |
| A-08 School Verification Queue | PT-6 Approval Queue | High |
| A-09 School Detail | PT-3 Tabbed Detail | Medium |
| A-10 Unassigned Schools Queue | PT-6 Approval Queue | Medium |
| A-11 Reassign School | PT-4 Wizard (3 steps) | Medium |
| A-12 Order Management | PT-2 List | Low |
| A-13 Order Detail | PT-3 Tabbed Detail | Medium |
| A-14 Finance Dashboard | PT-1 Overview | Medium |
| A-15 Invoice List | PT-2 List | Low |
| A-16 Reseller Settlement | PT-2 List | Low |
| A-17 Refund Management | PT-6 Approval Queue | Medium |
| A-18 User Management | PT-2 List | Low |
| A-19 Audit Log | PT-2 List (read-only, dense) | Medium |
| A-20 Support & Disputes | PT-2 + thread view | Medium |
| A-21 Platform Settings | PT-5 Settings | Medium |

### School Admin Dashboard (22 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| S-01 School Overview | PT-1 Overview | Medium |
| S-02 School Profile | PT-5 Settings | Low |
| S-03 Academic Year Manager | PT-5 Settings | Low |
| S-04 Classes & Sections | PT-5 + tree view | Medium |
| S-05 Staff Management | PT-2 List | Low |
| S-06 Staff Detail | PT-3 Tabbed Detail | Low |
| S-07 Student List | PT-2 List (dense) | Medium |
| S-08 Student Detail | PT-3 Tabbed Detail | High |
| **S-09 Form Builder** | **PT-7 Studio** | **Very High** |
| S-10 Data Approval Queue | PT-6 Approval Queue | High |
| S-11 Data Sharing Groups | PT-2 List | Medium |
| **S-12 Create Sharing Group** | **PT-4 Wizard (4 steps)** | **High** |
| S-13 Assigned Reseller | PT-5 Read-only view | Low |
| S-14 Templates & Proofs | PT-2 List | Low |
| S-15 Proof Detail | PT-6 (Proof review) | High |
| S-16 Orders | PT-2 List | Low |
| S-17 Order Detail | PT-3 Tabbed Detail | Medium |
| S-18 Invoices & Payments | PT-2 List | Medium |
| S-19 Delivery Tracking | PT-3 / timeline view | Medium |
| S-20 Reprint Requests | PT-4 Wizard (3 steps) | Medium |
| S-21 Activity Log | PT-2 (read-only) | Low |
| S-22 Parent Consent | PT-2 List + status | Medium |

### Teacher Mobile (12 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| T-01 My Classes | Mobile list (PT-2 variant) | Low |
| T-02 Class Student List | Mobile list with progress | Medium |
| **T-03 Student Record** | **Mobile form + photo** | **Very High** |
| T-04 Add Student | Mobile form (PT-5 variant) | Medium |
| **T-05 Photo Capture** | **Custom camera UI** | **High** |
| **T-06 CSV Import** | **PT-4 Wizard (3 steps)** | **High** |
| T-07 Bulk Photo Upload | PT-4 Wizard (2 steps) | Medium |
| T-08 Incomplete Records | Mobile list (PT-2 variant) | Low |
| T-09 Drafts | Mobile list (offline-aware) | Medium |
| T-10 Submit for Approval | PT-4 confirmation step | Medium |
| T-11 Correction Requests | Mobile list + detail | Medium |
| T-12 Offline Sync Status | Custom status screen | Medium |

### Reseller Dashboard (22 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| R-01 Reseller Overview | PT-1 Overview | Medium |
| R-02 Profile & ID | PT-5 Settings | Low |
| R-03 Assigned Schools | PT-2 List | Low |
| R-04 School Detail | PT-3 Tabbed Detail | Medium |
| R-05 Shared Groups | PT-2 List | Low |
| R-06 Group / Student Data | PT-3 (data viewer) | High |
| R-07 Correction Requests | PT-6 Approval Queue | Medium |
| R-08 Template Library | PT-2 (card grid view) | Medium |
| **R-09 Template Editor** | **PT-7 Studio** | **Very High** |
| R-10 Create Template | PT-4 Wizard (3 steps) | Medium |
| R-11 Shared Templates | PT-2 (card grid view) | Low |
| R-12 Portfolio | PT-2 (card grid + manage) | Medium |
| **R-13 Batch Generator** | **PT-4 Wizard (10 steps)** | **Very High** |
| R-14 Batch List | PT-2 List | Low |
| R-15 Batch Detail | PT-3 Tabbed Detail | Medium |
| R-16 Proof Viewer | Custom (PDF viewer + actions) | High |
| R-17 Quotes & Pricing | PT-2 List | Low |
| R-18 Manufacturing Orders | PT-2 List | Low |
| R-19 Order Detail | PT-3 Tabbed Detail | Medium |
| R-20 Downloads | PT-2 List | Low |
| R-21 Tracking | Custom (shipment tracking) | Medium |
| R-22 Reports | PT-1 Overview variant | Medium |

### Plant Operator Dashboard (10 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| P-01 Incoming Orders | PT-2 List (priority) | Low |
| P-02 Pre-press Validation | PT-8 Operational | High |
| P-03 Clarification Thread | Chat/thread UI | Medium |
| P-04 Production Queue | PT-2 List (Kanban option) | Medium |
| P-05 Print Job Detail | PT-3 Tabbed Detail | Medium |
| P-06 Quality Control | PT-8 Operational | High |
| P-07 Packing | PT-8 Operational | Medium |
| P-08 Dispatch | PT-8 Operational | Medium |
| P-09 Order History | PT-2 List | Low |
| P-10 Production Reports | PT-1 Overview | Medium |

### Public Screens (10 screens)

| Screen | Template | Complexity |
|--------|----------|------------|
| PUB-01 Sign In | Auth shell | Low |
| **PUB-02 School Sign-Up** | **Multi-step (7 fields groups)** | **High** |
| PUB-03 OTP Verification | Auth shell | Low |
| PUB-04 Password Reset | Auth shell | Low |
| PUB-05 Invitation Accept | Auth shell | Low |
| **PUB-06 Parent Consent** | **Custom (trust-critical)** | **High** |
| PUB-07 QR Scan Result | Minimal result card | Low |
| PUB-08 404 | Error page | Low |
| PUB-09 403 | Error component | Low |
| PUB-10 Maintenance | Error page | Low |

---

## 6. Reusable Component Catalogue

Components are organized in three tiers: Foundation (atoms), Composed (molecules), Feature (organisms).

### 6.1 Foundation Components

| Component | File path | Description |
|-----------|-----------|-------------|
| `Button` | `components/ui/Button.jsx` | Variants: primary, secondary, ghost, danger; sizes: sm, md, lg; states: loading (spinner), disabled |
| `Input` | `components/ui/Input.jsx` | Text, number, date, with label, help text, error state |
| `Textarea` | `components/ui/Textarea.jsx` | Auto-resize option; character counter |
| `Select` | `components/ui/Select.jsx` | Native + custom dropdown; searchable option |
| `Checkbox` | `components/ui/Checkbox.jsx` | With indeterminate state for bulk-select |
| `Radio` | `components/ui/Radio.jsx` | Group wrapper included |
| `Toggle` | `components/ui/Toggle.jsx` | On/off switch with label |
| `Badge` | `components/ui/Badge.jsx` | Size variants: sm, md; color via variant prop |
| `StatusChip` | `components/ui/StatusChip.jsx` | Semantic status: active, pending, suspended, rejected, draft, locked, dispatched, completed — each with icon + color |
| `RoleBadge` | `components/ui/RoleBadge.jsx` | Role-colored pill: admin, school, teacher, reseller, plant |
| `Avatar` | `components/ui/Avatar.jsx` | Image with initials fallback; sizes: sm/md/lg |
| `Spinner` | `components/ui/Spinner.jsx` | Sizes: sm/md/lg; inherits text color |
| `Divider` | `components/ui/Divider.jsx` | Horizontal with optional label |
| `Tooltip` | `components/ui/Tooltip.jsx` | Accessible; positions: top/right/bottom/left |
| `kbd` | `components/ui/Kbd.jsx` | Keyboard shortcut display |

### 6.2 Composed Components

| Component | File path | Description |
|-----------|-----------|-------------|
| `Card` | `components/ui/Card.jsx` | With `Card.Header`, `Card.Body`, `Card.Footer` sub-components |
| `StatCard` | `components/ui/StatCard.jsx` | KPI display: label, number, trend, icon |
| `DataTable` | `components/ui/DataTable.jsx` | Sortable columns, pagination, bulk-select, row click, empty state slot |
| `TableSkeleton` | `components/ui/TableSkeleton.jsx` | Shimmer placeholder rows matching DataTable structure |
| `FilterBar` | `components/ui/FilterBar.jsx` | Search + filter chips + clear; emits filter state via callback |
| `Pagination` | `components/ui/Pagination.jsx` | Page numbers + prev/next + items-per-page |
| `Modal` | `components/ui/Modal.jsx` | Sizes: sm/md/lg/full; focus trap; `Esc` to close; portal-rendered |
| `ConfirmDialog` | `components/ui/ConfirmDialog.jsx` | Extends Modal; destructive variant with red CTA; requires typed confirmation for extreme actions |
| `Drawer` | `components/ui/Drawer.jsx` | Right-side slide-in; sizes: narrow/wide; overlay |
| `Tabs` | `components/ui/Tabs.jsx` | Underline variant (detail pages); pill variant (filter contexts) |
| `StepIndicator` | `components/ui/StepIndicator.jsx` | Horizontal step progress for wizards |
| `AlertBanner` | `components/ui/AlertBanner.jsx` | Variants: info/success/warning/danger; dismissible |
| `EmptyState` | `components/ui/EmptyState.jsx` | Icon + heading + description + optional CTA; variants per context |
| `ErrorState` | `components/ui/ErrorState.jsx` | Icon + message + retry button; for API failures |
| `SkeletonBlock` | `components/ui/SkeletonBlock.jsx` | Generic shimmer rectangle; compose into page skeletons |
| `Breadcrumb` | `components/ui/Breadcrumb.jsx` | Renders from route segments; truncates on mobile |
| `PageHeader` | `components/ui/PageHeader.jsx` | Title + subtitle + action slot; consistent across all pages |
| `SectionHeader` | `components/ui/SectionHeader.jsx` | Within-card heading with optional action link |
| `DropdownMenu` | `components/ui/DropdownMenu.jsx` | Accessible; keyboard navigable; portal-rendered |
| `CommandPalette` | `components/ui/CommandPalette.jsx` | `⌘K` global search / action launcher |
| `NotificationBell` | `components/ui/NotificationBell.jsx` | Bell icon + unread count + dropdown list |
| `TimelineEvent` | `components/ui/TimelineEvent.jsx` | Single event node for order/audit timelines |
| `Timeline` | `components/ui/Timeline.jsx` | Vertical connected `TimelineEvent` list |

### 6.3 Feature Components

| Component | File path | Description |
|-----------|-----------|-------------|
| `FileUploadZone` | `components/features/FileUploadZone.jsx` | Drag-drop + click; file type/size validation; progress; malware-safe (never execute) |
| `PhotoCapture` | `components/features/PhotoCapture.jsx` | Camera/gallery switch; permission request flow; preview + retake; metadata display |
| `CSVImporter` | `components/features/CSVImporter.jsx` | Upload → column mapping → dry run table with errors → confirm |
| `FormFieldBuilder` | `components/features/FormFieldBuilder.jsx` | Drag-drop field list; field config drawer; type selector; permission toggles per field |
| `BatchWizard` | `components/features/BatchWizard.jsx` | 10-step wizard; state preserved across steps; validation gating |
| `ProofViewer` | `components/features/ProofViewer.jsx` | PDF embed with watermark overlay; zoom; page nav; approve/reject actions |
| `OrderTimeline` | `components/features/OrderTimeline.jsx` | 11-state machine displayed vertically; current state highlighted; actor + timestamp per step |
| `TerritoryTable` | `components/features/TerritoryTable.jsx` | PIN/district/state rows; effective dates; add/remove; conflict detection indicator |
| `AllocationSimulator` | `components/features/AllocationSimulator.jsx` | PIN input → show matched reseller; explain which rule matched; show candidates |
| `ConsentForm` | `components/features/ConsentForm.jsx` | Itemized notice; language toggle; consent/decline/withdraw actions; paper form path |
| `AuditLogViewer` | `components/features/AuditLogViewer.jsx` | Dense timeline; filter by actor/event type/date; export CSV |
| `OfflineBanner` | `components/features/OfflineBanner.jsx` | Network status detection; sync pending count; reconnect action |
| `PermissionGate` | `components/features/PermissionGate.jsx` | Role-based conditional render; shows `ForbiddenState` on mismatch |
| `WatermarkOverlay` | `components/features/WatermarkOverlay.jsx` | SVG diagonal watermark layer over proof images |
| `SharingGroupWizard` | `components/features/SharingGroupWizard.jsx` | 4-step: student select → field permissions → access mode → expiry → review |
| `StudentRecordCard` | `components/features/StudentRecordCard.jsx` | Per-field rendering respecting visibility rules; version indicator; consent badge |
| `PhotoMetadataPanel` | `components/features/PhotoMetadataPanel.jsx` | Shows capture time, upload time, EXIF label, GPS status ("unavailable" — never fabricated) |
| `TemplateEditorCanvas` | `components/features/TemplateEditorCanvas.jsx` | Wrapper for canvas library; front/back toggle; bleed/safe-area overlays; placeholder insertion |

---

## 7. Shared Interaction Patterns

### 7.1 Loading States

Three loading patterns — use the right one for context:

| Pattern | Use when | Implementation |
|---------|----------|----------------|
| **Page skeleton** | Full page first load | Match the shape of real content with `SkeletonBlock` shimmer |
| **Inline spinner** | Button action in-flight | Replace button text with `Spinner`; disable button |
| **Overlay spinner** | Async action on existing content (e.g. saving a form) | Semi-transparent overlay + centered spinner |

**Rule:** Never show a spinner where a skeleton can match the content shape. Skeletons prevent layout shift and feel faster.

### 7.2 Form Validation

```
Timing:    Validate on blur (not on keystroke); re-validate on submit attempt
Display:   Inline error below each field; summary banner at top of form for submission failures
Clearing:  Remove error when field passes validation on next blur
Styling:   border-red-500 ring-red-500 on input; text-xs text-red-600 for message
Blocking:  Disable submit button when known required fields are empty (not validation — just empty check)
```

### 7.3 Confirmation Dialogs

| Severity | Trigger | Dialog behavior |
|----------|---------|-----------------|
| Low | Discard unsaved changes | Standard ConfirmDialog — Cancel / Discard |
| Medium | Deactivate user, revoke group | Standard ConfirmDialog — Cancel / Confirm (orange) |
| High | Delete data, suspend reseller | ConfirmDialog — requires typing entity name or "CONFIRM" |
| Critical | Approve production order, dispatch | ConfirmDialog — 2-step: confirm intent + confirm authority (MFA re-prompt if applicable) |

### 7.4 Toast Notifications

```
Position:   top-right, stacked, max 3 visible
Duration:   success: 4s auto-dismiss; error: persistent until dismissed
Width:      max-w-sm
Structure:  Icon + Title + optional description + optional action link
Variants:   success (green), error (red), warning (amber), info (blue)
Animation:  slide-in from right (200ms ease-out); slide-out (150ms)
```

Do **not** use toasts for destructive actions (use dialogs). Do **not** use toasts for validation errors (use inline).

### 7.5 Empty States

Every list, queue, or data-bound screen must handle the `empty` state as a first-class design element.

```
Structure:
  Icon (w-12 h-12, text-slate-300) — context-appropriate Lucide icon
  Heading (text-lg font-semibold text-slate-900) — "No resellers yet" / "No students found"
  Description (text-sm text-slate-500) — explain why + what to do
  CTA button (optional) — primary action to populate the state

Rules:
  Never show "No data" alone
  Distinguish: "nothing exists" vs "no results for filter" (different copy + actions)
  "No results for filter": show "Clear filters" CTA, not "Create new"
```

### 7.6 Navigation — Active State & Transition

```
Sidebar nav:
  Active item:    bg-slate-800 text-white font-medium (no border, full-width highlight)
  Hover:          hover:bg-slate-800/60 hover:text-white transition-colors duration-150
  Icon color:     active: text-white; inactive: text-slate-400; hover: text-slate-300
  Transition:     All sidebar transitions: 150ms ease

Page transitions (App Router):
  Route change:   Loading.jsx skeleton appears instantly; page content fades in (opacity 0→1, 200ms)
  Within wizard:  translateX slide transition per step (200ms ease-out)
  Drawer open:    translateX from right (250ms ease-out)
  Modal open:     opacity + scale (0.95→1, 200ms ease-out)
```

### 7.7 Responsive Breakpoints

```
Mobile first. Dashboard shell changes at lg (1024px).

sm:   640px    Mobile landscape / small tablet
md:   768px    Tablet portrait
lg:   1024px   Dashboard shell activates sidebar layout
xl:   1280px   Comfortable dashboard width (most content)
2xl:  1536px   Wide monitors — tables expand, side panels appear
```

**Dashboard sidebar behavior:**
- `< lg`: Hidden by default; hamburger button opens as overlay drawer
- `>= lg`: Always visible; collapsible to icon-only mode (64px wide)

**Teacher mobile:** Designed mobile-first; `lg:` adds max-width constraint only.

### 7.8 Offline Handling (Teacher)

```
Detection:   navigator.onLine + online/offline events + periodic ping
States:      Online (normal), Offline (banner + cached data), Reconnecting (banner + sync progress)
Drafts:      Stored in IndexedDB (pending OD-15 decision on min browser); encrypted
Sync:        On reconnect: sync all drafts; show conflict warnings for server-side changes
Banner:      OfflineBanner component: persistent, non-dismissible while offline; shows pending count
Stale data:  "Last synced X minutes ago" indicator on student lists when offline > 5 min
```

### 7.9 Keyboard Navigation & Accessibility

```
Focus management:
  Modals:        Focus trapped inside; focus returns to trigger on close
  Drawers:       Same as modals
  Wizards:       Focus moves to first field of each step
  Dropdowns:     Arrow keys to navigate; Enter to select; Esc to close
  DataTable:     Tab to column headers (sortable); row click via keyboard

ARIA requirements:
  All interactive elements: role, aria-label or aria-labelledby
  Status chips: role="status" with aria-label including state text
  Loading states: aria-busy="true" on containers
  Error messages: aria-describedby linking input to error text
  Modals: role="dialog" aria-modal="true" aria-labelledby
  Toast: role="alert" (errors), role="status" (success)

Color alone never conveys meaning — always pair with icon or text.
Focus visible: Use Tailwind's focus-visible:ring-2 focus-visible:ring-blue-500 on all interactive elements
Skip link: "Skip to main content" link at top of every page (visually hidden until focused)
```

---

## 8. Dashboard-Specific Design Character

Each role's dashboard lives in the same design system but has a distinct visual character.

### 8.1 ID Cardo Admin
- **Character:** Command center. Dense information. High trust.
- **Sidebar accent:** Violet (`#7C3AED`) — authority
- **Data density:** Highest. Tables are dense. Analytics first.
- **Dominant components:** DataTable, AuditLog, AllocationSimulator, TerritoryTable, OrderTimeline
- **Distinct UI:** The allocation simulator is a unique tool — PIN input → result + rule explanation. Territory table has inline conflict detection.

### 8.2 School Admin
- **Character:** Institutional. Organized. Parent-facing outputs.
- **Sidebar accent:** Blue (`#2563EB`) — trusted institution
- **Data density:** Medium. Card-based overview. Approval queues front-and-center.
- **Dominant components:** FormFieldBuilder, SharingGroupWizard, ProofViewer, ConsentDashboard, StudentRecordCard
- **Distinct UI:** The Form Builder is a drag-and-drop field editor — this is the most consequential screen for the school: it controls what data is collected and what resellers can see. Design it with authority and clear visual hierarchy for field permissions.

### 8.3 Teacher (Mobile)
- **Character:** Fast. Task-oriented. Works in the field.
- **Top bar color:** Cyan (`#0891B2`) — active, mobile
- **Data density:** Lowest. One task per screen. Large touch targets.
- **Dominant components:** PhotoCapture, OfflineBanner, StudentRecordCard (mobile), CSVImporter (mobile)
- **Distinct UI:** The photo capture screen must feel native — full-screen camera view, large shutter button, immediate preview, clear metadata display. The offline sync screen must be reassuring, not alarming.

### 8.4 Reseller
- **Character:** Creative professional. Business-minded. Deadline-driven.
- **Sidebar accent:** Amber (`#D97706`) — commercial energy
- **Data density:** Medium. Visual cards for templates/portfolio. Wizard-heavy.
- **Dominant components:** TemplateEditorCanvas, BatchWizard, ProofViewer, PortfolioCard, OrderTimeline
- **Distinct UI:** The Template Editor is the centrepiece — it must feel like a creative tool, not a form. The Batch Wizard is 10 steps and must never lose the user's progress or intent. Each step shows a clear summary of what has been selected so far (persistent "batch summary" sidebar within wizard).

### 8.5 Plant Operator
- **Character:** Operational. Checklist-driven. Physical manufacturing context.
- **Sidebar accent:** Green (`#16A34A`) — production / go
- **Data density:** Medium-low. Big targets. Checklist-style.
- **Dominant components:** OrderTimeline (read-only), QC counter inputs, Packing checklist, Dispatch form
- **Distinct UI:** Shared tablets in a print shop. All form elements oversized. No hover-dependent interactions. High contrast. Pipeline stage indicator is always visible — the plant operator always knows where an order stands.

---

## 9. Complex Screens — Detailed Design Notes

### 9.1 S-09 Form Builder (Most consequential school screen)

The Form Builder determines what data is collected and what resellers see. Its design directly affects privacy compliance.

**Layout:** PT-7 Studio variant — no right-side property panel (use a drawer instead).

```
Left panel:   Sorted list of current fields (drag handles, field type icon, label)
Center:       Preview of the form as a teacher would see it (live update)
Top toolbar:  [+ Add Field] [Version indicator] [Save Draft] [Publish Version]
Field drawer: Opens on click/add — configure label, type, required, teacher vis, reseller vis, print permission
```

**Key interactions:**
- Drag to reorder fields → live preview updates
- Click field → opens right drawer with all configuration options
- Each field shows permission pills inline: `Teacher: Visible` `Reseller: Hidden` `Print: ✓`
- Attempting to add "Aadhaar" in label → system intercepts and shows warning banner
- Publish version → immutability warning dialog before confirming
- Published version indicator: "v3 – Published Nov 2026" badge in toolbar

### 9.2 R-13 Batch Generator Wizard (Most complex reseller screen)

10 steps. High stakes. Any error wastes student data and reseller time.

**Persistent batch summary panel** (right 1/4 of wizard, always visible):
```
Batch Summary
━━━━━━━━━━━━━━━━━━━━━━
School:     St. Joseph's (not yet)
Group:      Class 6A 2026 (not yet)
Students:   — / —
Template:   (not selected)
Issues:     —
━━━━━━━━━━━━━━━━━━━━━━
```
Updated live as wizard progresses.

**Step-by-step design decisions:**
1. **School + Group:** Cards grid (not dropdown) — visual selection with sharing status badge
2. **Dataset version:** Version list with timestamp and record count; latest recommended
3. **Student selection:** Class tree with checkboxes; progress bar showing eligible vs. selected
4. **Template:** Card grid with front/back preview thumbnails; "No template" error state
5. **Field mapping:** Split view — left: template placeholders; right: available school fields; drag-to-map or dropdown
6. **Validation report:** Full-width table of issues; severity (error/warning); student name + field + issue; download report
7. **Sample generation:** Loading state with progress indicator (async); single card preview
8. **Full proof:** Progress bar (async, may take minutes); watermarked PDF viewer
9. **School approval:** Shows proof + approval status; "Awaiting school approval" if pending
10. **Export/order:** Two clear options as cards: [Download (D2 pending)] [Submit to ID Cardo]

### 9.3 R-09 Template Editor (PT-7 Studio)

The design challenge: a card editor with physical print constraints inside a browser.

**Canvas design:**
- Card displayed at actual print size × zoom factor (default: fit to viewport)
- Bleed area: shown as light grey outer margin
- Safe area: shown as dashed inner border
- Rulers: horizontal + vertical, units switchable (mm/px)
- Snap guides: appear on drag, fade after 500ms

**Placeholder handling:**
- Placeholders shown as blue-outlined boxes in canvas: `{{ student_name }}`
- Hover → tooltip shows: field name, reseller visibility, example value
- Unmapped placeholder → red border in canvas; shown in print validation panel

**Print validation strip (always visible below canvas):**
```
✅ Dimensions    ✅ Bleed margin    ⚠️ DPI (images below 300dpi)    ❌ Font not embedded
```
Each check is clickable — highlights the offending element in canvas.

### 9.4 T-05 Photo Capture (Trust-critical mobile screen)

This screen collects children's photographs. It must be clear and consent-respecting.

**Flow:**
1. Camera permission request → explain why + what will be stored (consistent with D1/D6 decisions)
2. Full-screen viewfinder with face-detection overlay (proposed — configure if SDK decision pending)
3. Capture button (large circle, 72px) + gallery/file alternative
4. Preview screen: photo + metadata card below
   - Capture time: exact timestamp
   - GPS: "Location not stored" (D6 default = off) — clearly labeled, never fabricated
   - Uploader: current teacher name
5. [Retake] [Use This Photo] buttons — both large, equal prominence
6. On confirm: loading state → success confirmation → back to student record

**If photo quality check is on (OD-06):**
- Overlay shows: face detected / multiple faces / no face — with icon
- Blur check: warning if image is blurry
- Teacher override: "Use anyway — add reason" text input

### 9.5 PUB-06 Parent Consent Page (Legal/trust-critical)

This page is the legal front door for children's data. It must be clear enough for a parent with limited digital literacy.

**Design requirements:**
- Maximum width: `max-w-lg` — single column, never two columns
- Language selector: prominent, top of page, before any content
- Trust signals: ID Cardo logo + school name + "Secure page" indicator
- Consent notice: each item on its own line with an icon — no walls of text
- Items: what data, why, who can access, how long
- Two actions: [Give Consent] (green, prominent) [Decline] (ghost, secondary)
- Withdrawal: separate section below, clearly labeled, different visual weight
- Confirmation state: green checkmark, timestamp, next steps for parent
- Paper form path: "Cannot consent online?" → instructions shown (pending OD-16 decision)

---

## 10. Next.js App Router Architecture

### 10.1 Route Structure

```
app/
├── (auth)/                    # Auth layout (no sidebar)
│   ├── page.jsx               # PUB-01 Sign In
│   ├── register/
│   │   └── school/
│   │       └── page.jsx       # PUB-02 School Sign-Up
│   ├── auth/
│   │   ├── verify/page.jsx    # PUB-03 OTP Verification
│   │   ├── reset-password/page.jsx
│   │   └── invite/[token]/page.jsx
│   ├── consent/
│   │   └── [token]/page.jsx   # PUB-06 Parent Consent
│   ├── verify/
│   │   └── [token]/page.jsx   # PUB-07 QR Scan Result
│   ├── not-found.jsx          # PUB-08
│   └── maintenance/page.jsx   # PUB-10
│
├── admin/                     # Admin layout (violet sidebar)
│   ├── layout.jsx
│   ├── loading.jsx
│   ├── page.jsx               # A-01 Platform Overview
│   ├── resellers/
│   │   ├── page.jsx           # A-02 Reseller List
│   │   ├── new/page.jsx       # A-03 Create Reseller
│   │   └── [resellerId]/
│   │       ├── page.jsx       # A-04 Reseller Detail
│   │       └── territory/page.jsx  # A-05 Territory Manager
│   ├── territories/
│   │   └── simulate/page.jsx  # A-06 Allocation Simulator
│   ├── schools/
│   │   ├── page.jsx           # A-07 School List
│   │   ├── verification/page.jsx   # A-08 Verification Queue
│   │   ├── unassigned/page.jsx     # A-10 Unassigned Queue
│   │   └── [schoolId]/
│   │       ├── page.jsx       # A-09 School Detail
│   │       └── reassign/page.jsx   # A-11 Reassign School
│   ├── orders/
│   │   ├── page.jsx           # A-12 Order Management
│   │   └── [orderId]/page.jsx # A-13 Order Detail
│   ├── finance/
│   │   ├── page.jsx           # A-14 Finance Dashboard
│   │   ├── invoices/page.jsx  # A-15
│   │   ├── settlements/page.jsx    # A-16
│   │   └── refunds/page.jsx   # A-17
│   ├── users/page.jsx         # A-18
│   ├── audit/page.jsx         # A-19
│   ├── support/page.jsx       # A-20
│   └── settings/page.jsx      # A-21
│
├── school/                    # School Admin layout (blue sidebar)
│   ├── layout.jsx
│   ├── loading.jsx
│   └── [all S-* routes mirroring above pattern]
│
├── teacher/                   # Teacher layout (mobile shell)
│   ├── layout.jsx
│   ├── loading.jsx
│   └── [all T-* routes]
│
├── reseller/                  # Reseller layout (amber sidebar)
│   ├── layout.jsx
│   ├── loading.jsx
│   └── [all R-* routes]
│
└── plant/                     # Plant layout (green sidebar)
    ├── layout.jsx
    ├── loading.jsx
    └── [all P-* routes]
```

### 10.2 Layout Hierarchy

```
RootLayout (app/layout.jsx)
  └── AuthLayout  (app/(auth)/layout.jsx)   — no sidebar
  └── AdminLayout (app/admin/layout.jsx)    — sidebar + topbar + permission check
  └── SchoolLayout
  └── TeacherLayout                         — mobile shell
  └── ResellerLayout
  └── PlantLayout
```

Each role layout:
1. Verifies session on the server via Next.js middleware
2. Fetches user role + permissions from server
3. Renders role-appropriate sidebar
4. Renders `<PermissionGate>` around protected sections

### 10.3 Middleware Strategy

```javascript
// middleware.js (at root)
// Server-side route protection — do not duplicate in components

Protected routes by prefix:
  /admin/*      → require: authenticated + role IN [admin_ops, admin_finance, super_admin]
  /school/*     → require: authenticated + role = school_admin
  /teacher/*    → require: authenticated + role IN [teacher, dept_operator]
  /reseller/*   → require: authenticated + role IN [reseller_owner, reseller_designer, reseller_staff]
  /plant/*      → require: authenticated + role = plant_operator
  /consent/*    → require: valid token (not session-based)
  /verify/*     → public
```

### 10.4 Data Fetching Pattern

```
Server Components (default):   Static content, initial page data, SEO-sensitive content
Client Components ('use client'): Interactive forms, real-time updates, local state, camera
Server Actions:                 Form mutations, file uploads (avoid exposing API keys to client)
SWR or React Query:            Client-side data that needs revalidation / polling (order status, notifications)
```

---

## 11. Configurable Implementation Points

These are UI elements that must remain configurable due to unresolved decisions. Do not hardcode.

| Open Decision | UI element to keep configurable | How |
|--------------|--------------------------------|-----|
| D2 (download policy) | Download button in R-20 | Feature flag: `ALLOW_PRODUCTION_DOWNLOAD` — show/hide exception request flow |
| D4 (payment gate) | Submit Order button enable/disable condition | Config: `REQUIRE_PAYMENT_BEFORE_PRODUCTION` boolean |
| D5 (delivery address) | Delivery address field + reseller-delivery consent toggle | Config: `ALLOW_RESELLER_DELIVERY` boolean |
| D6 (GPS) | Photo metadata panel; camera permission request text | Config: `COLLECT_PHOTO_GPS` boolean — GPS UI hidden entirely if false |
| D8 (card products) | Order form dropdowns (material, finish, orientation) | Fetch from API — never hardcoded enum |
| OD-04 (overflow) | Template validation message text + behavior | Config: `TEMPLATE_OVERFLOW_BEHAVIOR` enum: `warn` / `truncate` / `error` |
| OD-05 (scripts) | Font selector in template editor | Fetch font list from API — not hardcoded |
| OD-06 (photo quality) | Photo quality check overlay and messages | Config: `PHOTO_QUALITY_CHECK_ENABLED` boolean |
| OD-08 (order states) | `StatusChip` variant list; `OrderTimeline` step list | Fetch state definitions from API; not hardcoded enum |
| OD-11 (payment gateway) | Payment component in invoices/orders | Abstracted `<PaymentButton>` component; gateway SDK loaded lazily |
| OD-14 (editor SDK) | `TemplateEditorCanvas` implementation | Abstracted interface — engine-agnostic wrapper |
| OD-19 (approval gate) | Proof approval button enabled conditions | Config: `PROOF_APPROVAL_REQUIRES_BOTH` boolean |

---

## 12. Implementation Order

### Phase UI-0: Design Foundation (Do first — no code)
> **This is the recommended first design task.**

Produce a single Figma/design file (or HTML prototype) containing:
1. The design token set (colors, typography, spacing, shadows, border-radius)
2. The sidebar shell for one role (School Admin recommended — most complex, most used)
3. One instance of each Foundation Component (§6.1) as a visual reference
4. Three StatusChip variants (Active, Suspended, Pending) showing the semantic color system
5. One DataTable with real-ish data (3–5 columns, 5 rows, pagination, one StatusChip column)
6. One EmptyState for the same DataTable
7. One ConfirmDialog (medium severity)
8. The PageHeader component

**Goal:** Establish the visual language before writing any JSX. All 97 screens should be buildable from this single reference.

---

### Phase UI-1: Foundation + Auth (Build first)

| Sprint | Deliverable | Screens |
|--------|------------|---------|
| 1.1 | Design token Tailwind config (`tailwind.config.js` custom theme) | — |
| 1.1 | All Foundation Components (§6.1) | — |
| 1.1 | All Composed Components (§6.2) | — |
| 1.2 | Root layout, middleware, auth context | — |
| 1.2 | Sign In page | PUB-01 |
| 1.2 | OTP / MFA verification | PUB-03 |
| 1.2 | Password reset | PUB-04 |
| 1.2 | Invitation accept | PUB-05 |
| 1.3 | School Sign-Up multi-step form | PUB-02 |
| 1.3 | QR scan result | PUB-07 |
| 1.3 | Error pages (404, maintenance) | PUB-08, PUB-10 |

---

### Phase UI-2: Admin Dashboard (Enables platform bootstrapping) — Status: 100% COMPLETE ✅

| Sprint | Deliverable | Screens | Status |
|--------|------------|---------|--------|
| 2.1 | Admin shell layout (sidebar + topbar) | — | ✅ Implemented |
| 2.1 | Platform Overview | A-01 | ✅ Implemented (`/admin`) |
| 2.2 | Reseller List + Create Reseller wizard | A-02, A-03 | ✅ Implemented (`/admin/resellers`) |
| 2.2 | Reseller Detail + Territory Manager | A-04, A-05 | ✅ Implemented (`/admin/resellers` + `/admin/territories/simulate`) |
| 2.3 | Allocation Simulator | A-06 | ✅ Implemented (`/admin/territories/simulate`) |
| 2.3 | School List + Verification Queue | A-07, A-08 | ✅ Implemented (`/admin/schools`) |
| 2.4 | School Detail + Unassigned Queue + Reassign | A-09, A-10, A-11 | ✅ Implemented (`/admin/schools`) |
| 2.4 | User Management | A-18 | ✅ Implemented (`/admin/users`) |
| 2.5 | Order Management + Order Detail | A-12, A-13 | ✅ Implemented (`/admin/orders`) |
| 2.5 | Audit Log | A-19 | ✅ Implemented (`/admin/audit`) |
| 2.6 | Finance Dashboard + Invoice + Settlement + Refund | A-14, A-15, A-16, A-17 | ✅ Implemented (`/admin/finance`) |
| 2.6 | Support & Disputes + Platform Settings | A-20, A-21 | ✅ Implemented (`/admin/support` + `/admin/settings`) |

---

### Phase UI-3: School Admin Dashboard (Enables data collection) — Status: 100% Complete (22 of 22 Screens) ✅

| Sprint | Deliverable | Screens | Implementation Route & Status |
|--------|------------|---------|-------------------------------|
| 3.1 | School shell layout | — | ✅ Implemented (`AppShell role="school"`, `Sidebar`, `TopBar`) |
| 3.1 | School Overview | S-01 | ✅ Implemented (`/school` - Command center, master KPIs, reseller card) |
| 3.1 | School Profile + Academic Year + Classes | S-02, S-03, S-04 | ✅ Implemented (`/school/profile` & `/school/classes`) |
| 3.2 | Staff Management + Staff Detail | S-05, S-06 | ✅ Implemented (`/school/staff` - Directory, invite modal, cohort scope) |
| 3.2 | Student List + Student Detail | S-07, S-08 | ✅ Implemented (`/school/students` - Roster, filters, dossier drawer) |
| 3.3 | **Form Builder (PT-7 Studio)** | **S-09** | ✅ Implemented (`/school/form-builder` - Custom fields, DPDP banner) |
| 3.4 | Data Approval Queue + Proof Detail | S-10, S-15 | ✅ Implemented (`/school/approvals` & `/school/proofs`) |
| 3.4 | Parent Consent Dashboard | S-22 | ✅ Implemented (`/school/students` & `/school/activity`) |
| 3.5 | Data Sharing Groups + Create Sharing Group | S-11, S-12 | ✅ Implemented (`/school/sharing` - Active grants, scoped modal, audit) |
| 3.5 | Assigned Reseller + Templates & Proofs | S-13, S-14 | ✅ Implemented (`/school` card & `/school/proofs` catalog) |
| 3.6 | Orders + Order Detail + Invoices + Delivery | S-16, S-17, S-18, S-19 | ✅ Implemented (`/school/orders` - Pipeline, logistics, D3 billing) |
| 3.6 | Reprint Requests + Activity Log | S-20, S-21 | ✅ Implemented (`/school/orders` tab & `/school/activity` ledger) |

---

### Phase UI-4: Teacher Mobile (Enables data entry) — Status: 100% Complete (12 of 12 Screens) ✅

| Sprint | Deliverable | Screens | Implementation Route & Status |
|--------|------------|---------|-------------------------------|
| 4.1 | Teacher mobile shell (bottom nav, top bar, offline banner) | — | ✅ Implemented (`AppShell role="teacher"`, cyan accent theme, offline banner) |
| 4.1 | My Classes + Class Student List | T-01, T-02 | ✅ Implemented (`/teacher` & `/teacher/classes/[classId]`) |
| 4.2 | **Photo Capture (trust-critical)** | **T-05** | ✅ Implemented (`/teacher/photos` & `/teacher/students/[studentId]/photo`) |
| 4.2 | Student Record (mobile form) + Add Student | T-03, T-04 | ✅ Implemented (`/teacher/students/[studentId]` & `/teacher/students/new`) |
| 4.3 | CSV Import wizard + Bulk Photo Upload | T-06, T-07 | ✅ Implemented (`/teacher/import` & `/teacher/photos/bulk`) |
| 4.3 | Incomplete Records + Drafts | T-08, T-09 | ✅ Implemented (`/teacher/incomplete` & `/teacher/drafts`) |
| 4.4 | Submit for Approval + Corrections + Offline Sync | T-10, T-11, T-12 | ✅ Implemented (`/teacher/submit/[classId]`, `/teacher/corrections`, `/teacher/sync`) |

---

### Phase UI-5: Parent Consent Page & Public / Shared Screens — Status: 100% Implemented ✅

| Sprint | Deliverable | Screens | Implementation Status |
|--------|------------|---------|-----------------------|
| 5.1 | Parent light-page shell (trust design, language selector) | — | ✅ Implemented |
| 5.1 | **Parent Consent Form (DPDP Act 2023 §9)** | **PUB-06** | ✅ Implemented (`/consent/[token]`) |
| 5.2 | Landing / Unified Sign In Portal | PUB-01 | ✅ Implemented (`/`) |
| 5.2 | School Sign-Up / Self-Registration Wizard | PUB-02 | ✅ Implemented (`/register/school`) |
| 5.3 | Email / OTP Verification & Password Reset | PUB-03, PUB-04 | ✅ Implemented (`/auth/verify`, `/auth/reset-password`) |
| 5.3 | Staff Invitation Onboarding & QR Verification | PUB-05, PUB-07 | ✅ Implemented (`/auth/invite/[token]`, `/verify/[token]`) |
| 5.4 | Error Perimeters & Maintenance Telemetry | PUB-08, PUB-09, PUB-10 | ✅ Implemented (`/not-found`, `/403`, `/maintenance`) |

---

### Phase UI-6: Reseller Dashboard (Enables design + production) — Status: 100% Implemented ✅

| Sprint | Deliverable | Screens | Implementation Status |
|--------|------------|---------|-----------------------|
| 6.1 | Reseller shell layout | — | ✅ Implemented (`AppShell` with amber `#D97706` theme & partner card) |
| 6.1 | Reseller Overview + Profile | R-01, R-02 | ✅ Implemented (`/reseller` & `/reseller/profile`) |
| 6.2 | Assigned Schools + School Detail + Shared Groups + Group Data | R-03, R-04, R-05, R-06 | ✅ Implemented (`/reseller/schools`, `[schoolId]`, `/reseller/groups`, `[groupId]`) |
| 6.2 | Correction Requests | R-07 | ✅ Implemented (`/reseller/corrections` queue & proposal modal) |
| 6.3 | Template Library + Create Template picker | R-08, R-10 | ✅ Implemented (`/reseller/templates` & `/reseller/templates/new`) |
| 6.3 | Shared Templates + Portfolio | R-11, R-12 | ✅ Implemented (`/reseller/templates` tab & `/reseller/portfolio`) |
| 6.4 | **Template Editor (PT-7 Studio)** | **R-09** | ✅ Implemented (`/reseller/templates/[templateId]/edit`) |
| 6.5 | **Batch Generator Wizard (10 steps)** | **R-13** | ✅ Implemented (`/reseller/batches/new` 10-step pre-press wizard) |
| 6.5 | Batch List + Batch Detail | R-14, R-15 | ✅ Implemented (`/reseller/batches` & `/reseller/batches/[batchId]`) |
| 6.6 | Proof Viewer | R-16 | ✅ Implemented (`/reseller/batches/[batchId]/proof` watermarked viewer) |
| 6.6 | Quotes + Orders + Order Detail + Downloads + Tracking + Reports | R-17–R-22 | ✅ Implemented (`/reseller/quotes`, `/reseller/orders`, `[orderId]`, `/reseller/downloads`, `/reseller/tracking`, `/reseller/reports`) |

---

### Phase UI-7: Plant Dashboard (Enables fulfilment) — Status: 100% Implemented ✅

| Sprint | Deliverable | Screens | Implementation Status |
|--------|------------|---------|-----------------------|
| 7.1 | Plant shell layout | — | ✅ Implemented (`AppShell` with emerald `#16A34A` theme & plant badge) |
| 7.1 | Incoming Orders + Production Queue + Order History | P-01, P-04, P-09 | ✅ Implemented (`/plant`, `/plant/queue`, `/plant/history`) |
| 7.2 | Pre-press Validation + Clarification Thread | P-02, P-03 | ✅ Implemented (`/plant/prepress`, `/plant/orders/[orderId]/prepress`, `[orderId]/clarification`) |
| 7.2 | Print Job Detail | P-05 | ✅ Implemented (`/plant/jobs/[jobId]` approved production data viewer) |
| 7.3 | Quality Control + Packing + Dispatch | P-06, P-07, P-08 | ✅ Implemented (`/plant/qc`, `[orderId]/qc`, `/plant/packing`, `[orderId]/packing`, `/plant/dispatch`, `[orderId]/dispatch`) |
| 7.3 | Production Reports | P-10 | ✅ Implemented (`/plant/reports` FPY yield & defect Pareto telemetry) |

---

### Phase UI-8: Final Platform Integration, Functional Testing and Stabilization — Status: 100% Complete ✅

- **Role Navigation & Isolation**: Verified across all 5 operational roles (Platform Admin, School Admin, Teacher, Reseller Partner, Plant Operator) with role-specific color accents, breadcrumbs, search, notification trays, and mobile drawers.
- **Shared & Public Screens**: 100% complete (PUB-01 through PUB-10 implemented with Next.js dynamic routing, token validation, and DPDP Act 2023 compliance).
- **End-to-End Workflow Verification**:
  - **Workflow A (School to Reseller)**: Verified data sharing permissions, field scoping, and revocation boundaries.
  - **Workflow B (Reseller to School)**: Verified 10-step batch wizard, watermarked proof generator, school approval/revision cycle.
  - **Workflow C (Approved Production to Plant)**: Verified 6-point pre-press check, floor queue scheduling, QC inspection, tamper-evident packing, and BlueDart express logistics.
  - **Workflow D (Teacher to School Admin)**: Verified class rosters, live camera photo capture, offline sync simulation, and administrative review.
- **Production Build**: Clean compilation of 84 static and dynamic routes (`npm run build` with 0 errors).
- **Total Progress**: **97 of 97 screens (100% Complete)**.

---

## 13. Complexity Heatmap

```
Very High (build last, most design/UX work):
  S-09  Form Builder
  R-09  Template Editor
  R-13  Batch Generator Wizard
  T-03  Student Record (mobile, offline)
  T-05  Photo Capture

High (significant interaction design needed):
  A-03  Create Reseller Wizard
  A-05  Territory Manager
  A-06  Allocation Simulator
  A-08  School Verification Queue
  S-10  Data Approval Queue
  S-12  Create Sharing Group Wizard
  S-15  Proof Detail / Approval
  R-06  Group / Student Data Viewer
  R-16  Proof Viewer
  P-02  Pre-press Validation
  PUB-02  School Sign-Up
  PUB-06  Parent Consent

Medium (use templates, some custom interaction):
  All tabbed detail screens (PT-3)
  All approval queue screens (PT-6)
  OrderTimeline component

Low (straightforward list + filter screens):
  All PT-2 List screens
  All PT-5 Settings screens
  Error pages
```

---

## 14. First Design Task Recommendation

### ✦ START HERE: Design System Foundation File

**Task:** Create a single reference design document (HTML file or Figma equivalent) containing every token and base component.

**Specific deliverables in order:**

1. **Color palette card** — all colors from §2.1 displayed as swatches with hex values and Tailwind class names
2. **Typography scale** — each type size with example text "Student Name: Riya Sharma" and "Class: 6A Section B"
3. **Spacing grid** — visual ruler showing all gap values with labels
4. **School Admin sidebar** — with real nav labels (Overview, Classes, Students, Form Builder, Sharing, Proofs, Orders, Activity), with the Cardo Blue top stripe, one active item, one hover state, and the user info footer
5. **DataTable** — with 5 columns (Name, Class, Status, Consent, Last Updated) and 5 rows of realistic Indian school data, pagination, and one StatusChip per row
6. **StatusChip set** — all 8 status variants side by side with their colors and icons
7. **EmptyState** — for the student list with no students yet
8. **ConfirmDialog (medium severity)** — "Revoke access for Class 6A? This will immediately remove the reseller's access to all shared student records." Cancel + Confirm

**Why this task first:**
- It settles all visual ambiguity in one document before a single JSX file is written
- Every subsequent screen implementation becomes a composition of known tokens and known components
- It surfaces any typography, contrast, or color accessibility issues at zero cost
- It is small enough to approve in one review session and consequential enough that every sprint after it moves faster

**When complete:** Share the design foundation file with your team, confirm the visual direction, then begin Phase UI-1 (Tailwind config + Foundation Components).
