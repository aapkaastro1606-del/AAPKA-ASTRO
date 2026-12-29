# System Diagnostics & Architectural Audit Report

**Date:** 2026-10-15  
**Domain Audited:** `https://www.aapkaastro.com`  
**Database Target:** Neon Serverless PostgreSQL (`ep-restless-wildflower-b4r94suj...`)  
**Designated Platform Owner:** `aapkaastro1606@gmail.com` (from `OWNER_EMAIL`)

---

## 1. Executive Verdict

> [!CAUTION]
> **STOPPING RULE TRIGGERED: Clerk production not configured**
>
> Probing the live domain `https://www.aapkaastro.com` proves with 100% certainty that the production site is running a **Clerk Development/Test instance** (`pk_test_...` pointing to `profound-cicada-9694.clerk.accounts.dev`).
>
> Because development instances issue session cookies scoped to `clerk.accounts.dev`, modern web browsers (Chrome, Safari, Edge) treat them as cross-site third-party cookies on `www.aapkaastro.com` and block them during navigation. As a result:
> - The browser JavaScript SDK holds the session token in memory and reports the user is signed in.
> - Server components and route handlers receive no session cookies and evaluate `auth().userId === null`.
> - Navigating to `/admin/bookings` triggers an infinite redirect bounce between `/login?redirect_url=/admin/bookings` and the "Signed In Successfully" interstitial.
>
> **Per specification: No code workarounds are permitted. The production environment must be configured with real Clerk production keys and custom DNS CNAME records.**

---

## 2. Runtime Environment & Clerk Audit

| Probe Point | Live Production State | Local Environment State | Status |
| :--- | :--- | :--- | :--- |
| **Clerk Key Mode** | `TEST` (prefix `pk_test_...`) | `TEST` (prefix `pk_test_...`) | ⚠️ **MISCONFIGURED ON LIVE DOMAIN** |
| **Publishable Key Prefix** | `pk_test_cHJv...` | `pk_test_cHJv...` | Decodes to `profound-cicada-9694.clerk.accounts.dev$` |
| **CLERK_SECRET_KEY** | Present (`true`) | Present (`true`, prefix `sk_test_...`) | Development secret key |
| **CLERK_WEBHOOK_SECRET**| Configured in DB tracker | Configured (`true`, prefix `whsec_...`) | Active |
| **OWNER_EMAIL** | Set to `aapkaastro1606@gmail.com` | Set to `aapkaastro1606@gmail.com` | ✅ Verified |
| **Satellite Variables** | `NEXT_PUBLIC_CLERK_IS_SATELLITE=false`<br>`NEXT_PUBLIC_CLERK_DOMAIN="aapkaastro.com"` | Same | ⚠️ Must be removed completely |

### Satellite Domain Removal Requirement
Clerk's Free plan does not support satellite domains. Aapka Astro uses its own independent Clerk application. All satellite variables (`NEXT_PUBLIC_CLERK_IS_SATELLITE`, `NEXT_PUBLIC_CLERK_DOMAIN`, cross-domain `SIGN_IN_URL`) must be completely unset in Vercel project settings and local `.env` files.

---

## 3. Server Session Recognition & Cookie Audit

- **Server `auth()` Recognition:** `false` (`userId: null` on server component execution over `www.aapkaastro.com`).
- **Host Received:** `www.aapkaastro.com` (classified as `www` host type).
- **Cookies Received by Next.js Server Components:**
  - `__client_uat` (Clerk client Unix authentication timestamp)
  - `aapka_astro_session` (Internal fallback session marker)
  - `aapka_astro_role` (Internal fallback role marker)
  - `__session` (Absent or partitioned by browser due to third-party `accounts.dev` domain origin).
- **Consequence:** Because `__session` is blocked cross-site, `auth()` returns null on server-rendered layouts and server actions.

---

## 4. Database Audit (Neon PostgreSQL)

- **Database Reachability:** Connected (Ping `SELECT 1` succeeded, latency: 863 ms).
- **Target Schema:** PostgreSQL public schema on Neon serverless (`neondb`).
- **Total User Count:** `13` rows in `users` table.
- **Current Owner User Row:**
  - Email: `aapkaastro1606@gmail.com`
  - Database ID: `cmui1q59f0002vv9k5nzuhp0n`
  - Role: `OWNER`
  - Clerk ID: `user_test_owner_001` (placeholder created by early test scripts; NOT linked to a real Clerk production account).
