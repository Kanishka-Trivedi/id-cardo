# ID Cardo – Permission Matrix

> **Critical notice:** This matrix describes **frontend rendering logic** — what UI elements are shown or hidden based on the user's role. It does **NOT** replace server-side enforcement. Every API endpoint and file download must enforce permissions independently of what the frontend renders. A hidden UI element is not access control.

> **Source:** Both PDF documents. Conflicts between documents noted explicitly.  
> **Legend:** ✅ Full access · 👁 Read only · ✏️ Propose (requires approval) · ❌ No access · 🔶 Proposed default · ❓ Unresolved

---

## 1. Authentication Requirements

| Role | Sign-in method | Session controls |
|------|----------------|-----------------|
| ID Cardo Super Admin | MFA mandatory | Time-boxed break-glass; full audit |
| ID Cardo Operations | MFA mandatory | Standard session limits |
| ID Cardo Finance | MFA mandatory | Standard session limits |
| School Admin | MFA mandatory | Session expires on deactivation |
| Teacher / Department Operator | OTP + device limits | Session limits; offline encrypted drafts |
| Reseller Owner | MFA mandatory | Session expires on deactivation |
| Reseller Designer / Staff | MFA mandatory | Standard session limits |
| Plant Operator | MFA mandatory | Standard session limits |
| Parent / Guardian | OTP (light web page) | Short-lived token; no persistent account |

**Separation of duties:**
- Creating a reseller ≠ approving a reseller (must be different admin users).
- Issuing a refund + bulk reassignment = requires two authorized users.

---

## 2. ID Cardo Admin — Module Access

| Module | Super Admin | Operations | Finance |
|--------|-------------|------------|---------|
| Platform analytics overview | 👁 (read + policy) | ✅ | 👁 |
| Reseller: create | ✅ (delegated to ops) | ✅ | ❌ |
| Reseller: approve / reject | ✅ (different person from creator) | ✅ (different person from creator) | ❌ |
| Reseller: suspend / deactivate | ✅ | ✅ | ❌ |
| Territory: view | ✅ | ✅ | ❌ |
| Territory: edit / simulate | ✅ | ✅ | ❌ |
| School: verification queue | ✅ | ✅ | ❌ |
| School: approve / reject | ✅ | ✅ | ❌ |
| School: manual allocation | ✅ | ✅ | ❌ |
| School: reassign reseller | ✅ | ✅ | ❌ |
| Student data (direct access) | 👁 Masked · break-glass only | 👁 Masked | ❌ |
| Order management (all orders) | ✅ | ✅ | 👁 |
| Finance: invoices, refunds | ❌ (policy only) | 👁 Manage exceptions | ✅ |
| Reseller settlements | ❌ | 👁 Manage exceptions | ✅ |
| Refund approval | ❌ | ❌ | ✅ (two-person required) |
| User management (platform-level) | ✅ | 👁 | ❌ |
| Audit log viewer | ✅ | ✅ | 👁 |
| Support & disputes | ✅ | ✅ | 👁 |
| Platform settings / feature flags | ✅ | ❌ | ❌ |

---

## 3. School Admin — Module Access

| Module | School Admin |
|--------|-------------|
| Own school profile & documents | ✅ |
| Academic years, classes, sections | ✅ |
| Staff: invite, assign, deactivate | ✅ |
| Staff: view other school's staff | ❌ |
| Student records (own school, all classes) | ✅ |
| Student records (other school) | ❌ |
| Dynamic form builder | ✅ |
| Data approval queue | ✅ |
| Parent consent dashboard | ✅ |
| Data sharing groups: create/edit/revoke | ✅ |
| Sharing group: other school's groups | ❌ |
| Assigned reseller: view | ✅ |
| Reseller: change without ID Cardo approval | ❌ |
| Proof: view + approve / reject | ✅ |
| Orders: view + payment | ✅ |
| Invoices: view + pay | ✅ |
| Delivery tracking | ✅ |
| Reprint requests | ✅ |
| Activity log (own school) | ✅ |
| Template creation | ❌ (reseller function) |

