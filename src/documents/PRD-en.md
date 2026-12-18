# SALUTKU | Product Requirements Document (PRD)

Portfolio edition · December 18, 2026 · Based on SALUTKU documentation (Schema v11)

SALUTKU enables UT SALUT Awwabin students to check tuition balances independently while giving staff a structured dashboard for student records, bills, spreadsheet imports, installment payments, and financial reporting. This document specifies observable product behavior and acceptance criteria.

## Users and workflows

Students open the public portal at root (/) and enter a 9-digit NIM. Internally, staff sign in at /admin with email and password to run the import wizard, manage student profiles, record staged payments, toggle bill activation, and export financial reports.

### Example workflow

- A fictional student (NIM 044000202) carries two active bills: UKT BRIVA and Matakuliah Tambahan with distinct VA numbers and deadlines. The portal displays the combined total, itemized breakdown, and two separate BRIVA cards with isolated due dates.
- A finance admin uploads a 14-column master data Excel file for period 2026.2 with deadline December 30, 2026. The system locks the period on preview, commits safe new rows, and quarantines already-registered rows without overwriting existing data.

## PR-01 Public bill lookup portal & BRIVA cards

Students enter a 9-digit NIM to view minimized identity details, 3 summary balance cards (Total, Paid, Remaining), a breakdown panel with canonical bill-type badges, BRIVA cards with isolated per-VA deadlines, and a 5-channel payment guide.

### Acceptance criteria

- AC-01A. The public page requires no login and validates NIM format on both client and server.
- AC-01B. Bills sharing the same VA number are merged into one card, while distinct VA numbers render separately with their own bill-type badge and deadline without borrowing due dates from other bills.
- AC-01C. Missing NIMs return a safe generic message without leaking database details.

Reference BR-01 · FR-001, FR-004, FR-006, FR-007 · TC-LOOKUP-01

## PR-02 Excel/CSV import wizard & period immunity

Staff upload .xlsx or .csv files with a mandatory year, semester (Odd/Even), and deadline. The preview step displays row classifications before an atomic commit executes.

### Acceptance criteria

- AC-02A. The canonical period (e.g. 2026.2) and deadline are locked to the preview token alongside the file hash; commit rejects the batch if the file hash changed.
- AC-02B. Rows matching an existing (NIM, period, bill_type) are marked immune (EXISTING_BILL_IN_PERIOD) and re-verified inside a BEGIN IMMEDIATE transaction on commit.
- AC-02C. Safe new rows still commit (partial commit), while immune and invalid rows are moved to the Rejected Rows table with detailed diagnostics.

Reference BR-02 · FR-009, FR-010, FR-046, FR-053 · TC-IMP-01

## PR-03 Installment cashier & append-only ledger

A unified cashier page lets staff record full or partial payments with real-time remaining balance calculation, strict integer Rupiah validation, and network retry protection.

### Acceptance criteria

- AC-03A. Every payment must exceed zero, stay within the remaining balance, and append a new row to payment_transactions with running_paid_total.
- AC-03B. SQLite triggers block direct UPDATE and DELETE operations on payment_transactions.
- AC-03C. Re-submitted requests sharing the same Idempotency-Key never create duplicate entries, and staff can verify payment status after a network timeout.

Reference BR-03 · FR-018, FR-035, FR-038 · TC-PAY-02

## PR-04 Internal authentication & 5-role RBAC

The admin panel enforces internal authentication with HttpOnly session cookies, PBKDF2-SHA256 password hashing, dual-layer rate limiting, and server-side capability checks for 5 roles.

### Acceptance criteria

- AC-04A. Admin login is throttled per IP (20 attempts/15m) and per IP+email pair (5 attempts/15m).
- AC-04B. Only super_admin may manage admin accounts and view read-only audit logs; deleting an account with ledger history is rejected with 409 ADMIN_HAS_PAYMENT_HISTORY.
- AC-04C. Viewer and admin_akademik roles receive 403 Forbidden on import or payment mutation endpoints.

Reference BR-04 · FR-008, FR-012, FR-028, FR-049 · TC-RBAC-01

## PR-05 Data minimization & public lookup security

The public portal stays open for student convenience without sacrificing personal privacy or server parser security.

### Acceptance criteria

- AC-05A. Public lookup payloads never include address, email, national ID, or phone number fields.
- AC-05B. Detailed payment transaction history is excluded from the public portal.
- AC-05C. Lookup logs store only hashed NIMs and generic outcomes (found, not_found, invalid, rate_limited).

Reference BR-05 · FR-005, FR-011, FR-013 · NFR-004

## PR-06 Financial recaps & report exports

Staff can filter collected revenue and receivables by study program, billing period, entry cohort, canonical bill type, and status, then export to CSV, Excel (.xlsx), or PDF.

### Acceptance criteria

- AC-06A. Bill types classify deterministically into UKT BRIVA, WISUDA, MATAKULIAH TAMBAHAN, or CUSTOM across every application layer.
- AC-06B. CSV exports neutralize spreadsheet formula injection; export controls stay guarded when a filter refresh fails so stale data is never downloaded.

Reference BR-06 · FR-027, FR-054 · E2E-REPORTS-01

## PR-07 Bill activation lifecycle & protected master data

Staff can activate or deactivate bills individually or in bulk per period/program without deleting history, and manage 54 canonical study programs and academic periods.

### Acceptance criteria

- AC-07A. Inactive bills are hidden from public lookup and cannot receive new payments, while remaining preserved for historical auditing.
- AC-07B. Deleting or altering the code of a referenced academic period is rejected with 409 PERIOD_IN_USE.

Reference BR-07 · FR-022, FR-023, FR-042, FR-044