- **Last 5 Sign-ups in Database (Masked Emails):**
  1. `s***3@aapkaastro.com` — Role: `CLIENT` — Clerk ID: `user_live_...` — 2026-10-15T07:30:28Z
  2. `s***1@aapkaastro.com` — Role: `CLIENT` — Clerk ID: `user_live_...` — 2026-10-15T07:28:54Z
  3. `s***0@aapkaastro.com` — Role: `CLIENT` — Clerk ID: `user_live_...` — 2026-10-15T07:28:11Z
  4. `s***2@aapkaastro.com` — Role: `CLIENT` — Clerk ID: `user_live_...` — 2026-10-15T07:27:13Z
  5. `s***1@aapkaastro.com` — Role: `CLIENT` — Clerk ID: `user_live_...` — 2026-10-15T07:23:59Z
- **Last Clerk Webhook Events in Database:**
  - `user.deleted` — Status: `SUCCESS` — 2026-10-15T11:16:00Z
  - `user.updated` — Status: `SUCCESS` — 2026-10-15T11:15:59Z
  - `user.created` — Status: `SUCCESS` — 2026-10-15T11:15:57Z

---

## 5. Next.js 16 Middleware & Convention Audit

- **Executed File:** `src/middleware.ts` is currently executed by Next.js 16.3.5.
- **Convention Deprecation Warning:** Turbopack generates the warning:
  `⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.`
- **Handler Execution:** `clerkMiddleware` from `@clerk/nextjs/server` runs as the primary handler when Clerk is active.
- **Route Matcher Coverage Verification:**
  ```ts
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ]
  ```
  - `/admin` → **COVERED** (matches negative lookahead for non-static assets).
  - `/account` → **COVERED** (matches negative lookahead).
  - `/login` → **COVERED** (matches negative lookahead).
  - `/api` → **COVERED** (matches `/(api|trpc)(.*)`).
  - `/__clerk` → **COVERED** (matches `/__clerk/:path*`).

---

## 6. Audit of All Code Paths Assigning the OWNER Role

1. **Environment Configuration:**
   - `OWNER_EMAIL`: Primary source of truth. Parsed by `src/lib/auth/staffPermissions.ts` via `isOwnerEmail()`. Case-insensitive match against `aapkaastro1606@gmail.com`.
   - `NEXT_PUBLIC_OWNER_EMAIL`: Client-side fallback.
2. **Server Auth & Anti-Tamper Enforcement:**
   - `src/lib/auth/serverAuth.ts`:
     - `getAuthFromRequest()` (lines 135-142): Strictly resets `role` to `CLIENT` if a non-matching email attempts to claim `role === "OWNER"`.
     - `getServerAuthUser()` (lines 222-225): Disallows Clerk metadata claiming `OWNER` without matching `isOwnerEmail(email)`.
     - When `isOwnerEmail(email)` matches, unconditionally elevates role to `OWNER` and calls `StaffPermissionService.ensureOwnerRoleInDatabase(email)`.
3. **Database Column & Enum:**
   - Table: `users`
   - Column: `role`
   - Enum: `UserRole` with values `['CLIENT', 'ASTROLOGER', 'ADMIN', 'OWNER']`.
4. **User Sync Pipeline:**
   - `src/lib/auth/syncUser.ts`: Evaluates `isOwnerEmail(normalizedEmail)` upon every Clerk sign-up or session sync. If true, writes `role: "OWNER"` directly into the PostgreSQL `users` table.
5. **Staff Permission Engine:**
   - `src/lib/auth/staffPermissions.ts`:
     - `ensureOwnerRoleInDatabase(email)`: Auto-promotes user record in database.
     - `hasStaffSectionAccess()`: Grants unconditional `MANAGE` access to all sections for `OWNER`.
     - Section management console (`/admin/staff` and `/admin/team`) strictly blocks non-owners even if their role is `ADMIN`.