---

## 4. Teacher / Department Operator — Module Access

| Module | Teacher | Department Operator |
|--------|---------|---------------------|
| Assigned classes/sections only | ✅ | ✅ (configured tasks only) |
| Other classes (same school) | ❌ | ❌ |
| Student records in assigned classes | ✅ | ✅ |
| Fields teacher-visibility = visible | ✅ | ✅ |
| Fields teacher-visibility = hidden | ❌ | ❌ |
| Add new student (assigned class) | ✅ | ✅ |
| Edit student record (assigned class) | ✅ | ✅ |
| Photo capture / upload | ✅ | ✅ |
| CSV import (assigned class) | ✅ | ✅ |
| Submit class for approval | ✅ | ✅ |
| View correction feedback | ✅ | ✅ |
| Data sharing groups | ❌ | ❌ |
| Reseller-related screens | ❌ | ❌ |
| Order / payment screens | ❌ | ❌ |
| Form builder | ❌ | ❌ |
| Approve student data | ❌ (School Admin only) | ❌ |

> Teachers can only access data via API endpoints that enforce their class assignment server-side. Knowing a student ID from another class does not grant access.

---

## 5. Reseller — Module Access

| Module | Reseller Owner | Reseller Designer | Reseller Staff |
|--------|---------------|-------------------|---------------|
| Own reseller profile + Reseller ID | 👁 (read; ID is permanent) | 👁 | 👁 |
| Edit reseller contact details | ✅ | ❌ | ❌ |
| Assigned schools list | ✅ | ✅ | 👁 |
| Schools NOT assigned to this reseller | ❌ | ❌ | ❌ |
| Shared groups (of assigned schools) | ✅ | ✅ | 👁 (configurable) |
| Groups NOT explicitly shared | ❌ | ❌ | ❌ |
| Student fields: Hidden | ❌ | ❌ | ❌ |
| Student fields: View only | 👁 | 👁 | ❌ |
| Student fields: View + edit (propose correction) | ✏️ | ✏️ | ❌ |
| Template: create / edit | ✅ | ✅ | ❌ |
| Template: publish | ✅ | 🔶 (needs confirmation) | ❌ |
| Template: share with other resellers | ✅ | ❌ | ❌ |
| Portfolio: manage | ✅ | ✅ | ❌ |
| Batch generator (create new batch) | ✅ | ✅ | ❌ |
| Proof: view + submit to school | ✅ | ✅ | ❌ |
| Download production files | ✅ (with approved exception — D2) | ❌ | ❌ |
| Download proof (watermarked) | ✅ | ✅ | ❌ |
| Quotes: create + submit | ✅ | ❌ | ❌ |
| Manufacturing orders: submit | ✅ | ❌ | ❌ |
| Order tracking | ✅ | 👁 | 👁 |
| Reports | ✅ | ❌ | ❌ |
| Territory management | ❌ | ❌ | ❌ |
| Any school not assigned to them | ❌ | ❌ | ❌ |

> A reseller cannot access a school by knowing its School ID. Access requires an active server-side assignment AND an active sharing grant.

---

## 6. Plant Operator — Module Access

