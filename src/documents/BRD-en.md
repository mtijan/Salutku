# SALUTKU | Business Requirements Document (BRD)

Portfolio edition · December 18, 2026 · Based on SALUTKU documentation (Schema v11)

SALUTKU is a web-based academic and financial administration system built for UT SALUT Awwabin Tangerang. It reduces reliance on manual chat-based bill inquiries while giving staff complete control over student records, tuition bills, spreadsheet imports, and financial recaps with an intact audit trail.

## Background and objectives

Before SALUTKU was introduced, checking student payment status meant staff had to open local spreadsheets manually for every incoming WhatsApp message. During semester registration peaks, this workflow caused repetitive inquiry queues, risks of copying wrong BRIVA numbers, and slow per-program financial reporting.

SALUTKU targets four primary goals: lowering manual billing support volume, delivering student payment lookups in under 3 seconds, minimizing personal data exposure on the public page, and enabling staff to update billing records independently without developer intervention.

### Roles and responsibilities

- Students use the public portal with their NIM to inspect active bill status, BRIVA numbers, active deadlines, and payment instructions.
- Operational admins (admin, academic admin, finance admin) manage student records, bills, installment payments, spreadsheet imports, and financial recaps according to assigned permissions.
- Super admins manage internal user accounts, assign roles, and review read-only audit logs.
- Viewers inspect dashboards and reports in read-only mode without mutation rights.

## BR-01 Speed up student access to billing information

Students need to verify payment status and BRIVA Virtual Account numbers at any time without waiting for manual replies during office hours. Information must be concise, accurate, and readable on both phones and desktops.

### How to evaluate

- Students can open the public portal without logging in and receive valid NIM lookup results in under 3 seconds under normal load.
- The summary accurately distinguishes Unpaid, Partially Paid, and Paid based on total paid amount against total active bills.

Reference PR-01 · FR-001, FR-004 · NFR-001, NFR-006

## BR-02 Prevent accidental overwrites during repeated spreadsheet imports

Staff routinely receive and upload Excel or CSV billing files each semester. Without protection, re-uploading a workbook could overwrite amounts or BRIVA numbers already corrected manually or partially paid.

### How to evaluate

- Any (NIM, period, bill_type) combination already registered in the system remains untouched when the same file or a revised version is uploaded again.
- Safe new rows are still committed, while immune or invalid rows are logged in detail inside a quarantine list for admin review.

Reference PR-02 · FR-009, FR-010, FR-053 · NFR-005

## BR-03 Preserve a tamper-evident accounting audit trail

Every payment change—whether full settlement or staged installment—must remain chronologically traceable. Double-clicks or network interruptions while recording a payment must never create duplicate ledger entries.

### How to evaluate

- Every payment writes a new row to an append-only transaction history that cannot be updated or deleted directly.
- Re-submitting a payment request with the same idempotency key deducts the balance exactly once.

Reference PR-03 · FR-035, FR-038, FR-040 · NFR-005

## BR-04 Enforce strict internal access separation

Because the platform handles both student biodata and financial records, not every staff member should edit bill amounts, run bulk imports, or manage other admin accounts.

### How to evaluate

- Five roles (super_admin, admin, admin_akademik, admin_keuangan, viewer) are enforced server-side on every API endpoint.
- Unauthorized attempts return 403 Forbidden without altering database state.

Reference PR-04 · FR-012, FR-028 · NFR-003

## BR-05 Protect personal privacy on the public portal

Lookups use NIM for student convenience, but the public page must never leak sensitive biodata such as national ID numbers, home addresses, emails, or phone numbers, and must resist automated NIM enumeration.

### How to evaluate

- Public lookup responses return only NIM, full name, study program, billing period, and active bill details.
- Lookup endpoints enforce per-IP rate limits and record only hashed NIM values in lookup logs.

Reference PR-05 · FR-005, FR-007, FR-011, FR-013 · NFR-004

## BR-06 Provide accurate multi-dimensional financial recaps

Center leadership requires a fast view of total billed, collected revenue, and outstanding receivables filtered by study program, billing period, entry cohort, bill type, and payment status in shareable formats.

### How to evaluate

- Multi-dimensional filters produce identical figures across the screen view and exported CSV, Excel (.xlsx), and PDF files.
- Inactive bills are excluded from general summaries by default while keeping historical audit records intact.

Reference PR-06 · FR-026, FR-027, FR-044, FR-054

## BR-07 Keep operating costs lean and self-contained

As a service-center platform, SALUTKU must run on a single standard VPS without relying on complex managed database or paid authentication services.

### How to evaluate

- The backend, SQLite database, public portal, and admin dashboard run inside one managed service unit backed by automated hot-backup and restore-verification scripts.

Reference PR-07 · NFR-008 · ADR-001

## Scope and evaluation

This document covers the public student lookup portal, React admin SPA, XLSX/CSV workbook import, installment cashier, program and period master data, 5-role RBAC, financial recaps, and audit logs. Automated payment gateways, direct API sync with central UT systems, and automated WhatsApp bots are outside the scope of this release.
