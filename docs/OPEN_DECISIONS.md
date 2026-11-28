# ID Cardo – Open Decisions

> **Purpose:** These are unresolved business, legal, and product questions that **must be answered before development begins**. They affect the data model, API contracts, permission logic, or external integrations. They cannot be silently resolved by engineering.

> **Source:** Items D1–D8 from `ICARDO_Enterprise_Product_and_Architecture_Specification.pdf` §3; additional items (OD-*) identified from conflicts or gaps in both documents.  
> **Status:** ❌ Unresolved · ✅ Resolved (fill in when decided) · 🔶 Recommended default (fill in with final answer)

---

## From the Specification (D1–D8) — Blockers

| ID | Question | Recommended default | Owner | Impact on frontend |
|----|----------|--------------------|----|-------------------|
| **D1** | What is the legal basis for processing student (under-18) data? | Verifiable parent consent per student, until legal counsel confirms otherwise | Legal | Consent flow required before any student record enters a dataset; consent ledger UI; no-consent path in student record; consent status shown on School Admin dashboard |
| **D2** | May resellers print ID cards outside ID Cardo (download production-quality print files)? | No. Proof downloads watermarked; production-quality files require an ID Cardo admin-granted exception | Business | Download screen behavior; exception request flow; watermark rendering on all proof PDFs |
| **D3** | Who invoices the school — ID Cardo directly, or via the reseller? | ID Cardo invoices the school; reseller earns a margin settled after delivery | Business, Finance | Invoice screens are on the School dashboard (not reseller-initiated); Settlement screen is reseller-facing |
| **D4** | When does production start — after school proof approval only, or after payment too? | After school proof approval + advance payment or approved credit (both conditions) | Finance | Order state machine gating; payment confirmation UI required before "Submit Order" button is enabled |
| **D5** | Where are cards delivered — to the school, the reseller, or either? | To the school; reseller delivery only with explicit school consent | Operations | Delivery address screen in order form; consent toggle if reseller delivery selected |
| **D6** | Is photo GPS/location metadata needed at all? | No — remove from launch scope; location stripped from images | Product | Removes location capture UI entirely; simplifies photo metadata display; reduces DPDP exposure |
| **D7** | Can a school have two active resellers simultaneously? | No — one primary reseller per school at a time | Business | Reseller field in school profile is singular; sharing groups always point to one reseller |
| **D8** | Which card products at launch (materials, sizes, finishes)? | PVC, CR80 (85.6 × 53.98 mm), portrait and landscape | Operations | Order form field options (material, thickness, finish, orientation) — cannot build without a confirmed list |

---

## Additional Open Decisions (Identified from Document Analysis)