| Module | Plant Operator |
|--------|---------------|
| Incoming manufacturing orders | ✅ |
| Print files (of orders in production) | 👁 |
| Student personal records | ❌ |
| Hidden student fields | ❌ |
| Pre-press validation tools | ✅ |
| Clarification thread (with reseller) | ✅ |
| Production queue | ✅ |
| Update production status | ✅ |
| QC log: good / rejected counts | ✅ |
| Packing records | ✅ |
| Dispatch: record carrier + tracking | ✅ |
| Order history | 👁 (own plant's orders) |
| Production reports | ✅ |
| School data beyond what's in print file | ❌ |
| Financial / payment data | ❌ |
| Reseller management | ❌ |

---

## 7. Parent / Guardian — Access

| Module | Parent |
|--------|--------|
| Consent notice for own child | ✅ |
| Give / withdraw consent | ✅ |
| View own child's basic data (for consent check) | ✅ |
| View own child's generated ID card preview | ✅ (once generated) |
| Edit own child's data directly | ❌ (submit correction request only) |
| Other students' data | ❌ |
| Any dashboard section | ❌ |

---

## 8. Field-Level Permission Matrix (Per Student Record Field)

The school configures the following per field via the Form Builder. The API enforces these at every request.

| Field setting | Teacher | Reseller (Preview mode) | Reseller (Design mode) | Reseller (Correction mode) | Reseller (Production mode) | Plant Operator |
|---------------|---------|------------------------|----------------------|--------------------------|--------------------------|---------------|
| **Teacher visibility: visible** | ✅ | — | — | — | — | — |
| **Teacher visibility: hidden** | ❌ | — | — | — | — | — |
| **Reseller: Hidden** | (per above) | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Reseller: View only** | (per above) | 👁 | 👁 | 👁 | 👁 | ❌ |
| **Reseller: View + edit** | (per above) | 👁 | 👁 | ✏️ (propose only) | 👁 | ❌ |
| **Print: Allowed** | (per above) | ❌ (not printed in preview) | ✅ (use in template) | ✅ (use in template) | ✅ (use in template) | ✅ (in print file) |
| **Print: Not Allowed** | (per above) | ❌ | ❌ | ❌ | ❌ | ❌ |

> Hidden fields are absent from API responses entirely — not masked with asterisks, not sent as null. They do not exist in any reseller-facing or plant-facing payload.

---

## 9. Data Export Permissions

| Export type | Who can initiate | Conditions |
|-------------|-----------------|------------|
| Student CSV (school use) | School Admin | Server validates school ownership |
| Proof download (watermarked PDF) | Reseller, School Admin | Requires active sharing grant |
| Print-ready production files | 🔶 Admin-granted exception required (D2) | Reseller requests; ID Cardo Admin approves exception |
| Bulk export alert | System | Triggers alert to ID Cardo on unusual volume |
| Audit log export | ID Cardo Admin | Full platform audit only |
| School activity export | School Admin | Own school only |
| Plant print files | Plant Operator | Only for orders assigned to this plant |

---

## 10. Audit Events (What Must Be Logged)

> Every audit event stores: actor user ID, actor role, tenant ID, event type, affected entity ID, old value (if changed), new value (if changed), timestamp, IP address, session ID.

| Event category | Events |
|----------------|--------|
| Authentication | Sign-in, sign-in failure, MFA challenge, sign-out, session expired, password reset |
| Student data | Record created, field edited, record submitted, record approved, record returned, record locked, record version created |
| Photos | Photo uploaded, photo replaced, photo deleted, photo accessed |
| Sharing | Group created, group edited, field permission changed, group revoked, reseller access granted, reseller access denied |
| Data export | CSV exported, proof downloaded, production file downloaded, bulk export alert |
| Orders | Order created, order status changed, order approved, order cancelled, payment received, invoice issued, settlement completed, refund issued |
| Reseller/School admin | Reseller created, reseller approved, reseller suspended, school verified, school allocated, school reassigned, territory changed |
| Consent | Consent notice sent, consent given, consent withdrawn, rights request submitted, rights request resolved |
| System | Break-glass access initiated, break-glass access ended, permission change |

---

## 11. Frontend Permission-Check Pattern (Next.js)

> This is a **UI guidance note** — not a security requirement. Security lives on the server.

```
Recommended approach in Next.js (JavaScript):
1. Fetch the authenticated user's role + scoped permissions from the server on each page load.
2. Use a React context (e.g. AuthContext) to hold: { user, role, permissions }
3. Create a <PermissionGate> wrapper component:
     - Renders children only when the user has the required permission
     - Shows a <ForbiddenState> component otherwise (not a blank page)
4. Use Next.js middleware to redirect unauthenticated users server-side before the page renders.
5. Never rely solely on client-side role checks for sensitive data — always call the API and 
   let the server enforce access.
6. All API calls must include the session token; the server must validate it on every request 
   regardless of what the frontend sent in its previous render.
```
