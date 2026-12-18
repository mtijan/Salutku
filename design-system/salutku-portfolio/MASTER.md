# SALUTKU-Portfolio — Master Design System

> **Status**: Implementation-Ready Design Contract (v1.1)
> **Source Specification**: `salutku-design-system-v1.md` (Design 1: *Linear x Resend — Obsidian Precision*)
> **Brand Mark**: Variant B2 — Hexagonal Folio Crest (`src/assets/mark.svg`, Deep Academic Emerald + Satin Gold)
> **Target Stack**: React 19.2 + Vite 7.3 + React Router 7 + Lucide React + Vanilla CSS (Custom Properties, Logical Properties)
> **Skills Applied**: `ui-ux-design-workflow`, `ui-ux-pro-max`, `anti-slop-design`

---

## 1. Design Brief & Visual Thesis

- **Product**: `SALUTKU-Portfolio` — public case-study, documentation, and local interactive simulator for **SALUTKU** (Academic & Financial Administration System for UT SALUT Awwabin Tangerang).
- **Primary Audiences**:
  1. Technical recruiters / hiring managers verifying full-stack engineering depth (FastAPI 9 routers, SQLite Schema v11, append-only ledger, automated tests) within 60 seconds.
  2. Campus stakeholders reviewing how students check tuition bills and how staff prevent spreadsheet overwrites.
  3. Fellow engineers inspecting BRD/PRD/SRS traceability, 4 bilingual SVG diagrams, and interactive edge states without touching real student data.
- **Visual Thesis**: *Engineered obsidian precision accented by deep academic emerald and restrained satin gold, proving financial integrity through live UI and verifiable code evidence instead of decorative marketing.*
- **Anti-Reference**: Rejects centered SaaS hero conveyor belts, animated wave dividers, 3-identical-card feature triads, isometric 3D chip stacks, pale-beige paper wireframes, and purple/indigo/violet gradients.
- **Localization & Theme Defaults**:
  - Default language: Indonesian (`id`), toggleable to English (`en`). All interactive surfaces (hero, simulator, bento, docs, case study, drawer, footer, aria labels) must be fully localized.
  - Default theme: **Obsidian Dark (`dark`)**, toggleable to **Crisp Light (`light`)**, persisted in `localStorage` (`salutku-portfolio-theme`).
- **Accessibility Contract**: WCAG 2.2 AA minimum (`>= 4.5:1` normal text, `>= 3:1` UI components and large text), keyboard-only operability, visible `:focus-visible`, unobscured focus under sticky header (`scroll-padding-top`), native `<dialog>` modals, and `prefers-reduced-motion: reduce`.
- **Privacy Constraint**: Zero real student PII, NIMs, credentials, or production VPS addresses.

---

## 2. Skill Reconciliation (UI-UX Pro Max vs. Anti-Slop & Brand Spec)

The `ui-ux-pro-max` query (`developer portfolio fintech dark obsidian bento`, variance 7, motion 3, density 6) recommended Dark Mode (OLED) with subtle motion. Specific adjustments were applied to keep brand specificity and pass `anti-slop-design` Gate 1:

| Recommendation | Decision | Rationale |
| --- | --- | --- |
| Dark-mode default (`OLED`) & subtle motion (`3/10`) | **Adopted** | Matches Obsidian Precision direction and developer-tool register. |
| `scroll-padding-top` for sticky header (WCAG 2.2 AA) | **Adopted (Added)** | Prevents focused targets and anchor headings from hiding behind the `64px` sticky header. |
| Inline validation + `aria-describedby` + `role="alert"` | **Adopted (Added)** | Strengthens NIM lookup error recovery on blur/submit while keeping focus usable. |
| `Inter / Inter` typeface | **Overridden -> `Geist` + `Geist Mono`** | Avoids unexamined default `Inter`; `Geist` + `Geist Mono` provides crisp tabular numerals for NIM, BRIVA, and Rupiah. |
| `Minimal glow (text-shadow: 0 0 10px)` | **Rejected** | Fails `anti-slop-design` Gate 1 (colored glow/neon shadow). Use clean hairline borders and lightness elevation instead. |
| Slate/Neon-Green palette (`#020617` / `#22C55E`) | **Overridden -> Emerald Obsidian + Satin Gold** | Preserves SALUTKU academic-finance brand identity (`#070A09`, `#0D1210`, `#0B3D2E`, `#DFBE67`). |

---

## 3. Semantic Design Tokens (`src/tokens.css`)

Dark mode elevates surfaces by stepping lightness upward without dark-on-dark drop shadows. Light mode is authored independently (never inverted). No raw hex values are permitted inside feature stylesheets except via tokens.

