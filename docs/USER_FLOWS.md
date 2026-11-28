# ID Cardo – User Flows

> **Source:** Derived strictly from both PDF documents.  
> **Notation:** `Actor → action → outcome`. Branches shown where explicitly documented.  
> **Legend:** ✅ Confirmed · 🔶 Proposed default · ❓ Unresolved — see OPEN_DECISIONS.md

---

## Flow 1 — Reseller Creation & Territory Setup ✅

```
ID Cardo Admin
  → Opens Reseller Management → "Create Reseller"
  → Enters: business name, owner, contacts, address, KYC, GSTIN, bank details, signed agreement, data processing terms
  → System generates permanent unique Reseller ID (e.g. ICR-RS-000001) — cannot be changed or reused
  → Second admin reviews and approves (separation of duties — one person cannot create AND approve alone)
  
  [Approve]
    → Status: Active
    → Admin assigns territories: PIN codes / districts / states / national (with effective dates)
    → System validates: no two primary resellers for the same area + date range
    → Territory saved; existing school assignments are NOT affected

  [Reject]
    → Status: Deactivated; ID still issued and reserved (never reused)
```

**Exception paths:**
- Admin simulates territory change before publishing → impact preview shown
- Reseller requests territory change → submitted to ID Cardo for approval
- Reseller suspended → new assignments blocked; all data grants revoked immediately; operations reassigns schools; each open order decided (continue / transfer / cancel)

---

## Flow 2 — School Registration & Auto-Allocation ✅

```
School (Principal)
  → Navigates to public site → "School Sign Up"
  → Submits onboarding form:
      name, UDISE+ code, full address (state, district, city, PIN), 
      official contacts, principal details, proof of institution, 
      logo, student count, classes, branding requirements, 
      signed data terms
  → System checks for duplicates (UDISE+ code + phone + email + address)

  [Duplicate detected]
    → Block submission; show error; prompt to contact ID Cardo
  
  [No duplicate]
    → Status: Registered → Under Verification
    → School receives confirmation email/SMS
    
ID Cardo Admin (Operations)
  → Reviews submission in School Verification Queue
  → Checks documents and details
  
  [Approve]
    → Status: Active
    → System runs allocation (deterministic, explainable):
        1. Exact PIN code match → assign primary reseller for that PIN
        2. District/city match → fallback
        3. State match → if enabled by ID Cardo
        4. National/special territory → only if explicitly configured
        5. No match → school enters Unassigned Queue
    → Each allocation run stores: inputs, rule version, candidates, outcome
    → School notified of activation and assigned reseller (business name + ID + approved contacts)
    
  [Reject]
    → Status: Rejected; reason sent to school

  [More Information Needed]
    → Status: More Info Needed; request details sent to school

Admin (manual queue)
  → Reviews unassigned schools
  → Manually assigns to a reseller; records reason and actor
```

---

## Flow 3 — School Internal Setup ✅

```
School Admin
  → Creates Academic Year(s) (e.g. "2026–27")
  → Creates Classes and Sections (e.g. "Class 6", "Section A")
  → Invites Teachers / Department Operators:
      enters email/phone → system sends invitation with expiry
      assigns only the classes/sections they need
  
Teacher
  → Receives invitation link
  → Accepts invitation → sets up account (OTP auth)
  → Can only see assigned classes

School Admin
  → Annual review: revisit all staff access; remove or renew
  → Can pause/deactivate any user at any time (sessions end immediately)
```

---

## Flow 4 — Dynamic Form Builder ✅

```
School Admin
  → Opens Form Builder (Google Forms-like interface)
  → Adds fields with (+) control:
      - Choose field type: short text / long text / date / number / 
                           dropdown / checkbox / yes/no / photo
      - Configure: label, required/optional, validation, purpose
      - Set per-field access:
          Teacher visibility: visible / hidden
          Reseller visibility: hidden / view only / view+edit
          Print permission: allowed / not allowed
  → Saves form version (forms are versioned; published versions immutable)
  → Note: Aadhaar number field type is blocked by the system
```