6. **Test Seeds & Verification Fixtures:**
   - `tests/sectionEnforcement.test.ts`: Seeds mock user `usr_owner_official` with role `OWNER`.
   - `tests/staffPermissions.test.ts`: Mocks `usr_owner_001` with role `OWNER`.
   - `tests/teamAccess.test.ts`: Mocks `usr_owner_001` with role `OWNER`.

---

## 7. Audit of All Scripts Under `/scripts`

| Script Path | Purpose | Database Target |
| :--- | :--- | :--- |
| `scripts/audit_db_enums.js` | Inspects PostgreSQL schema enums (`UserRole`, `ConsultationStatus`) | **Neon PostgreSQL** via `DATABASE_URL` |
| `scripts/build.js` | Custom build wrapper running Prisma client generation and Next.js build | **Neon PostgreSQL** (`DATABASE_URL` / `DIRECT_URL`) |
| `scripts/e2e-core-flow-walkthrough.ts` | End-to-end integration walkthrough | **Neon PostgreSQL** via `@/lib/db/prisma` |
| `scripts/generate_icons.mjs` | Generates PWA and site icons | *None (File system only)* |
| `scripts/generate_proof_report.ts` | Verification proof report generator | **Neon PostgreSQL** via `@/lib/db/prisma` |
| `scripts/verify-db-user-sync.ts` | Validates Clerk to Neon database synchronization | **Neon PostgreSQL** via `@/lib/db/prisma` |
| `scripts/verify-neon-connection.ts` | Tests pooled vs unpooled Neon connection latency | **Neon PostgreSQL** via `DATABASE_URL` |

*Every script in `/scripts` that interacts with a database exclusively targets the configured Neon PostgreSQL database.*

---

## 8. Public Health & Diagnostics Endpoints Verification

1. **Public Health Check (`/api/health`):**
   - **Method:** `GET`
   - **Access:** Public
   - **Payload Format:**
     ```json
     {
       "status": "healthy",
       "database": "connected",
       "latencyMs": 863,
       "timestamp": "2026-10-15T14:47:51.090Z"
     }
     ```
   - **Data Leakage Check:** Zero schema, table names, environment strings, or stack traces are returned. If the database disconnects, it returns `{ "status": "unhealthy", "database": "disconnected", "latencyMs": 0, "timestamp": "..." }` with HTTP 503.
2. **Owner-Only System Diagnostics (`/admin/diagnostics` & `/api/admin/diagnostics`):**
   - **Access:** Strictly restricted to `aapkaastro1606@gmail.com`.
   - **Authorization:** Checks server session `auth()`, cookie auth, and Bearer token from Clerk client SDK.
   - **Live Probe:** Reports runtime Clerk key mode, server session recognition, received cookie names, apex vs www host, current user database row presence, total user count, last 5 sign-ups (masked), last webhook, environment checklist, and satellite variable audit.
   - **Secrets Safety:** Never prints secrets or full keys (only prefixes like `pk_test_...` and boolean true/false).

---

## 9. Floating AI Assistant: Architecture, Cost Control & Privacy Audit

1. **Server-Side Route Boundary (`/api/chat`):**
   - All model invocations execute strictly server-side via `/api/chat`.
   - The credentials (`CHATBOT_API_KEY`, `CHATBOT_PROVIDER`, `CHATBOT_MODEL`) are exclusively read by server functions and **never sent to the client browser**.

2. **Swappable Model Architecture (`ChatProvider` Interface):**
   - Unified `ChatProvider` interface decoupling application code from underlying AI models.
   - **Recommended Default:** Groq `llama-3.1-8b-instant` or OpenAI `gpt-4o-mini`. Both are small, high-throughput, low-cost models on a paid API tier where **training on customer data is disabled**.
   - **Deterministic Fallback / Local Dev:** `MockGroundedChatProvider` powers local development and automated CI tests at **$0 cost** and zero external latency.

3. **Fail-Closed Safety & Production Key Check:**
   - If `CHATBOT_API_KEY` is missing in production (`NODE_ENV === "production"`), `/api/chat/status` immediately returns `{ enabled: false }` and logs `[Chatbot Disabled] CHATBOT_API_KEY is missing in production...`.
   - The floating assistant widget mounts and queries `/api/chat/status`. If disabled, it returns `null` and **does not render**, ensuring visitors never encounter a non-functional or broken chatbot. Direct WhatsApp & Call buttons remain available across all pages.

