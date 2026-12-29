# Aapka Astro — Production Consistency & Quality Implementation Report

**Project:** Aapka Astro (`https://www.aapkaastro.com/`)  
**Business Owner:** Acharya Niraj Kumar  
**Branch:** `fix/aapkaastro-production-quality` (branched from `main` at `0272ec5`, uncommitted & unpushed working tree kept locally for review)  
**Date:** 29 December 2026  

---

## Final Readiness Verdict (10-Point Release Preparation Table)

| # | Release Gate | Verdict | Basis / Blocker Classification |
|---|---|---|---|
| 1 | Implementation complete | **YES** | All pricing, duration, policy, Panchang, SEO/JSON-LD, assistant, language detection, `PanchangView` hook cleanup, CI secret removal, and Live TV AVIF/`sizes` image optimization implemented locally. |
| 2 | Local automated verification complete | **YES** | Final 5-stage `npm run verify` exited **`0`** (`0` ESLint errors / `738` warnings, `0` TS errors, **`793/793`** tests passed, `83/83` pages built, Stage 5 smoke tests passed). |
| 3 | CI credential hygiene resolved | **YES** | All hardcoded DB connection fallback literals removed from `.github/workflows/ci.yml` (now requires `secrets.DATABASE_URL` & `secrets.DIRECT_URL`, fails safely without echoing values, writes `0600` `.env.test` via Node, no UTF-8 BOM). Other tracked files (`docs/RELEASE.md`, `src/config/env.ts`, `tests/scriptGuards.test.ts`) confirmed dummy/redacted placeholders. |
| 4 | Staging credential rotation complete | **NO** | Requires Neon dashboard action by account owner (previously committed staging password must be treated as exposed; never modify production credentials). *(Blocker for safe CI & production sign-off; not rewritten in Git history.)* |
| 5 | Vercel Preview database isolation verified | **NOT VERIFIED** | `.vercel/` absent and `vercel` CLI not installed locally; remote Preview env vars cannot be inspected here. *(Blocker for write-based Preview QA & production merge.)* |
| 6 | Ready to commit | **YES** | Clean `git diff --check` (exit `0`), zero dependency/schema changes, zero credentials in added/untracked lines, full `npm run verify` exit `0`. |
| 7 | Ready to push feature branch | **NO** | Recommended **after** configuring GitHub Actions secrets `DATABASE_URL` and `DIRECT_URL` (and ideally rotating the staging password first) so the pushed branch triggers a green CI run instead of failing secret validation. |
| 8 | Ready for authenticated staging testing | **NO** | Blocked until Vercel Preview DB isolation is confirmed (item 5) and a Clerk-allowed staging/Preview domain with test keys is available. |
| 9 | Ready to merge into `main` | **NO** | Blocked pending items 4, 5, 8, green PR CI, owner diff review, and `Jyotish Prabhakar` / production CMS review confirmation. |
| 10 | Ready for production deployment | **NO** | Same production blockers as item 9; do not deploy yet. |

**Blocker separation:**
- **Before pushing `fix/aapkaastro-production-quality`:** Configure GitHub Actions Secrets `DATABASE_URL` and `DIRECT_URL` (pointing to the **rotated** Neon staging branch) so CI passes safely.
- **Before merging to `main` / deploying to production:** Rotate exposed staging DB password, verify Vercel Preview DB isolation, complete interactive Clerk-authenticated Customer & Admin staging QA, obtain green PR CI, confirm `Jyotish Prabhakar` vs `Praveen (3rd Level)`, and clear the 5 production CMS `legal` review flags individually via `/admin/content`.

---

## 1. Final Implementation Summary

- **Baseline:** Existing Next.js `16.3.5` + React `19.2.8` + Prisma `6.4.1` + Neon PostgreSQL + Clerk production application on `main` commit `0272ec5`.
- **Preservation policy:** Minimum-change additive strategy. Zero framework/dependency upgrades (`package.json` & `package-lock.json` untouched), zero database schema/migration changes, zero production DB writes, zero customer/lead/transaction modifications, zero commits/pushes/merges/deploys.
- **Core business requirements preserved & harmonized:**
  - **Four separate Vastu services:** Residential Vastu Shastra (**₹2,499**, enquiry `/vastu`), Corporate & Retail Vastu (**₹4,999**, enquiry `/vastu`), Industrial & Factory Vastu (**₹9,999**, enquiry `/vastu`), Comprehensive Vastu Consultation (Regular **₹25,000** | Offer **₹15,000**, checkout `/consult?product=vaastu`). Unpaid confidential corporate advisory remains separate on `/corporate-industrial-vastu-consultancy`.
  - **Astrology pricing:** Regular **₹2,100**, First-Time **₹1,051**, Saving **₹1,049** (approx. 50%). Existing `FIRST1051` and server-side eligibility logic preserved untouched.
  - **No fixed personal consultation duration:** Approved EN & HI flat-fee / no-per-minute / no-countdown messaging added without promising unlimited future sessions or removing internal scheduling slots / 15-minute no-show grace.
  - **Approved public policies:** Public `Pending Lawyer Review` / `Draft Version Pending` / `Internal Review Required` labels removed in EN & HI with zero added legal certification claims. Future CMS policy drafts still default to `pendingLawyerReview: true`.
  - **Panchang synchronization & Rahu Kaal:** Fixed homepage `"02:58 – –"` truncation (`sanitizePanchangTimeRange()`), synced live civil timezone + midnight rollover + `visibilitychange` + `focus` + safety interval, fixed `tomorrow` UTC drift on EN/HI routes, fixed `/api/panchang` city ID forwarding, and replaced hardcoded `"Auspicious Union"` with factual `yoga.auspicious`.
  - **Technical SEO:** Fixed 2 live `404` URLs in `sitemap.xml` (`/services/gemstones` → `/services/gemstone`, `/services/consultation` → `/services/live-consultation`), added `/vastu`, `/gemstones`, `/cookie-policy`, removed `/login` & `/signup`, added 6 missing `layout.tsx` metadata files with canonicals, removed `"Astrotalk"` competitor references (`0` matches in `src/`), and refined JSON-LD pricing (`ListPrice` + no `InStock` on enquiry-only Vastu tiers).