---

## Flow 5 — Student Data Entry & Approval ✅

```
Teacher
  → Opens My Classes → selects class → opens student
  
  [Manual entry]
    → Fills form fields → saves as Draft
  
  [CSV/Excel import]
    → Uploads file → maps columns to fields
    → System runs dry run: shows row-level errors, duplicates, missing required fields
    → Teacher reviews → confirms import → records created as Draft
  
  [Camera capture]
    → Opens student → taps Capture Photo
    → App requests camera permission (and location if D6 is kept — proposed OFF)
    → Photo preview shown; metadata confirmation displayed
    → Photo saved against student's unique record ID
    → Capture time recorded; upload time recorded separately
  
  [Gallery/file upload]
    → Select from gallery or computer
    → Upload time and uploader recorded
    → Original EXIF preserved and labeled as "original photo metadata"
    → GPS: shown as "Location unavailable" if not present — never fabricated
  
  [Bulk photo upload]
    → Upload multiple photos
    → System matches each photo to student by admission number or configured key
    → Unmatched photos flagged for teacher review
  
  [Offline capture]
    → Teacher captures/enters data without network
    → Draft encrypted on device
    → On reconnect: drafts sync; conflicts surfaced with warnings
    → Local drafts deleted after successful sync
  
Teacher
  → Reviews Incomplete Records screen → completes missing fields/photos
  → Opens Submit for Approval → reviews class summary → confirms → submits

School Admin
  → Sees class appear in Data Approval Queue
  → Reviews records; checks required fields, photos, consent status
  
  [Approve]
    → Record status: Approved → Locked in Dataset
    → Dataset version created/snapshotted
  
  [Return for Correction]
    → Record status: Returned for Correction
    → Teacher sees class in Correction Requests with feedback
    → Teacher corrects and resubmits
```

---

## Flow 6 — Parent Consent ✅ (v2 Spec)

```
School Admin
  → Triggers consent notice for a student (or batch of students)
  → System sends notice to parent/guardian via preferred channel (SMS / WhatsApp / email)
  → Notice is itemized: purpose, fields collected, who can access, duration
  → Notice sent in English or parent's configured language

Parent / Guardian
  → Opens consent page (via link in notice) — light mobile web page, no app install
  → Verifies identity as identifiable adult
  → Reviews itemized notice
  
  [Consents]
    → Consent recorded: purpose, notice version, method (digital/paper), timestamp
    → Student record status progresses: Consent Pending → Approved (after school also approves)
  
  [Declines / no response]
    → No-consent path: student record cannot enter a dataset shared with resellers
    → School Admin notified; paper form path available as alternative
  
  [Later withdraws consent]
    → Parent submits withdrawal request on consent page or via paper
    → Reseller access to that student's data revoked immediately
    → School Admin notified; order implications must be handled manually
```

---

## Flow 7 — Data Sharing & Group Creation ✅

```
School Admin
  → Opens Data Sharing → "Create Group"
  → Names the group (e.g. "Class 6A – ID Card Batch 2026")
  → Selects: classes, sections, or individual students
  → Confirms the assigned reseller (school has one primary reseller)
  → Sets per-field access mode:
      Hidden → reseller cannot see this field at all
      View only → reseller can see but not change
      View + edit → reseller can PROPOSE a change (requires school approval before any source change)
      Print allowed / Do not print → whether field appears on the physical card
  → Sets expiry date and access mode for the group (Preview / Design / Correction / Production)
  → 🔶 System generates named, expiring access grant (with MFA requirement for reseller)
  → Sharing group activated; reseller notified

Reseller
  → Receives notification of new shared group
  → Opens group (MFA challenge)
  → Can only see fields marked View or View+edit — hidden fields are absent from screen, API, exports
  → Actions limited to what the group's mode allows

School Admin
  → Can at any time:
      - Revoke group access → takes effect immediately for all new access + new download links
      - Rotate credentials / change expiry
      - Change field permissions (creates new version of the grant)
  → All access events logged: views, downloads, edits, exports, permission changes
```