4. **Strict Cost & Context Boundaries:**
   - **Input Limit:** Zod schema enforces maximum **500 characters** per query (frontend also enforces `maxLength={500}`).
   - **Output Token Cap:** Capped at **400 output tokens** via `maxTokens: 400` in the model parameters.
   - **Context Window:** Strictly trimmed to the **last 8 messages** (`history.slice(-8)`) to prevent quadratic context token growth.
   - **Execution Timeout:** 15-second AbortController timeout prevents hanging serverless invocations.
   - **Streaming Response:** Returns low-latency `ReadableStream` (`text/plain; charset=utf-8`) for real-time progressive token rendering.

5. **Privacy-Preserving Rate Limiting (Zero Raw IP Storage):**
   - In compliance with privacy standards and DPDP, client IPs are one-way hashed using salted SHA-256 (`crypto.createHash('sha256').update(ip:salt)`).
   - Only the 32-character hex hash and integer counters are stored in memory; **raw IP addresses are never saved, persisted, or logged**.
   - **Rate Limit Tiers:**
     - Short Window: 15 messages per 10 minutes per hashed identifier.
     - Daily User Limit: 100 messages per 24 hours per hashed identifier.
     - Global Daily Cap: Configured via `CHATBOT_DAILY_MESSAGE_CAP` (default 1,000 queries/day across all visitors).
   - When any limit is exceeded, HTTP 429 returns a warm, respectful message with a pre-filled direct WhatsApp escalation link (`https://wa.me/919311215564`).

6. **Mandatory Hard Spending Backstop in Provider Dashboard:**
   - Software rate limits protect against typical bot abuse, but the platform owner/developer **must configure a hard monthly spending limit** (recommended: **$5.00 to $10.00 / month**) directly in the provider's billing dashboard (Groq Console `Settings > Billing > Limits` or OpenAI Platform `Billing > Usage limits`).
   - This cloud-side spending cap serves as the absolute, tamper-proof backstop against runaway costs.



---

## 6. Corporate & Industrial Vastu Consultancy — Pre-Change Baseline (`corporate-vastu`, base `dbb7194`, 2026-12-29)

Before making any code or schema changes on branch `corporate-vastu`, `npm run verify` passed all 5 stages:
- **ESLint Static Code Analysis:** Passed (0 errors)
- **TypeScript (`tsc --noEmit`):** Passed (0 errors)
- **Automated Test Suites:** **756 / 756 passed** across **189 suites** (`0` failed)
- **Next.js Production Build (`next build`):** Passed (`82/82` static pages)
- **Smoke Tests (`next start` on `:3099`):** Passed — `/` (200), `/about` (200), `/services` (200), `/consult` (200), `/know-your-rashi` (200), `/contact` (200), legal pages (200), `/sitemap.xml` (200), `/robots.txt` (200), legacy calculator 308 redirects to `/know-your-rashi`, `/admin` redirects when unauthenticated (307 → `/login?redirect_url=%2Fadmin`), `/api/health` healthy (`dbb7194`).