---

## 2. Newly Resolved Issues (Follow-up Pass)

| # | Priority | Issue | Resolution | Verification |
|---|---|---|---|---|
| 15 | CRITICAL | AI Assistant quoted outdated `2 hours` rescheduling / `2–3 business days` refund window (conflicting with approved `/refund-policy`) | Updated `src/lib/assistant/queryEngine.ts`, `knowledgeBase.ts`, `structuredContent.ts`, and `tests/assistantEvaluationSuite.test.ts` (Q16–Q20, Q39) to **4 hours prior notice** via WhatsApp/Email, **1–2 business days** standard verified eligible UPI refund, plus all service-specific exceptions and `/refund-policy` links across EN, HI, and Hinglish. Added intent guards in Section 2 (`pricing`) and Section 3 (`booking_process`) so reschedule/refund questions route cleanly to `refund_policy`. | `tests/assistantEvaluationSuite.test.ts` + `tests/productionConsistency.test.ts` (8 refund/reschedule regression queries) — PASS inside `793/793` |
| 16 | HIGH | `detectLanguage()` misclassified `"What are your consultation fees?"` as Hinglish | Removed English word `"fees"` from `hinglishTokens` in `src/lib/assistant/queryEngine.ts` and added genuine Hinglish markers (`aapki`, `kitni`, `mein`, `din`, `ghante`, `sakte`, `pehle`, etc.). | 12 EN/HI/Hinglish regression phrases in `tests/productionConsistency.test.ts` — PASS inside `793/793` |
| 17 | HIGH | Future policy drafts risked defaulting to approved when `contentSchemas.ts` / `contentStudioService.ts` were flipped to `false` | Restored default/fallback to `true` in `contentSchemas.ts` and `contentStudioService.ts` (removed from diff) so only the 10 explicitly seeded approved entries in `contentDefaults.ts` are `false`, while any **future** draft policy requires explicit review. Updated `ContentStudioClient.tsx` label to `"Public Review Label Removed (Owner Approved)"`. | `tests/clientManageableCollections.test.ts` + `tests/analyticsAndPrivacy.test.ts` — PASS |
| 18 | MEDIUM | JSON-LD did not expose regular `₹2,100` / `₹25,000` `ListPrice` or clearly separate enquiry-only Vastu tiers from online checkout | Updated `src/components/seo/JsonLd.tsx` with `UnitPriceSpecification` (`priceType: "https://schema.org/ListPrice"`) for `₹2,100` and `₹25,000`, separate standard returning `₹2,100` offer, and **no** `availability: InStock` on enquiry-only `₹2,499` / `₹4,999` / `₹9,999` tiers. Zero ratings/reviews added. | `tests/productionConsistency.test.ts` — PASS |
| 19 | HIGH | `PanchangView.tsx` triggered `148` ESLint warnings (`react-hooks/refs` & `set-state-in-render` inside `useMemo`) | Refactored to pure `useMemo` + `useEffect` state sync in `src/components/panchang/PanchangView.tsx`; cleaned unused imports across modified files. Reduced total repo ESLint warnings from `911` → `905` → **`738`** (`-173`, `0` warnings in `PanchangView.tsx`, `PanchangWidget.tsx`, `queryEngine.ts`, `realtimePanchang.ts`, `pricing-policy`, `refund-policy`, `cookie-policy`). | `npm run verify` Stage 1 (`0 errors, 738 warnings`) |

---

## 3. Corrected AI Assistant Refund Policy (Task 1)

Authoritative source: approved `/refund-policy`, `/pricing-policy`, and `/terms`.

- **Free rescheduling:** At least **4 hours prior notice** via WhatsApp (`+91 93112 15564`) or email.
- **Standard eligible verified UPI refund:** **1–2 business days** to the original source UPI account (e.g., duplicate verified payments).
- **Service-specific exceptions preserved verbatim in EN, HI, and Hinglish:**
  - Acharya Ji emergency rescheduling → priority reschedule or 100% refund.
  - Prolonged network disconnection where reconnection is impossible → reschedule or 100% refund within **24–48 business hours**.
  - Paid Kundli PDF (`₹501`) unresolvable generation failure → re-run or 100% refund within **24 hours**.
  - Consecrated gemstones & yantras → non-returnable after puja/shipping except transit damage with unboxing video proof.
  - Vastu audits → no cancellation once floor-plan analysis begins (updated blueprint may be sent within **12 hours**).