### 3.1 Color Tokens

| Token | Dark Emerald-Slate (Default) | Soft Mint-Teal Light | Usage |
| --- | --- | --- | --- |
| `--bg-canvas` | `#101A16` | `#E9F4F1` | Page background canvas |
| `--bg-surface` | `#172520` | `#F9FCFB` | Cards, app window frame, bento cells |
| `--bg-elevated` | `#1F312A` | `#DCECE7` | KPI tiles, table headers, active chrome |
| `--bg-hover` | `#273D34` | `#CEE4DD` | Interactive hover surface |
| `--bg-code` | `#0D1612` | `#E2F0EC` | Code blocks, input wells, window sidebar |
| `--bg-header` | `rgba(16, 26, 22, 0.95)` | `rgba(233, 244, 241, 0.96)` | Sticky header (opaque matte, zero blur) |
| `--border-subtle` | `rgba(214, 236, 226, 0.12)` | `#C7DDD6` | Hairline dividers and bento seams |
| `--border-strong` | `rgba(214, 236, 226, 0.24)` | `#9CBFB4` | Inputs, secondary buttons, window frame |
| `--border-hover` | `rgba(214, 236, 226, 0.38)` | `#6F9B8E` | Hover state borders |
| `--text-primary` | `#F5F8F6` | `#071F18` | Headings, KPI figures, primary text |
| `--text-secondary` | `#C4D3CB` | `#26423A` | Body prose, table cells |
| `--text-muted` | `#98ACA2` | `#425F56` | Metadata, table headers, captions (`>= 5.5:1`) |
| `--accent-primary` | `#E4C46E` | `#0B3D2E` | Primary CTA fill |
| `--accent-primary-hover` | `#F0D385` | `#104E3B` | Primary CTA hover |
| `--accent-primary-active` | `#CCA84D` | `#07291F` | Primary CTA active press |
| `--accent-on-primary` | `#081712` | `#FFFFFF` | Primary CTA foreground |
| `--accent-link` | `#E9CA76` | `#78530E` | Links, active indicators, kickers |
| `--accent-soft` | `rgba(228, 196, 110, 0.14)` | `#FBF4DF` | Soft accent surface tint |
| `--accent-line` | `rgba(228, 196, 110, 0.44)` | `#C9A233` | Highlighted borders |
| `--status-paid-fg` / `bg` | `#4ADE9E` / `rgba(16, 185, 129, 0.18)` | `#046C4E` / `#D1F5E5` | Paid / Safe new row |
| `--status-partial-fg` / `bg` | `#F4DD98` / `rgba(228, 196, 110, 0.18)` | `#755110` / `#FAF1D4` | Partially paid / Immune row / Replayed |
| `--status-unpaid-fg` / `bg` | `#FDA4AF` / `rgba(244, 63, 94, 0.18)` | `#9F1239` / `#FFE0E4` | Unpaid / Conflict / Error |
| `--focus-ring` | `#4ADE9E` | `#0B3D2E` | `:focus-visible` outline (`2px solid`, `3px` offset) |
| `--diagram-canvas` | `#FFFFFF` | `#FFFFFF` | Crisp light backing behind dark-ink SVG diagrams |

### 3.2 Typography

Self-hosted via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (zero third-party runtime font calls).

- `--font-display`: `'Geist Variable', 'Geist', 'Segoe UI', system-ui, sans-serif`
- `--font-body`: `'Geist Variable', 'Geist', 'Segoe UI', system-ui, sans-serif`
- `--font-mono`: `'Geist Mono Variable', 'Geist Mono', ui-monospace, SFMono-Regular, Consolas, monospace`

| Token | Value | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- |
| `--text-display` | `clamp(2.4rem, 5.1vw, 4.2rem)` | `700` | `1.04` | `-0.042em` |
| `--text-h1` | `clamp(1.95rem, 3.6vw, 3rem)` | `700` | `1.10` | `-0.035em` |
| `--text-h2` | `clamp(1.45rem, 2.4vw, 2.05rem)` | `650` | `1.15` | `-0.028em` |
| `--text-h3` | `1.0625rem` | `600` | `1.30` | `-0.015em` |
| `--text-lead` | `clamp(1.0625rem, 1.25vw, 1.1875rem)` | `400` | `1.60` | `-0.008em` |
| `--text-body` | `1rem` | `400` | `1.62` | `-0.005em` |
| `--text-ui` | `0.875rem` | `500` | `1.45` | `0` |
| `--text-mono-sm` | `0.75rem` | `500` | `1.40` | `+0.04em` |

### 3.3 Spacing, Radii, Layout & Motion