### Existing Flows Recorded Today (to verify unchanged before release)
1. **Home (`/`):** Hero, Free Janam Kundli generator, Know Your Rashi highlight section, Dainik Vedic Panchang, Services Grid, Testimonials, FAQ, Viar.in banner, residential offer strip (`₹2,100 -> ₹1,051`).
2. **Navigation (Desktop & Mobile):** Sticky header with Horoscope, Kundli & Matching, Panchang & Festivals, Services, About Us, Contact Us, Content dropdowns, Hindi toggle pill, Sign In / Admin link (authenticated), Consult CTA (`₹1,051` / `₹2,100`), hamburger drawer below `1280px`.
3. **Booking & Payment Claim (`/consult`, `/api/booking/*`):** Flat-fee residential bookings including ₹15,000 residential Vaastu and ₹1,051/₹2,100 consultation UPI claim flow (verified unchanged via existing tests & live smoke check).
4. **Kundli Tool (`/kundli-generator`, `/know-your-rashi`):** Lahiri ayanamsa `astronomy-engine` calculations & 308 redirects from legacy Moon/Sun calculator URLs (verified via `tests/knowYourRashi.test.ts`, `tests/astronomicalVerification.test.ts`, and `tests/calculatorLinksAudit.test.ts`).
5. **Leads (`/admin/leads`):** Unified `KundliLead` table (`KUNDLI` + `RASHI`), Owner-only access, filtering, CSV export (verified via `tests/kundliLeadCapture.test.ts` & `tests/knowYourRashi.test.ts`).
6. **Admin Pages (`/admin/*`):** 12 admin routes gated by One Permission Policy (`permissionPolicy.ts`); unauthenticated redirect to `/login`.
7. **Chatbot (`FloatingAssistant`):** Floating widget hidden on `/admin`, `/dashboard`, `/instructor`, `/checkout`, `/booking`; WhatsApp fallback & 30-day PII-masked unanswered logging (verified via `tests/assistantEvaluationSuite.test.ts` & `tests/aiChatbotAndSeoProductionReadiness.test.ts`).
8. **Hindi Toggle (`LanguageContext`):** Global `en`/`hi` switcher in Navbar (Corporate Vastu page will intentionally stay in English even when site language is Hindi).

---

## 7. Corporate & Industrial Vastu — Unconfirmed Items Flagged for Client Confirmation

> These items were deliberately **NOT** decided or altered unilaterally. Client copy from Appendix A is used verbatim on `/corporate-industrial-vastu-consultancy`.

1. **Name & Brand Casing Discrepancy:**
   - **Appendix A (Corporate Vastu copy):** Uses **`"Acharya Niraj Kumar Sinha"`** and **`"AapkaAstro"`** (no space).
   - **Rest of the site:** Uses **`"Acharya Niraj Kumar"`** and **`"Aapka Astro"`** (with space).
   - **Current handling:** Appendix A wording is rendered verbatim on `/corporate-industrial-vastu-consultancy` (division branding `"AapkaAstro · Corporate Vastu Advisory · Aligning Spaces. Empowering Businesses."`, closing brand `"AapkaAstro / Aligning Your Destiny."`). Existing site-wide branding remains unchanged (`"Aapka Astro"` / `"Aligning Your Destiny"`). Client must confirm which canonical spelling should be standardized later.

2. **Service & Retainership Delivery Confirmation:**
   - Client must confirm operational capacity to deliver **every** listed service (`01`–`06`) and retainership deliverable before promoting them publicly, including:
     - Industrial & Factory Vastu (respecting engineering standards, safety, statutory regulations)
     - Warehouse & Logistics Vastu and Multi-location Vastu consultancy
     - Real Estate & Commercial Project Vastu (master plan review, townships, malls, hospitality)
     - Dedicated Corporate Vastu Advisor, periodic site audits/visits, quarterly management review meetings, priority consultation support, and annual Vastu assessment report

3. **Empty Future Sections (Not Seeded):**
   - Case studies, research & insights, downloadable PDF brochure, and corporate client testimonials (with written consent) are supported in the Admin schema and hidden on the public page while empty. Nothing has been fabricated or seeded.

4. **Corporate Enquiry Pricing Policy:**
   - No retainer fees, consultancy fees, or `₹` figures are published on `/corporate-industrial-vastu-consultancy`. Residential offer banners and popups are suppressed on that route.


---

## 8. Corporate Priority & Silver Medal Update — Audit Log (2026-12-29)