- **Tests updated (not weakened):** `tests/assistantEvaluationSuite.test.ts` (Q16–Q20, Q39) updated from obsolete `2 hours` / `2–3 business days` to match approved `/refund-policy`.
- **8 regression queries verified in `tests/productionConsistency.test.ts`:**
  - `"What is your refund policy?"`
  - `"How many hours before can I reschedule?"`
  - `"How long does a refund take?"`
  - `"Can I change my appointment?"`
  - `"मुझे रिफंड कितने दिन में मिलेगा?"`
  - `"अपॉइंटमेंट कितने घंटे पहले बदल सकते हैं?"`
  - `"Refund kitne din mein milega?"`
  - `"Appointment reschedule kaise kar sakte hain?"`
  - All 8 route to `intent: "refund_policy"`, state `4 hours` / `1–2 business days` (localized), preserve exceptions, link to `/refund-policy`, and never match obsolete standalone `2 hours` / `2–3 business days` (regex guard `(?<!\d)2 hours\b` avoids false-positive matching on `"12 hours"`).

---

## 4. Corrected Language Detection (Task 2)

- **Root cause:** `hinglishTokens` in `src/lib/assistant/queryEngine.ts` included `"fees"`, causing `"What are your consultation fees?"` to be tagged as `hinglish`.
- **Fix:** Removed `"fees"` from `hinglishTokens` and ensured genuine Hinglish vocabulary (`aapki`, `kitni`, `mein`, `din`, `ghante`, `sakte`, `pehle`, etc.) triggers Hinglish cleanly.
- **Verified regression phrases (12/12 passing):**
  - **EN:** `"What are your consultation fees?"`, `"Are you available today?"`, `"What is the price of a consultation?"`, `"How can I book an appointment?"`, `"What are your Vastu charges?"`
  - **HI:** `"आपकी परामर्श फीस कितनी है?"`, `"क्या आप आज उपलब्ध हैं?"`, `"वास्तु परामर्श का शुल्क कितना है?"`
  - **Hinglish:** `"Aapki consultation fees kitni hai?"`, `"Aaj appointment available hai kya?"`, `"Vastu consultation ka charge kya hai?"`, `"Refund kitne din mein milega?"`

---

## 5. Vastu Floor-Plan Upload Workflow Findings (Task 3)

- **Finding:** Inspected `HEAD:src/app/vastu/page.tsx` against the current working tree. The original upload box was an **inactive visual placeholder** — a bare `<div>` styled with `cursor-pointer`, with **no** `<input type="file">`, **no** `onChange`/`onDrop` handler, **no** `FormData`, and **no** upload API call.
- **Decision:** Retaining clear **WhatsApp floor-plan sharing instructions** avoids misleading customers with a non-functional upload box, introduces no new storage provider, and avoids exposing private property floor plans publicly. No genuine upload functionality was removed.

---

## 6. CMS Policy Review Status (Task 4)

- **Public pages (static code & rendered UI):** Zero `Pending Lawyer Review`, `Draft Version Pending`, or `Internal Review Required` labels rendered across `/pricing-policy`, `/refund-policy`, `/terms`, `/disclaimer`, `/cookie-policy`, and `/privacy-policy` (verified by unit test + all 11 browser screenshots).
- **Seeded defaults (`src/lib/content/contentDefaults.ts`):** The 10 existing owner-approved seeded legal entries are set to `pendingLawyerReview: false`.
- **Future drafts protection (`contentSchemas.ts` & `contentStudioService.ts`):** Schema default/fallback remains `true`, ensuring **future draft policies** are NOT automatically approved and still require explicit owner review.
- **Current Neon staging `content_entries` (`collection = 'legal'`) status — UPDATED (staging only):**
  - Before update, all **5** rows (`disclaimer`, `pricing-policy`, `privacy-policy`, `refund-policy`, `terms`) were confirmed to be Revision 1 (`"Initial launch seed from codebase defaults"`) matching `contentDefaults.ts` word-for-word, differing only in `pendingLawyerReview: true` (inside `dataEn` and `dataHi` JSON — zero draft wording inside `content`).
  - Full pre-update rollback backup saved outside the repo (`scratch/staging-legal-rollback-backup.json`).
  - Updated all 5 rows strictly on Neon **staging** (`ep-summer-...oler`, `IS_STAGING_ENVIRONMENT=true`) via `ContentModelService.saveEntry`: Revision 1 preserved, **Revision 2** created atomically, `AuditLog` (`CONTENT_ENTRY_UPDATED`) logged, `contentUnchanged: true` on all 5, and `pendingLawyerReview` set to **`false`** in both EN and HI.
  - **Production DB was NOT modified.**
- **Safe production CMS update procedure (when authorized, no unrestricted DB updates):**
  1. Owner signs in to `/admin/content` on production (or Clerk-allowed staging).
  2. Open **Legal** collection → edit each of the 5 existing approved entries individually (`privacy-policy`, `terms`, `disclaimer`, `pricing-policy`, `refund-policy`).
  3. Confirm copy matches owner-approved policies, uncheck **Pending Lawyer Review (EN & HI)**, save as a new revision (preserving revision history/audit trail), and verify public rendering.
  4. Do **not** run bulk SQL `UPDATE` scripts without a backup branch and explicit owner sign-off.

---

## 7. Database Environment Isolation Status (Task 5)