| ID | Question | Context / conflict | Owner | Impact on frontend |
|----|----------|-------------------|-------|-------------------|
| **OD-01** | What is the DPDP role of ID Cardo — processor or fiduciary? | v2 Spec §11 says "likely school = fiduciary, ID Cardo = processor" but notes "if ID Cardo decides purposes itself or deals with parents directly, it may carry fiduciary duties." ID Cardo's parent consent flow (sending notices, verifying parental identity) may make it a fiduciary. | Legal | Determines who must implement DPDP grievance portal, breach notice UI, and data rights flows |
| **OD-02** | Who verifies parent identity during consent — the school, ID Cardo, or neither? | v2 Spec §6 says "verify the parent is an identifiable adult" but does not specify the mechanism | Legal, Product | Consent page design; identity verification UI (OTP vs. ID check vs. school-vouching) |
| **OD-03** | What file formats are accepted for reseller template uploads? | v2 Spec §7 says "supported formats to be fixed"; v1 Spec mentions "supported existing template/design file" without naming formats | Product, Tech | File upload validation, preview rendering pipeline; affects Phase 5 scope |
| **OD-04** | What is the overflow behavior for long student names in templates? | v2 Spec §7 says "define overflow behavior for long names" but provides no default | Product | Template editor validation rules; card generation engine behavior; must be shown as an error or auto-truncated per a confirmed rule |
| **OD-05** | Which Indian-language scripts must be supported in templates at launch? | v2 Spec §7 and §12 mention Hindi at launch; "more by region" is vague | Product | Font embedding requirements, script-shaping test matrix; affects print engine |
| **OD-06** | What is the photo quality standard — is the proposed standard (≥413×531 px, one face, plain background, blur/brightness checks) confirmed? | v2 Spec §6 marks this as "proposed" | Product | Photo upload validation UI, error messages, teacher override flow |
| **OD-07** | What is the exact Reseller ID format? | v1 and v2 both say `ICR-RS-000001` is "illustrative" and "can be configured" | Business | ID generation logic; display format in UI; cannot be changed after issuance |
| **OD-08** | What is the exact order state machine? | v2 Spec §8 names "11 states" but the full ordered list is reconstructed from scattered text; "Tax Invoice Issued" and "Balance Due" may be two states or one | Finance, Tech | Order timeline component; status chip labels; state transition validation; API contract |
| **OD-09** | Is the group access mechanism an expiring named grant with MFA (v2 Spec §4) or a group password (v1 Spec §5.1)? | Conflict between documents. v2 Spec replaces the group password model but the exact reseller MFA challenge flow is not fully specified. | Product, Security | Sharing group creation UI; reseller access flow; MFA integration point |
| **OD-10** | What is the GST treatment — does ID Cardo collect GST from schools? Is the reseller margin subject to GST? | v2 Spec §8 notes "Finance confirms invoice timing and GST treatment" | Finance, Legal | Invoice line items, tax fields in order form, GST number collection from schools/resellers |
| **OD-11** | What payment gateway will be used? | v2 Spec §8 says "use a payment gateway" but names none | Tech | Payment integration, gateway SDK, webhook endpoint, idempotency key implementation |
| **OD-12** | Which courier/logistics providers will be integrated for tracking? | v2 Spec §9 lists "courier tracking" as an integration | Operations | Dispatch screen fields; tracking link format; webhook or polling from courier API |
| **OD-13** | What is the exact reseller suspension vs. deactivation distinction? What happens to pending orders under a deactivated (not suspended) reseller? | v2 Spec §5 defines suspension behavior but deactivation's order-handling is not specified | Operations, Business | Plant and admin order management UI; edge case handling in order timeline |
| **OD-14** | Is the Canva-like template editor built in-house or integrated via a third-party SDK? | v1 and v2 both say "Canva-like editor" but do not specify whether to use Fabric.js, Konva.js, Polotno SDK, or another approach | Tech | Phase 5 scope, build vs. buy decision, licensing cost, Phase 3 (fixed templates only as interim) |
| **OD-15** | What is the minimum supported Android version and browser for the teacher mobile web app? | v2 Spec §12 says "low-end Android and slow networks tested" but sets no floor | Tech | Offline storage API choice (IndexedDB vs. localStorage), camera API choice, polyfills required |
| **OD-16** | What is the paper consent process? | v2 Spec §6 says "support paper forms" for parent consent but does not specify how paper consent is recorded in the system | Product, Operations | Manual consent recording UI; consent record method field; audit trail |
| **OD-17** | What is the data retention period for different record types? | v2 Spec §11 says "proposed: print files deleted 90 days after closure; student data erased on school instruction, subject to legal retention" but marks these as proposed. CERT-In requires 180 days of logs. DPDP erasure rights conflict with log retention. | Legal | Retention settings UI; scheduled deletion jobs; erasure request flow |
| **OD-18** | Will there be a reseller portal for requesting territory changes, or is this handled via email/support? | v2 Spec §5 says "resellers may request territory changes" but the channel is unspecified | Product | Whether to build a formal territory-change request form/screen in the reseller dashboard |
| **OD-19** | What is the final approval gate — school alone, or school + reseller? | Conflict between documents: v1 §8 says "school/reseller" (either); v1 §10 says "school + reseller" (both); v2 Spec §13 acceptance test says "school proof approval" (school only). | Product, Business | Proof approval UI; order gating condition; API state transition rule |
| **OD-20** | Is Phase 0 (Decide & Design) complete before frontend development begins? | v2 Spec §13 Phase 0 exit gate = "signed decisions" (D1–D8). None of D1–D8 are yet confirmed. | All stakeholders | No code should be written until Phase 0 is signed off — this is a process gate, not a technical one |

---

## Decision Log (Fill in as Decisions Are Made)

| ID | Decision made | Decided by | Date | Notes |
|----|--------------|------------|------|-------|
| D1 | | | | |
| D2 | | | | |
| D3 | | | | |
| D4 | | | | |
| D5 | | | | |
| D6 | | | | |
| D7 | | | | |
| D8 | | | | |
| OD-01 | | | | |
| OD-02 | | | | |
| OD-03 | | | | |
| OD-04 | | | | |
| OD-05 | | | | |
| OD-06 | | | | |
| OD-07 | | | | |
| OD-08 | | | | |
| OD-09 | | | | |
| OD-10 | | | | |
| OD-11 | | | | |
| OD-12 | | | | |
| OD-13 | | | | |
| OD-14 | | | | |
| OD-15 | | | | |
| OD-16 | | | | |
| OD-17 | | | | |
| OD-18 | | | | |
| OD-19 | | | | |
| OD-20 | | | | |

---

## Recommended Next Steps

1. **Legal counsel review:** D1, D6, OD-01, OD-02, OD-10, OD-17 are legally sensitive and must not be decided by engineering alone.
2. **Business/Finance sign-off:** D2, D3, D4, D5, D7, D8, OD-08, OD-13 before the data model and order state machine are designed.
3. **Technology decisions:** OD-03, OD-11, OD-12, OD-14, OD-15 are pre-requisites for Phase 1 architecture planning.
4. **Product decisions:** OD-04, OD-05, OD-06, OD-07, OD-16, OD-18, OD-19 are needed before screen wireframing.
5. **Process gate:** OD-20 — formally sign off Phase 0 before writing any application code.