---

## Flow 8 — Reseller Correction Request ✅

```
Reseller
  → Sees student record with incorrect data (in a group with Correction mode)
  → Submits correction request: proposes new value with reason
  → Source data is NOT changed
  → School Admin receives notification

School Admin
  → Reviews correction request in Data Approval Queue
  
  [Approve]
    → School Admin applies the change
    → Record version incremented; history preserved
    → Reseller sees updated value
  
  [Reject]
    → Original data unchanged
    → Reseller notified with reason
```

---

## Flow 9 — Template Creation (Reseller) ✅

```
Reseller
  → Opens Template Library → "Create Template"
  → Chooses source:
      a) Built-in template → customize
      b) Upload design file (formats TBD — see OPEN_DECISIONS)
      c) Start from blank canvas
  → Template Editor opens:
      - Configure: front canvas, back canvas, card dimensions, bleed, safe areas
      - Add elements: text, shapes, school logo placeholder, background, photo frame, QR/barcode
      - Insert dynamic placeholders: {{student_name}}, {{class}}, {{admission_no}}, custom fields
      - Use drag-and-drop, layers, alignment guides, snapping, zoom, undo/redo
      - Set text: font, size, weight, alignment, color, line spacing
      - Set image: crop, fit, position, frame, replace
  → Print validation runs:
      - Checks: overflow, minimum 300 dpi, embedded licensed fonts, CMYK output, Hindi/Indian script shaping
      - Flags overflow behavior for long names (behavior TBD — see OPEN_DECISIONS)
  → Saves as Draft (private; owning reseller only)
  
  [Publish]
    → Template version becomes immutable
    → Can be added to portfolio (with synthetic student data only — no real school data)
    → Can be shared with other approved resellers (generic templates only)
    → School-specific templates: never shared publicly; stay with school + authorized reseller only
```

---

## Flow 10 — Bulk ID Card Generation (Batch Wizard) ✅

```
Reseller
  → Opens Batch Generator
  
  Step 1: Select school and authorized sharing group
  → System shows only schools assigned to this reseller with active sharing grants
  
  Step 2: Pin approved dataset version
  → System shows available approved versions; reseller picks one (version label visible)
  
  Step 3: Select classes and students
  → Choose all or specific classes/sections; individual student selection within classes
  → System shows count; warns if any student lacks consent or required data
  
  Step 4: Choose one template version
  → Select from reseller's published templates
  → Preview front + back
  
  Step 5: Map fields
  → Map each template placeholder to a school field
  → System flags: restricted fields (not in sharing grant), missing data, hidden fields
  
  Step 6: Validate
  → System checks: missing required values/photos, duplicates, overflow, print settings
  → Reseller sees full validation report; must resolve errors before proceeding
  
  Step 7: Generate sample
  → System generates a sample card using real data from first N students
  → Reseller reviews sample
  
  Step 8: Generate full proof
  → System generates proof for all selected students
  → Proof is watermarked for review purposes
  
  Step 9: Reseller check → School approval
  → Reseller reviews proof → sends to school for approval
  → School Admin opens proof viewer → approves or rejects with comments
  
  [School rejects]
    → Reseller makes corrections → regenerates → resubmits
    → Each revision creates a new batch revision; old approval is voided
  
  [School approves]
    → Manifest and file checksums frozen
    → Batch status: Approved / Frozen
    → Printing a student twice requires explicit reprint request with reason
  
  Step 10: Export or submit order
  
  [Download final cards] (see Decision D2)
    → 🔶 Proposed: proof-quality downloads watermarked; production files require admin-granted exception
    → Files downloadable by class/batch
  
  [Submit manufacturing order]
    → Proceed to Flow 11
```

---

## Flow 11 — Manufacturing Order Submission & Fulfilment ✅