Redacted inspection only — **zero secrets, passwords, or full hostnames/connection strings disclosed.**

| Environment / File | Pooled DB Identity (redacted) | Direct DB Identity (redacted) | `IS_STAGING_ENVIRONMENT` | `RESEND_API_KEY` | `CHATBOT_PROVIDER` | Clerk Key Type | Isolated from Production? |
|---|---|---|---|---|---|---|---|
| Local `.env` | `ep-summer-...oler` (`9832a560`) | `1f3383d1` | `true` | unset | unset | `pk_live` | **YES** (staging branch) |
| Automated tests `.env.test` | `ep-summer-...oler` (`9832a560`) | `1f3383d1` | `true` | unset | unset | `pk_test` | **YES** (staging branch; no live emails) |
| Local `.env.local` | `ep-restles...oler` (`10ac4c23`) | unset | unset | unset | unset | `pk_live` | **NO — PRODUCTION DB** (never used for automated tests) |
| `.github/workflows/ci.yml` (lines 20–23, 50–76) | `secrets.DATABASE_URL` (no fallback) | `secrets.DIRECT_URL` (no fallback) | `true` | Required secrets validated non-empty & `postgres(tl)://` without printing | CI secrets | CI secrets | **YES** (fails safely if secrets missing) |
| Vercel Preview (remote) | *Not inspectable locally* | *Not inspectable locally* | *Not inspectable locally* | *Not inspectable locally* | *Not inspectable locally* | *Not inspectable locally* | **NOT VERIFIED** (`.vercel/` absent, `vercel` CLI unavailable; **no write-based preview tests run**) |

- **CI Credential Hygiene — RESOLVED (`.github/workflows/ci.yml`):**
  - Removed all hardcoded staging connection fallback literals from `.github/workflows/ci.yml` (other tracked files checked: `docs/RELEASE.md:105` redacted example, `src/config/env.ts:13` localhost default, `tests/scriptGuards.test.ts:38,65,92` confirmed dummy placeholder credentials).
  - Required GitHub Actions Secrets: **`DATABASE_URL`** (pooled Neon staging URL) and **`DIRECT_URL`** (direct Neon staging URL).
  - Missing or invalid secrets fail safely with `::error::` messages and `exit 1` without printing values. `.env.test` is written via Node (`JSON.stringify`, mode `0600`) with zero shell interpolation and no UTF-8 BOM.
- **Safe Staging Credential Rotation Procedure (dashboard action required — NO Git history rewrite, NO prod rotation):**
  1. In **Neon Console**, open the **staging branch only** (`ep-summer-...oler`) — **do NOT touch the production branch**.
  2. Reset/rotate the password for the staging database role (`neondb_owner` on the staging branch).
  3. Update affected staging integrations with the new pooled & direct connection strings:
     - GitHub → Repository Settings → Secrets and variables → Actions → update **`DATABASE_URL`** and **`DIRECT_URL`**.
     - Local developer `.env` and `.env.test` (never commit either).
     - Vercel → Environment Variables (**Preview** scope only, if using the same Neon staging branch).
  4. Verify one CI run on `fix/aapkaastro-production-quality` passes `npm run verify` using the rotated secrets.
- **Exact procedure to isolate Vercel Preview:**
  1. In Vercel Project Settings → **Environment Variables**, filter by **Preview**.
  2. Set `DATABASE_URL` and `DIRECT_URL` (Preview scope only) to the dedicated Neon **staging** branch (not the production endpoint).
  3. Set `IS_STAGING_ENVIRONMENT=true` (Preview scope only) and omit or use sandbox keys for `RESEND_API_KEY` / live payment webhooks.
  4. Use Clerk **Development / Test** keys (`pk_test` / `sk_test`) on Preview domains if testing interactive sign-in.
  5. Trigger a fresh Preview deployment and verify `/api/health` and non-destructive read before running any write-based staging QA.

---

## 8. Pricing Structured Data Verification (Task 6)

Inspected `src/components/seo/JsonLd.tsx` (lines 17–371):
- `LocalBusinessJsonLd` (`ProfessionalService`):
  - `priceRange: "₹501 - ₹25,000"`
  - **1-on-1 Vedic Astrology (First-Time Promotional Offer):** `price: "1051"`, `priceSpecification` includes both `1051` promo and `2100` with `priceType: "https://schema.org/ListPrice"`.
  - **1-on-1 Vedic Astrology (Standard Returning Rate):** `price: "2100"`.
  - **Residential (`2499`), Corporate & Retail (`4999`), Industrial & Factory (`9999`):** Explicitly labelled `(Enquiry Service)` with no online payment claim.
  - **Comprehensive Vastu Consultation:** `price: "15000"`, `priceSpecification` includes both `15000` promo and `25000` with `priceType: "https://schema.org/ListPrice"`.
  - **Janam Kundli Full PDF Report:** `price: "501"`.
- `ConsultationServicesJsonLd` (`ItemList`):
  - Separate `Service` entries for Astro (`₹1,051` / `₹2,100` `ListPrice`), Residential (`₹2,499`), Corporate & Retail (`₹4,999`), Industrial & Factory (`₹9,999`), and Comprehensive Vastu (`₹15,000` / `₹25,000` `ListPrice`).
  - **No `availability: "https://schema.org/InStock"`** on enquiry-only Vastu tiers (`InStock` appears only on the downloadable `Product` Kundli PDF Report).
  - **Zero** fabricated `AggregateRating` / `Review` schema.
