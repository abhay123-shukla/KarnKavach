# KarnKavach — Prompt Engineering & Iterative Build Log

This document records the iterative prompt-driven engineering workflow used to design, implement, test, and document **KarnKavach** (named after Karna's legendary protective armor, *Kavach*), a 100% client-side browser-based PII Data Sanitization & Redaction tool.

---

## Phase 1 — Architecture & Project Setup

### Objective
Establish a clean, modular Vite + React + TypeScript foundation with deterministic styling, test tooling, secret hygiene, and deployment configuration before writing application logic.

### Key Decisions & Artifacts
- **Toolchain**: Scaffolded Vite (`vite` + `@vitejs/plugin-react`), TypeScript (`strict` bundler configuration), `lucide-react`, and `@google/genai`.
- **High-Contrast Light Mode Palette**: Configured `tailwind.config.js` and `postcss.config.js` with Crisp Alabaster (`#F8FAFC`) canvas, Pure White (`#FFFFFF`) cards, Midnight Navy (`#0F172A`) text, Royal Blue (`#2563EB`) primary accent, Emerald (`#059669`) safe accent, and Amber/Crimson tokens for PII severity highlights.
- **Test Harness**: Configured Vitest with `jsdom` in `vite.config.ts` and `"test": "vitest run"` in `package.json`.
- **Modular Structure & Deployment**: Created the target directory layout (`src/engine/`, `src/services/`, `src/components/`, `tests/`), added `.env.example` (`VITE_GEMINI_API_KEY`) while excluding `.env` and `.env.*` in `.gitignore`, and configured `firebase.json` for Firebase Hosting (`dist` output + SPA rewrite to `/index.html`).

---

## Phase 2 — Core PII Detection, Validation & Redaction Engine

### Objective
Build an offline-first, zero-network-call detection and redaction engine in pure TypeScript with high precision and zero false positives on common lookalike numeric strings.

### Key Decisions & Artifacts
- **Checksum & Format Validators (`src/engine/validators.ts`)**:
  - `isValidLuhn`: Strips spaces/hyphens, enforces 13–19 digits, rejects degenerate all-identical digits (e.g., `0000000000000000`), and runs the mod-10 Luhn checksum so random 16-digit order IDs (e.g., `9876543210123456`) are never misclassified as payment cards.
  - `isValidIPv4`: Strictly checks 4 numeric octets in `0–255` and rejects invalid leading zeros (e.g., `192.168.01.1`) and out-of-range values (`999.999.1.1`).
  - `isValidIndianPAN`: Enforces strict `^[A-Z]{5}[0-9]{4}[A-Z]$`.
  - `isValidAadhaarFormat`: Validates 12-digit Aadhaar starting with `2–9` with optional consistent space or hyphen grouping every 4 digits.
- **Pre-Compiled Patterns & Types (`src/engine/patterns.ts`)**:
  - Defined `PIIType` (`EMAIL`, `PHONE`, `IP_ADDRESS`, `PAN`, `AADHAAR`, `CREDIT_CARD`), `RedactionMode` (`full`, `partial`, `pseudonymize`), `PIIMatch`, `RedactionResult`, and `PII_TYPE_META`.
  - Covered Indian `+91`/10-digit mobile numbers, international E.164/formatted phones, IPv4 & IPv6 addresses, PAN, Aadhaar, and 13–19 digit credit cards.
- **Redaction Engine & CSV Security (`src/engine/redactor.ts`)**:
  - `detectPII`: Evaluates enabled patterns, validates candidates, and resolves overlapping spans deterministically by priority (`CREDIT_CARD > AADHAAR > EMAIL > PAN > IP_ADDRESS > PHONE`, then longest span) to prevent double-replacements or corrupted offsets.
  - `redactText`: Implements Full Mask (`[REDACTED]`), Partial Mask (safe context preservation such as `XXXX-XXXX-XXXX-1234`, `XXXX-XXXX-1234`, `ABCDE****F`, `XXXXXX1234`, `ab***@domain.com`, `192.168.***.***`), and Consistent Pseudonymization (`EMAIL_01`, `PHONE_01`, `CARD_01`, `PAN_01`, `AADHAAR_01`, `IP_01` with deterministic `pseudonymMap`) plus `performance.now()` timing.
  - `escapeCsvCell` & `sanitizeCsvDocument`: Neutralizes spreadsheet formula-injection triggers (`=`, `+`, `-`, `@`, leading tabs/CR) and escapes RFC-4180 CSV delimiters.
- **Realistic Sample Datasets (`src/engine/samples.ts`)**:
  - Authored 4 noisy compliance scenarios (`Support Ticket`, `Clinical Note`, `Resume`, `Server Logs`) incorporating recurring identifiers, Luhn-valid cards alongside non-Luhn 16-digit order references, and invalid IP strings (`999.999.1.1`).

---

## Phase 3 — Automated Vitest Suite & Metadata-Only Gemini Compliance Advisor

### Objective
Guarantee engine correctness through automated unit tests and provide optional compliance guidance without ever transmitting raw text or PII off-device.

### Key Decisions & Artifacts
- **Comprehensive Unit Tests (`tests/validators.test.ts`, `tests/redactor.test.ts`)**:
  - 10 validator unit tests covering Visa/MasterCard/Amex cards, invalid Luhn checksums, all-zeros, IPv4 edge cases, PAN format rules, and Aadhaar format rules.
  - 8 redactor unit tests covering all 6 PII types, zero false positives on non-Luhn order IDs and invalid IPs, all 3 redaction modes, deterministic pseudonym counters, overlap resolution, type filtering, and CSV formula-injection neutralization.
- **Metadata-Only Compliance Advisor (`src/services/geminiAdvisor.ts`)**:
  - Integrated the official `@google/genai` SDK (`GoogleGenAI`) targeting `gemini-2.5-flash` with structured JSON schema output (`ComplianceAdvice`).
  - Enforced a strict privacy boundary: `getComplianceAdvice(counts, mode)` accepts only aggregate `Record<PIIType, number>` counts and `RedactionMode`, sanitizes counts to non-negative integers, and never handles raw document text or PII strings.
  - Implemented `buildLocalComplianceAdvice` as a zero-dependency client-side fallback when `VITE_GEMINI_API_KEY` is absent/placeholder, the browser is offline, or an API error occurs.

---

## Phase 4 — Accessible Classic Light Mode UI

### Objective
Deliver an ultra-responsive, XSS-safe, accessible Light Mode workspace with instant side-by-side visual diffing and local file import/export.

### Key Decisions & Artifacts
- **Security & Accessibility**: Zero usage of `dangerouslySetInnerHTML`—every highlighted raw match and replacement token renders as React `<mark>` elements with entity badges and tooltips. Used semantic `<header>`, `<main>`, and `<section>` landmarks, `aria-label` controls, `aria-live="polite"` regions, and `focus-visible:ring-2 focus-visible:ring-blue-600` keyboard focus rings.
- **Component Architecture**:
  - `src/components/Header.tsx`: Floating frosted-glass navbar featuring `KarnKavach` branding, `100% LOCAL` pulsing indicator, 3 view-switcher tabs (`01. Home`, `02. Sanitizer Studio`, `03. Audit & AI`) with live count badges, and scan speed pill.
  - `src/components/HomeView.tsx` & `src/components/Background3D.tsx`: Full-screen Three.js neural geodesic sphere + cyber-torus background behind a `KARNKAVACH` hero showcase explaining the Karna's Kavach inspiration.
  - `src/components/ControlBar.tsx`: 1-click sample loaders, local `.txt`/`.csv` drag-and-drop/`FileReader` upload + Clear, 3-mode segmented control, per-entity filter toggles with live counts, and 1-click export (copy with feedback, `.txt`/`.csv` download with `escapeCsvCell` protection, and `.json` audit report).
  - `src/components/DiffViewer.tsx`: Responsive 2-column side-by-side diff featuring a toggleable Highlighted Preview / `<textarea>` editor on the left and a read-only monospace sanitized preview on the right.
  - `src/components/AuditDashboard.tsx`: Live entity detection breakdown cards, deterministic Pseudonymization Mapping Table (in `pseudonymize` mode), and the opt-in **"Analyze Risk with Gemini AI (Metadata Only)"** card.
  - `src/App.tsx`: Initializes with the `Support Ticket` sample and uses `150ms` debounced scanning with `useMemo` for smooth 60fps interaction.