### 8.1 Tagline Replacement Summary (Section 1)
- **Old tagline:** `Where Spiritual Science Meets Corporate Insight`
- **New tagline:** `Aligning Business Spaces with Vision, Growth & Harmony`
- **Draft Hindi tagline (flagged for Acharya Niraj Kumar's review):** `व्यावसायिक स्थानों को दृष्टिकोण, विकास और संतुलन से संरेखित करना`
- **Logo artwork:** Unchanged (`align your destiny`).
- **Files updated:**
  1. `src/config/placeholderContent.ts`
  2. `src/lib/assistant/knowledgeBase.ts`
  3. `src/lib/content/contentDefaults.ts`
  4. `src/lib/content/contentSchemas.ts`
  5. `src/lib/services/contentStudioService.ts`
  6. `src/app/admin/content/ContentStudioClient.tsx`
  7. `src/config/heroSliderDefaults.ts` (Slide 1 headline & Slide 2 eyebrow)
  8. `src/components/home/Hero.tsx` (now uses `PLACEHOLDER_ASTROLOGER.tagline` / `taglineHi`)
  9. `tests/clientManageableCollections.test.ts`
  10. Staging DB `content_entries` row `hero / home-hero` (`cmvewvczc000ovvc0pqss2kjc`): updated EN + HI (`0` old matches remaining; production DB had `0` rows).
- **Intentionally left unchanged (allowed by Section 1):**
  - `src/app/about/page.tsx:422` — section heading `"Where Spiritual Science Meets Corporate Insight"` inside Acharya Ji's About text (verified by `tests/aboutContent.test.ts`).

### 8.2 Photo Inventory & Replacement List (Section 3)
- **Selected images added (metadata/EXIF stripped, straightened/cropped only, no retouching; all old files retained in `public/gallery/` for reversibility):**
  - `public/gallery/convocation_2026_silver_medal.jpg` (`1280×853`, `145 KB`, from `media_1798539067326_7b0969f7.jpg`) — replaces watermarked `Getting_Certificates.jpg` (`Galaxy S24 Ultra` watermark, portrait crop) in `HeroImageCarousel.tsx`, replaces collage `Awards_Receiving.jpg` (sunrise collage `"AMAZING THINGS ARE GOING TO HAPPEN TODAY!"`) in `AboutHeroImageCarousel.tsx`, and added to `OFFICIAL_GALLERY_IMAGES`.
  - `public/gallery/acharya_niraj_portrait_2026.jpg` (`1067×800`, `85 KB`, from `media_1798538884276_7f768ea6.jpg`) — replaces weak distant `Getting_Awards.jpg` (`87 KB` low-bitrate blue wall) in `HeroImageCarousel.tsx`.
  - `public/gallery/iriw_silver_medal_certificate.jpg` (`1050×1301`, `177 KB`, from `media_1798538853948_84440e25.jpg`) — added to About → Credentials and `OFFICIAL_GALLERY_IMAGES`.
- **Uploaded images intentionally skipped (per developer instruction to use only the best images):**
  - `media_1798539061761_cfdc1927.jpg` (large group shot, tiny faces at card scale).
  - `media_1798538868979_23bb0c40.jpg` (`1280×720` wide shot with photographer in foreground).
  - `media_1798538879927_9271a814.jpg` (`1280×720` wide shot superseded by the DSLR `1600×1066` Convocation shot).
- **Pre-existing gallery files retained on disk (for reversibility):** `Awards_Receiving.jpg`, `Getting_Awards.jpg`, `Getting_Certificates.jpg`, `Jyotish_Acharya_Certificate.png`, `Recognition_Awards.jpg`, `Vastu_Expert_Certificate.png`, `best_astrologer_award.jpg`, `dignitary_greeting.jpg`, `felicitation_pashupati_award.jpg`, `with_guruji.jpg`, `with_spiritual_guide.jpg`.

### 8.3 Flagged for Client Confirmation — Do Not Decide Automatically (Section 5)
- **IRIW Credential Variance:** The website currently lists `"Jyotish Prabhakar (IRIW under Dr. Pawan Sinha)"`. The uploaded IRIW Silver Medal certificate shows **`Diploma in Astrology – Praveen (3rd Level)`** (one-year course, 2022–2023, 89% marks, Silver Medal). The existing `Jyotish Prabhakar` entry has been **left untouched**; please confirm with Acharya Niraj Kumar whether he holds `Jyotish Prabhakar` in addition to `Praveen (3rd Level)`.
- **Hindi Tagline Draft:** Please ask Acharya Niraj Kumar to review and approve the Hindi tagline `"व्यावसायिक स्थानों को दृष्टिकोण, विकास और संतुलन से संरेखित करना"`.
- **Research Paper Title (Section 4):** `"Cardiovascular disease and Medical Astrology"` is displayed **only** on About → Credentials as an academic paper title, with zero health, diagnosis, or cure claims anywhere on the site or in the chatbot.