- `FAQSection.tsx` emits synchronized `FAQPage` JSON-LD matching visible EN/HI FAQ items (including the no-fixed-duration question).

---

## 9. Categorized ESLint Warnings (Task 7)

Progress: **`911` (baseline) → `905` (first pass) → `738` (current, `-173` total, `0` errors)**. No ESLint rules were disabled.

| Rule / Category | Count | Practical Impact | Status / Scope |
|---|---|---|---|
| `@typescript-eslint/no-explicit-any` | `369` | Medium (type safety) | Pre-existing across legacy pages/APIs (not refactored under minimum-change scope) |
| `@typescript-eslint/no-unused-vars` | `301` | Low (dead imports/vars) | Pre-existing; cleaned in modified files (`0` in `PanchangWidget`, `PanchangView`, `queryEngine`, `realtimePanchang`, `pricing-policy`, `refund-policy`, `cookie-policy`) |
| `@next/next/no-img-element` | `42` | Medium (image optimization) | Pre-existing raw `<img>` elements |
| `react-hooks/exhaustive-deps` | `7` | Medium (stale closure risk) | Pre-existing in `BookingsQueueClient.tsx`, `page.tsx`, `ReelsManagerClient.tsx`, `ClientConsultationStatusView.tsx`, `RevisionHistoryModal.tsx`, `LiveTvBroadcastModal.tsx`, `LiveTvHomeStrip.tsx` |
| `prefer-const` | `7` | Low | Pre-existing |
| `@next/next/no-location-assign-relative-destination` | `4` | Low | Pre-existing |
| `react-hooks/purity` | `3` | Medium | Pre-existing (outside modified Panchang files) |
| `react-hooks/immutability` | `2` | Medium | Pre-existing (outside modified Panchang files) |
| `@next/next/no-before-interactive-script-outside-document` | `1` | Low/Medium | Pre-existing |
| Multi-line / other lint parser warnings | `2` | Low | Pre-existing |
| `react-hooks/refs` & `react-hooks/set-state-in-render` | **`0`** | High | **RESOLVED (`148` warnings eliminated in `PanchangView.tsx`)** |

**Modified Panchang & core files warning counts (from Stage 1 log):**
- `PanchangWidget.tsx`: **`0`** (all timers, `visibilitychange`, `focus`, and 5-min fallback interval properly cleaned up on unmount)
- `PanchangView.tsx`: **`0`** (down from `148`)
- `queryEngine.ts`: **`0`**
- `realtimePanchang.ts`: **`0`**
- `pricing-policy/page.tsx`: **`0`**
- `refund-policy/page.tsx`: **`0`**
- `cookie-policy/page.tsx`: **`0`**
- `vastu/page.tsx`: `3` (pre-existing)
- `disclaimer/page.tsx`: `2` (pre-existing)
- `terms/page.tsx`: `2` (pre-existing)
- `consult/page.tsx`: `33` (pre-existing `any` / `unused-vars` / `img`)

---

## 10. Complete Automated Test Results (Task 9)

Executed final **full** `npm run verify` (`node scripts/verify.js`) against staging DB (`ep-summer-...oler`, `IS_STAGING_ENVIRONMENT=true`) after all Task 1–4 edits:

| Stage | Command / Check | Exact Result | Status |
|---|---|---|---|
| **1. ESLint Static Code Analysis** | `eslint src/ --max-warnings=1000` | `738 problems (0 errors, 738 warnings)` | **PASS** |
| **2. TypeScript Compiler Typechecking** | `tsc --noEmit` | `0 errors` | **PASS** |
| **3. Automated Test Suites** | `tsx --env-file=.env.test --test --test-concurrency=1 tests/**/*.test.ts` | **`tests 793`, `suites 199`, `pass 793`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, `duration_ms 1054932.5478` (~17.6 min)** | **PASS** |
| **4. Next.js Production Build** | `node scripts/build.js --staging` (`next build`) | `Compiled successfully in 2.7s`, `Generating static pages using 7 workers (83/83) in 4.7s` | **PASS** |
| **5. Smoke Tests (`next start :3099`)** | 14 pages `200`, 4 legacy redirects `308 → /know-your-rashi`, 2 `/admin*` redirects `307`, `/api/health` | All 21 checks passed (`/api/health`: `healthy`, commit `0272ec5`, `NODE_ENV=production`) | **PASS** |
| **Overall Exit Code** | `npm run verify` | **`0`** | **PASS** |

*(Note: `/api/health` prints `Env: production` because `next start` sets `NODE_ENV=production`, while Stage 5 runs with `IS_STAGING_ENVIRONMENT: "true"` against the staging build.)*

---

## 11. Actual Performance Results — Lighthouse 13.9.1 (Task 8)

Lab measurements executed against the rebuilt production bundle (`127.0.0.1:3106`, Lighthouse `13.9.1`). **These are laboratory measurements, not real-user CrUX field metrics.**

*(Prior `main` baseline mobile `/` was: Perf `63`, A11y `90`, SEO `100`, LCP `3.1s`, TBT `1410ms`, CLS `0`.)*