```
Reseller
  → Opens approved frozen batch → "Submit Manufacturing Order"
  → Fills order form:
      card dimensions, material, thickness, finish, sides, accessories
      packing instructions (by school/class/batch)
      delivery address + contact person
      required delivery date
  → System attaches: locked dataset, print files, school approval evidence
  → Reseller confirms quote / pricing
  
  [Payment required — 🔶 Proposed default]
    → Advance payment OR approved credit required before production starts
    → Reseller pays via payment gateway (card data never reaches ID Cardo)
    → Payment callback recorded (idempotent); reconciled daily
  
  → Order status: Submitted → Under Review (at Plant)

Plant Operator
  → Sees order in Incoming Orders queue
  → Pre-press Validation:
      Checks: dimensions, bleed, resolution (≥300 dpi), fonts, color, file integrity
  
  [Issues found]
    → Status: Clarification Required
    → Plant raises query in clarification thread
    → Reseller revises files; school reapproves if visible change made
    → Resubmits
  
  [Pre-press passes]
    → Status: Accepted / Queued
    → Order scheduled in production queue
  
  [Production]
    → Status: Printing
    → Plant produces approved quantity
  
  [Quality Control]
    → Counts good cards and rejected cards per class
    → Records QC result
    
    [QC pass]
      → Status: Packing
    [QC fail — defects]
      → If within reprint policy (manufacturing defect reported within 7 days): free reprint
      → Else: apply policy rules
  
  [Packing]
    → Pack by school / class / batch as requested
    → Scan each package
  
  [Dispatch]
    → Record carrier, tracking number, dispatch date
    → Status: Dispatched
    → School and reseller notified with tracking details
  
School / Reseller
  → Track delivery on Delivery Tracking screen
  → School Admin confirms receipt
  → Status: Completed
  → Order history preserved; reseller settlement calculated
```

---

## Flow 12 — Card QR Verification ✅ (v2 Spec)

```
Anyone with a printed ID card
  → Scans QR code on card

System
  → Looks up random signed token (no personal data in QR)
  → Checks card status (active / revoked)
  
  [Authorized school staff scanning]
    → Sees: minimal card details (name, class — per role permission)
  
  [Anyone else scanning]
    → Sees: "Valid" or "Revoked" status only — no personal data
  
  [Card reported lost / replaced]
    → School Admin revokes card → all subsequent scans return "Revoked"
```

---

## Flow 13 — Reseller Suspension (Exception) ✅

```
ID Cardo Admin
  → Suspends a reseller

System (immediate)
  → Blocks all new school assignments to this reseller
  → Revokes all data sharing grants (resellers immediately lose access)

ID Cardo Operations
  → Reviews each school assigned to suspended reseller
  → Reassigns schools to new resellers (each reassignment records old + new + reason + actor + timestamp)
  → Reviews each open order:
      Continue (if production already started and can proceed)
      Transfer (to another reseller or handled by ID Cardo directly)
      Cancel (apply cancellation policy)
```

---

## Flow 14 — School Reassignment (Admin) ✅

```
School Admin
  → Requests reassignment (routed to ID Cardo — school cannot self-reassign)

ID Cardo Admin
  → Reviews request
  → Selects new active reseller for the school's area
  → Records: reason, previous reseller, new reseller, actor, timestamp
  
System
  → Updates school's active reseller assignment
  → Previous assignment stored in AssignmentHistory (never deleted)
  → New reseller notified
  → Open orders under old reseller: status reviewed and handled manually
```

---

## Flow 15 — Parent Data Rights Request ✅ (v2 Spec)

```
Parent / Guardian
  → Submits rights request via consent page or paper:
      Access / Correction / Erasure / Nomination
  → School Admin receives notification

School Admin
  → Reviews request
  → Processes within 90 days (DPDP grievance SLA)
  
  [Access request] → provides readable copy of child's data
  [Correction request] → School Admin applies or routes to teacher
  [Erasure request] → marks record for deletion; subject to legal minimum retention
  → Outcome recorded; parent notified
```