- **Spacing (4px base)**: `--space-1` (`0.25rem`) through `--space-9` (`6rem`).
- **Container**: `width: min(100% - 2 * clamp(1.25rem, 4vw, 2rem), 73.75rem)`.
- **Header height**: `--header-height: 4rem` (`64px`).
- **Radii (varied by role)**:
  - `--radius-xs: 6px` (tags, compact tab buttons, path pill)
  - `--radius-sm: 8px` (buttons, inputs, sidebar nav items)
  - `--radius-md: 12px` (KPI tiles, doc cards, tables, state boxes)
  - `--radius-lg: 18px` (`AppWindowShowcase`, bento grid frame, dialogs)
  - `--radius-pill: 9999px` (status badges, kicker pills, preset chips)
- **Motion**:
  - `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`
  - `--dur-fast: 140ms`, `--dur-base: 220ms`, `--dur-slow: 380ms`
  - `@media (prefers-reduced-motion: reduce)` forces `0.001ms` durations and flattens `rotateX`.

---

## 4. Information Architecture & Routes

| Route | View | Key Elements |
| --- | --- | --- |
| `/` | Home Overview | Left-aligned Hero -> Interactive `AppWindowShowcase` (3D subtle tilt) -> Asymmetric Bento (`7/5` + `5/7`) -> 4-tile Docs Index |
| `/demo` | Full Simulator | Page head + 8-state edge-state bar -> Flat `AppWindowShowcase` (`Portal NIM`, `Imunitas Impor`, `Ledger`) with URL sync (`?panel=`, `?case=`) |
| `/project` | Project Story | Narrative essay + anchored `#docs` index |
| `/project/brd` | BRD Reader | Sticky TOC, Markdown-rendered `BRD-{id,en}.md`, Download `.md`, Print A4 CSS, trace links |
| `/project/prd` | PRD Reader | Sticky TOC, Markdown-rendered `PRD-{id,en}.md`, Download `.md`, Print A4 CSS, trace links |
| `/project/srs` | SRS Reader | Selected `FR-004`, `FR-053`, `FR-038`, `FR-028` with test refs and trace links |
| `/project/diagrams` | System Diagrams | 4 bilingual SVG diagrams with native `<dialog>` zoom (`-` / `+` / `Fit` / `Esc`) |
| `/case-study` | Engineering Case Study | Sticky TOC + 5 chapters (`#architecture`, `#immunity`, `#ledger`, `#rbac`, `#scope`) |
| `*` | 404 Recovery | Clear recovery heading and link back to `/` |

---

## 5. Component & 8-State Contract

1. **`SiteHeader`**: Sticky `64px` opaque-matte bar. Left: `mark.svg` + `SALUTKU`. Center: 4 concise links (`Beranda`, `Simulator`, `Dokumentasi`, `Studi Kasus`). Right: Theme toggle (`Sun`/`Moon`), `ID / EN` toggle, `GitHub` external link, primary CTA `Coba Simulator`. Below `920px`, collapses nav into a native `<dialog class="mobile-drawer">` with `Esc` dismiss and focus restoration.
2. **`AppWindowShowcase` (`src/Simulator.jsx`)**:
   - WAI-ARIA `tablist` / `tab` / `tabpanel` with roving `tabIndex` (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
   - **Portal NIM**: Real `<label>`, `<input inputmode="numeric" maxLength={9}>`, `aria-invalid`, `aria-describedby`, preset chips, monogram avatar (`RP`/`BS`/`SR`), 3 KPI tiles, BRIVA copy button (`1.8s` confirmation). Supports all 8 states: `default` (`partial`/`multi`/`paid`), `hover`, `focus`, `active`, `disabled` (while loading), `loading` (`aria-busy="true"`), `empty`, `error` (`invalid`, `not-found` 404, `rate-limited` 429).
   - **Imunitas Impor**: Locked period metadata (`2026.2`, `2026-12-30`, `(NIM, periode, jenis_tagihan)`) and partial-commit preview table.
   - **Ledger Kasir**: Append-only `payment_transactions` table, live remaining balance, `+ Catat Cicilan Rp 250.000` (disabled with helper reason when `Rp 0`), `Simulasi Retry (Idempotency)` appending a `Replayed` row (`Rp 0` deducted), and Reset control.
3. **`RbacMatrix`**: Interactive 5-role selector (`super_admin`, `admin`, `admin_keuangan`, `admin_akademik`, `viewer`) updating a semantic permissions table with `aria-live="polite"`.
4. **`DiagramZoomDialog`**: Native `<dialog>` inside `src/Project.jsx` with `25%–300%` zoom, `Fit`, and `Esc` close.
