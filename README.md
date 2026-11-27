# KarnKavach

**100% Client-Side Browser-Based PII Data Sanitization & Audit Engine**

Named after Karna's legendary protective armor (*Kavach*), **KarnKavach** shields sensitive data by detecting, validating, highlighting, and redacting Personally Identifiable Information (PII) directly inside your browser using pure TypeScript. Raw documents and sensitive tokens never touch a backend server.

---

## Privacy Guarantee (Zero-Server Architecture)

- **100% Local Execution**: All regex scanning, Luhn checksum verification, IPv4 validation, interval overlap resolution, file parsing (`FileReader`), and export generation run entirely in browser memory.
- **Zero Raw Data Transmission**: Even when using the optional **Gemini AI Compliance Advisor**, only **aggregate numeric entity counts** (e.g., `{ EMAIL: 2, CREDIT_CARD: 1 }`) and the selected redaction mode are sent—**zero raw text or PII strings ever leave your browser**.
- **Offline Ready**: When `VITE_GEMINI_API_KEY` is omitted or the browser is offline, KarnKavach seamlessly uses its built-in DPDP Act 2023 / GDPR compliance heuristic.

---

## Features Mapped to Requirements

- **6 Validated PII Entity Types**:
  - `CREDIT_CARD` — 13–19 digit cards (Visa, MasterCard, Amex) verified with the **Luhn mod-10 checksum** (eliminating false positives on random 16-digit order IDs like `9876543210123456`).
  - `AADHAAR` — 12-digit Indian Aadhaar numbers starting with `2–9` (plain, spaced, or hyphenated).
  - `PAN` — Strict 10-character Indian PAN (`^[A-Z]{5}[0-9]{4}[A-Z]$`).
  - `EMAIL` — Standard email addresses.
  - `PHONE` — Indian `+91` / 10-digit mobile numbers and international phone formats.
  - `IP_ADDRESS` — Strict IPv4 octet validation (`0–255`, rejecting invalid values like `999.999.1.1`) and IPv6 addresses.
- **3 Redaction Modes**:
  - **Full Mask**: Replaces sensitive values with `[REDACTED]`.
  - **Partial Mask**: Preserves safe context (`XXXX-XXXX-XXXX-1234`, `XXXX-XXXX-1234`, `ABCDE****F`, `XXXXXX1234`, `ab***@domain.com`, `192.168.***.***`).
  - **Consistent Pseudonymization**: Deterministically maps recurring identical values to stable tokens (`EMAIL_01`, `PHONE_01`, `CARD_01`, `PAN_01`, `AADHAAR_01`, `IP_01`) and displays a live mapping table.
- **Side-by-Side Diff View**:
  - Left panel with toggleable **Highlighted Preview** (`<mark>` badges + entity tags + tooltips) and editable **`<textarea>`**.
  - Right panel with read-only monospace **Sanitized Output** highlighting every replacement token.
- **Local File Upload & Safe 1-Click Export**:
  - Drag-and-drop or browse `.txt` and `.csv` files locally via `FileReader`.
  - Copy sanitized output, download sanitized `.txt` or `.csv` (with `escapeCsvCell` formula-injection protection against `=`, `+`, `-`, `@`), and export a `.json` audit report.
- **1-Click Noisy Sample Datasets**:
  - `Support Ticket` (loaded by default), `Clinical Note`, `Resume`, and `Server Logs`.

---

## Architecture & Evaluation Highlights

- **Code Quality**: Clean separation across `src/engine/` (pure detection & redaction), `src/services/` (optional metadata-only advisor), `src/components/` (stateless UI panels), and `tests/`.
- **Security**: Zero `dangerouslySetInnerHTML`; React JSX element slicing prevents XSS, and CSV exports sanitize every cell via `escapeCsvCell` / `sanitizeCsvDocument`.
- **Efficiency**: Pre-compiled regexes, $O(N)$ single-pass segment assembly, deterministic overlap resolution (`CREDIT_CARD > AADHAAR > EMAIL > PAN > IP_ADDRESS > PHONE`), `150ms` input debouncing, and live `performance.now()` timing.
- **Testing**: 18 Vitest unit tests (`tests/validators.test.ts` and `tests/redactor.test.ts`) verifying validators, redaction modes, zero false positives, overlap safety, and CSV injection protection.
- **Accessibility**: High-contrast Light Mode (`#F8FAFC` / `#FFFFFF` / `#0F172A` / `#2563EB`), semantic `<header>` / `<main>` / `<section>` landmarks, `aria-label` controls, `aria-live="polite"` counters, and `focus-visible` keyboard rings.
- **Google Services**: Optional `@google/genai` (`gemini-2.5-flash`) metadata-only DPDP Act 2023 / GDPR risk advisor with offline heuristic fallback, plus ready-to-deploy `firebase.json` for Firebase Hosting.

---

## Project Structure

```text
kavach-pii/
├── firebase.json               # Firebase Hosting config (dist + SPA rewrite)
├── .env.example                # Optional VITE_GEMINI_API_KEY template
├── PROMPT_LOG.md               # 4-phase iterative prompt engineering log
├── src/
│   ├── engine/
│   │   ├── patterns.ts         # PII types, metadata, and pre-compiled regexes
│   │   ├── validators.ts       # Luhn, IPv4, PAN, and Aadhaar validators
│   │   ├── redactor.ts         # Detection, overlap resolution, 3 modes & CSV safety
│   │   └── samples.ts          # 4 realistic noisy compliance sample datasets
│   ├── services/
│   │   └── geminiAdvisor.ts    # Metadata-only @google/genai advisor + fallback
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── HomeView.tsx
│   │   ├── Background3D.tsx
│   │   ├── CyberTiltCard.tsx
│   │   ├── ControlBar.tsx
│   │   ├── DiffViewer.tsx
│   │   └── AuditDashboard.tsx
│   └── App.tsx
└── tests/
    ├── validators.test.ts
    └── redactor.test.ts
```

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Enable Gemini metadata-only compliance insights
cp .env.example .env
# Add your Gemini API key to .env (never committed; ignored by .gitignore)

# 3. Start local development server
npm run dev

# 4. Run automated Vitest unit tests
npm test -- --run

# 5. Create production build
npm run build
```