| Page | Form Factor | Perf | A11y | SEO | FCP | LCP (ms) | TBT | CLS | SI | Total / JS / Img | LCP Element |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` (Run 1) | Mobile | 95 | 90 | 100 | 1.2s | 2.6s (2570) | 110ms | 0 | 3.7s | 3264 / 621 / 2066 KB | `hero-architecture.svg` |
| `/` (Run 2) | Mobile | 91 | 90 | 100 | 1.2s | 2.6s (2645) | 101ms | 0 | 6.1s | — | `hero-architecture.svg` |
| `/` (Run 3) | Mobile | 95 | 90 | 100 | 1.2s | 2.6s (2563) | 94ms | 0 | 3.7s | — | `hero-architecture.svg` |
| **`/` (Median of 3)** | **Mobile** | **95** | **90** | **100** | **1.2s** | **2.6s (2570)** | **101ms** | **0** | **3.7s** | — | — |
| `/consult` | Mobile | 97 | 87 | 100 | 1.7s | 1.7s (1721) | 80ms | 0 | 3.5s | 1914 / 609 / 648 KB | Hero/intro `<p>` |
| `/vastu` | Mobile | 77 | 86 | 100 | 1.2s | 6.2s (6240) | 104ms | 0 | 2.7s | 1679 / 614 / 539 KB | `LiveTvBroadcastModal` `<img>` |
| `/panchang` | Mobile | 74 | 93 | 100 | 1.2s | 6.4s (6389) | 191ms | 0 | 3.0s | 1720 / 642 / 539 KB | `LiveTvBroadcastModal` `<img>` |
| `/kundli-generator` | Mobile | 76 | 87 | 100 | 1.2s | 6.3s (6313) | 92ms | 0 | 2.8s | 1703 / 633 / 539 KB | `LiveTvBroadcastModal` `<img>` |
| `/corporate-industrial-vastu-consultancy` | Mobile | **100** | **100** | **100** | 1.2s | **1.2s (1209)** | **11ms** | **0** | 1.2s | 917 / 408 / 18 KB | `<h1>` |
| `/` | Desktop | 68 | 90 | 100 | 0.3s | 6.0s (6025) | 0ms | 0.075 | 2.8s | 3499 / 654 / 2243 KB | `<p>` painted after modal/hydration |
| `/consult` | Desktop | 97 | 87 | 100 | 0.8s | 0.8s (818) | 0ms | 0 | 1.5s | — | — |
| `/vastu` | Desktop | 93 | 86 | 100 | 0.3s | 1.7s (1671) | 0ms | 0 | 1.2s | — | — |
| `/panchang` | Desktop | 92 | 93 | 100 | 0.3s | 1.7s (1716) | 0ms | 0.002 | 1.3s | — | — |

- **Live TV Modal Image Optimization (Task 3 — KEPT):**
  - Source JPEG: `public/images/kaal-ki-chaal-broadcast.jpg` (`316,779 B` / `309.4 KB`).
  - Clarification on earlier `539 KB` figure: `resource-summary` summed `/images/logo.png` (`472 KB`, untouched under minimum-change scope) + the modal image (`69.1 KB` WebP).
  - Applied `sizes="(max-width: 640px) 92vw, 520px"` in `src/components/home/LiveTvBroadcastModal.tsx` and `formats: ["image/avif", "image/webp"]` in `next.config.ts` (popup timing `delayMs=1000`, layout, CTAs, close button, and `BrandedPreloader` unchanged).
  - **Before vs After comparison (`network-requests` & Lighthouse `13.9.1`):**

| View | Transfer Size (Before → After) | Format / Width | LCP (Before → After) | Perf (Before → After) | Visual Check |
|---|---|---|---|---|---|
| `/` Desktop | `69,127 B` (`67.5 KB`) → **`22,226 B` (`21.7 KB`, `-68%`)** | WebP `w=1080` → AVIF `w=640` | `6.0s` (`6025ms`) → **`5.2s` (`5179ms`, `-846ms`)** | `68 → 68` | Crisp |
| `/` Mobile (3-run median) | `69,127 B` (`67.5 KB`) → **`27,753 B` (`27.1 KB`, `-60%`)** | WebP `w=2048` → AVIF `w=750` | `2.6s` (`2570ms`) → **`2.6s` (`2560ms`)** *(runs: `9172ms` cold AVIF, `1593ms`, `2560ms`)* | `95 → 95` *(runs: `73, 95, 95`; CLS `0` median)* | Crisp |
| `/vastu` Mobile | `69,127 B` → **`27,752 B` (`-60%`)** | WebP `w=2048` → AVIF `w=750` | `6.2s` (`6240ms`) → **`6.0s` (`6014ms`, `-226ms`)** | `77 → 77` (TBT `104 → 89ms`) | `tv_modal_after.png` crisp |
| `/panchang` Mobile | `69,127 B` → **`27,752 B` (`-60%`)** | WebP `w=2048` → AVIF `w=750` | `6.4s` (`6389ms`) → **`6.2s` (`6176ms`, `-213ms`)** | `74 → 74` (TBT `191 → 188ms`) | Crisp |
| `/kundli-generator` Mobile | `69,127 B` → **`27,752 B` (`-60%`)** | WebP `w=2048` → AVIF `w=750` | `6.3s` (`6313ms`) → **`6.1s` (`6090ms`, `-223ms`)** | `76 → 77` (TBT `92 → 85ms`) | Crisp |

  - Single fetch per load (zero duplicate downloads). Remaining `~6.0s` mobile LCP on `/vastu`, `/panchang`, `/kundli-generator` is driven by the intentional `delayMs=1000` modal insertion timing, not image bytes.
- **Preloader inspection (`src/components/layout/BrandedPreloader.tsx`):** `PRELOADER_MIN_DISPLAY_MS = 1400` + `PRELOADER_FADE_DURATION_MS = 380` = `1,780ms` on cold first-load sessions only (skipped on internal navigations via `sessionStorage` and on `/corporate-industrial-vastu-consultancy`). Left unchanged pending owner UX approval.
- **Accessibility audits reported by Lighthouse on non-corporate pages:** `color-contrast`, `label`, `target-size` (plus `heading-order` on `/vastu` and `/kundli-generator`). Left untouched to avoid broad visual styling changes outside this maintenance pass.

---

## 12. Interactive Authentication Testing Results (Task 10)

**Status: `NOT VERIFIED`** — Clerk production domain restrictions reject `127.0.0.1` (`400`/`403` console responses). Per security rules, authentication was not bypassed and Clerk config was not weakened.

| Workflow | Status | Reason / Note |
|---|---|---|
| Customer login / first-time vs returning UI checkout / slot pick / UTR submit / history / logout | **NOT VERIFIED** | Blocked by Clerk prod domain restriction on `127.0.0.1` (HTTP `307` alone only proves route gating, not authenticated flow) |
| Admin login / dashboard / leads / Vastu & corporate enquiries / payment verify & reject / Content Studio / pricing manager / logout | **NOT VERIFIED** | Blocked by Clerk prod domain restriction on `127.0.0.1` (server-side unit/integration tests pass on staging DB) |
| Real Resend email delivery & real UPI payments | **NOT VERIFIED** | Prohibited during testing (`RESEND_API_KEY` unset in `.env.test`) |

**Remaining staging verification steps:**
1. Confirm Vercel Preview uses Neon staging DB + `IS_STAGING_ENVIRONMENT=true` + Clerk test keys (Section 7).
2. Run a full Customer pass using a synthetic test account (no real payment, synthetic UTR).
3. Run a full Admin pass: verify/reject test booking, confirm `/vastu` & corporate enquiry rows appear, update the 5 CMS `legal` entries to `pendingLawyerReview: false`, and log out.

---

## 13. Final Regression, Visual Review & Remaining Unverified Items (Task 11)

All 11 post-preloader screenshots captured in artifact dir `C:\Users\anmol\.gemini\antigravity\brain\38dce4e4-16b3-4431-82d2-da75d512f77a\`:
- `final_home_desktop.png` *(Note honestly: captures the owner-requested immediate `LiveTvBroadcastModal` `"Kaal Ki Chaal"` overlay sitting over the homepage hero — it does not show the unobstructed hero slide; `final_home_mobile.png` and `final_home_hindi.png` verify the hero cleanly)*
- `final_home_mobile.png` *(Clean Slide 1 Navy/Gold Corporate Vastu hero, zero overflow, crisp `hero-architecture.svg`)*
- `final_home_hindi.png` *(Hindi homepage verified)*
- `final_consult_desktop.png` & `final_consult_mobile.png`
- `final_vastu_desktop.png` & `final_vastu_mobile.png`
- `final_pricing_policy.png` & `final_refund_policy.png`
- `final_panchang.png` (plus `pq_after_home_panchang_hi_1440.png` showing complete `02:58 सायं – 04:15 सायं` Rahu Kaal)
- `final_corporate_vastu.png`

**Automated DOM assertions across all 11 views:** `overflow: 0`, `hasPendingLawyer: false`, `hasHydrationErr: false`, `pageErrors: []`. Only console errors observed were Clerk `400`/`403` domain restriction messages on `127.0.0.1`. Earlier 32-route HTTP matrix confirmed all 28 active public routes `200`, old sitemap typos `/services/gemstones` & `/services/consultation` `404`, and `/admin*` `307`.

**External / Unverified items remaining:**
- Interactive signed-in Clerk Customer & Admin browser testing (Section 12).
- Real-user field Core Web Vitals (CrUX / Search Console / Vercel Speed Insights).
- External SEO reports (Moz DA/PA/Spam Score, GSC indexing/coverage, backlink profile).
- Live Resend email delivery & live UPI bank settlement.
- `Jyotish Prabhakar` credential vs `Praveen (3rd Level)` certificate (flagged pending client confirmation since PR #9).

---

## 14. Files Modified & Created

- **Modified (41 files):** `.github/workflows/ci.yml`, `next.config.ts`, `src/app/account/page.tsx`, `src/app/admin/content/ContentStudioClient.tsx`, `src/app/admin/pricing/PricingManagerClient.tsx`, `src/app/api/panchang/route.ts`, `src/app/consult/page.tsx`, `src/app/cookie-policy/page.tsx`, `src/app/disclaimer/page.tsx`, `src/app/hi/panchang/tomorrow/page.tsx`, `src/app/layout.tsx`, `src/app/panchang/tomorrow/page.tsx`, `src/app/pricing-policy/page.tsx`, `src/app/refund-policy/page.tsx`, `src/app/services/[slug]/page.tsx`, `src/app/services/page.tsx`, `src/app/sitemap.ts`, `src/app/terms/page.tsx`, `src/app/vastu/page.tsx`, `src/components/home/FAQSection.tsx`, `src/components/home/Hero.tsx`, `src/components/home/LiveTvBroadcastModal.tsx`, `src/components/home/PanchangWidget.tsx`, `src/components/home/ServicesGrid.tsx`, `src/components/home/WhyAapkaAstro.tsx`, `src/components/kundli/DashaTimeline.tsx`, `src/components/layout/Navbar.tsx`, `src/components/panchang/PanchangView.tsx`, `src/components/seo/JsonLd.tsx`, `src/config/placeholderContent.ts`, `src/lib/assistant/knowledge/structuredContent.ts`, `src/lib/assistant/knowledgeBase.ts`, `src/lib/assistant/queryEngine.ts`, `src/lib/astrology/realtimePanchang.ts`, `src/lib/content/contentDefaults.ts`, `src/lib/services/consultationBilling.ts`, `src/lib/services/consultationDiscountService.ts`, `tests/analyticsAndPrivacy.test.ts`, `tests/assistantEvaluationSuite.test.ts`, `tests/billing.test.ts`, `tests/clientManageableCollections.test.ts`.
- **Untracked / Created (8 files):** `docs/PRODUCTION_CONSISTENCY_REPORT.md`, `src/app/consult/layout.tsx`, `src/app/contact/layout.tsx`, `src/app/kundli-generator/layout.tsx`, `src/app/kundli-matching/layout.tsx`, `src/app/services/layout.tsx`, `src/app/vastu/layout.tsx`, `tests/productionConsistency.test.ts`.
- **Deleted:** None.
- **Dependencies / lockfiles:** Unchanged (`package.json`, `package-lock.json`).
- **Database schema / migrations / production records:** Unchanged.

---

## 15. Remaining Production Risks

1. **Exposed staging DB password (rotation pending):** Hardcoded fallbacks have been removed from `.github/workflows/ci.yml`, but the **previously committed staging password must still be rotated** in Neon Console (staging branch only) and updated in GitHub Actions secrets `DATABASE_URL` & `DIRECT_URL`.
2. **Vercel Preview DB isolation (`NOT VERIFIED`):** Must verify Preview env vars point to Neon staging before any write-based preview tests.
3. **Production CMS `legal` rows still hold `pendingLawyerReview: true`:** Staging is updated (Revision 2, content unchanged); production must be updated individually via `/admin/content` after owner approval.
4. **`/images/logo.png` (`472 KB`) & `LiveTvBroadcastModal` `delayMs=1000`:** Modal image itself is now `22–28 KB` AVIF; remaining `~6.0s` mobile LCP reflects modal timing and overall page weight (left untouched under minimum-change scope).
5. **Pre-existing accessibility (`color-contrast`, `label`, `target-size`, `heading-order`) & `738` ESLint warnings:** Recommend scheduling a dedicated follow-up hardening sprint.
6. **Next.js `16` `middleware.ts` → `proxy.ts` notice:** Informational deprecation warning; leave for a dedicated upgrade PR.
7. **Pending content verification (Task 5):** Confirm whether Acharya Niraj Kumar also holds `"Jyotish Prabhakar"` alongside the IRIW `"Praveen (3rd Level)"` certificate. Existing entry preserved unchanged.

---

## 16. Git Status (Uncommitted Local Working Tree)

- **Branch:** `fix/aapkaastro-production-quality` (base HEAD: `0272ec5`)
- **Diff summary:** `41 files changed, 1275 insertions(+), 554 deletions(-)`
- **Untracked files:** 8 files listed in Section 14
- **Whitespace / conflict check:** `git diff --check` exited `0` (clean)
- **Protections respected:** No commit, no push, no merge, no deployment, no production DB writes, no secrets added in new/untracked lines.

---

## 17. Deployment Procedure (After Owner Approval)

1. Review `git diff` and confirm all business-owner copy/pricing points and `Jyotish Prabhakar` decision.
2. Confirm Vercel Preview isolation (Section 7) and remove fallback DB literals from `.github/workflows/ci.yml` (separate commit or approved cleanup).
3. Stage and commit the approved changes on `fix/aapkaastro-production-quality` and push the branch to GitHub.
4. Open a Pull Request into `main`; verify full GitHub Actions CI passes on the PR.
5. Complete interactive Clerk-authenticated Customer & Admin staging verification on the Preview deployment (Section 12).
6. Merge PR to `main` (Vercel deploys automatically).
7. Post-deploy live checks: `/`, `/vastu`, `/consult`, `/panchang`, `/pricing-policy`, `/refund-policy`, `/corporate-industrial-vastu-consultancy`, `/sitemap.xml`, `/robots.txt`, `/api/health`, and `/admin` unauthenticated redirect.
8. Individually update the 5 CMS `legal` entries in `/admin/content` to clear `pendingLawyerReviewEn/Hi` (preserving revision history).

---

## 18. Rollback Procedure

- **Immediate Vercel rollback (zero downtime):** In Vercel → Deployments → select the previous production deployment corresponding to `main` commit **`0272ec5`** (rollback tag `pre-corporate-priority` exists at `39c7525`) → **Promote to Production**.
- **Git rollback (if merged):** `git revert <merge-commit>` on a hotfix branch and merge via PR (never force-push `main`).
- **Database rollback:** **Not required** — this change set contains zero schema changes, zero migrations, and zero automated writes to production data.
