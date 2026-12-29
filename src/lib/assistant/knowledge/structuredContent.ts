/**
 * ============================================================================
 * AAPKA ASTRO — STRUCTURED GROUNDED CONTENT KNOWLEDGE BASE
 * ============================================================================
 * Structured content extracted directly from verified site pages, policies,
 * and service records.
 * Rules:
 * 1. Single source of truth for static site facts.
 * 2. Prices are NOT hardcoded here; they are injected dynamically from
 *    PlatformSettingsService at request time.
 * 3. Never invent facts, credentials, dates, discounts, or policies.
 */

export interface KnowledgeSection {
  id: string;
  category: "services" | "about" | "faq" | "legal" | "tools" | "contact";
  title: string;
  keywords: string[];
  content: string;
}

export const STRUCTURED_SITE_KNOWLEDGE: KnowledgeSection[] = [
  // --------------------------------------------------------------------------
  // 1. SERVICES
  // --------------------------------------------------------------------------
  {
    id: "service-astro-consultation",
    category: "services",
    title: "Vedic Astro Consultation (1-on-1)",
    keywords: [
      "astro", "astrology", "consultation", "jyotish", "1-on-1", "acharya", "niraj", "kumar",
      "birth chart", "janam kundli", "d9", "navamsha", "d10", "dashamsha", "remedies",
      "career", "marriage", "finance", "health", "call", "video", "chat", "whatsapp", "meet"
    ],
    content: `Vedic Astro Consultation is a detailed 1-on-1 personal session directly with Acharya Niraj Kumar. Each individual booked consultation has no predetermined time limit and no per-minute charges (flat fee per booked consultation).
Formats available: Voice Call, Video Call, or Live Chat via WhatsApp Call or Google Meet.
Deliverables:
- Deep examination of D1 Janam Kundli, D9 Navamsha, and D10 Dashamsha divisional charts.
- Vimshottari Dasha timeline calculation, planetary transits (Gochar), and Sade Sati analysis.
- Specific guidance on career growth, business strategy, marriage timing & marital harmony, finances, and personal wellness.
- Practical, non-destructive Vedic remedies: personalized Vedic stotras, mantra japa, and behavioral lifestyle adjustments.
- How to book: Select service on /consult, choose an available date and time slot, pay via direct UPI, and receive session confirmation.`
  },
  {
    id: "service-vaastu-consultation",
    category: "services",
    title: "Four Separate Vastu & Devta Vaastu Consultation Services",
    keywords: [
      "vaastu", "vastu", "devta", "energy", "zones", "16 zones", "demolition", "zero demolition",
      "home", "office", "factory", "architectural", "floorplan", "pancha tattva", "remedies"
    ],
    content: `Aapka Astro offers four separate Vastu consultation services with distinct fees:
- Residential Vastu Shastra (enquiry on /vastu) — Apartments, Villas, Independent Houses, Duplexes.
- Corporate & Retail Vastu (enquiry on /vastu) — Offices, Showrooms, Clinics, Retail Outlets.
- Industrial & Factory Vastu (enquiry on /vastu) — Manufacturing Plants, Warehouses, Processing Units.
- Comprehensive Vastu Consultation (booking on /consult?product=vaastu) — Separate 16-zone Devta Vaastu & Energy Vaastu evaluation without structural demolition.
Custom Corporate & Industrial Vastu advisory enquiries are submitted separately at /corporate-industrial-vastu-consultancy with no fee on enquiry submission.`
  },
  {
    id: "service-kundli-pdf",
    category: "services",
    title: "Full Janam Kundli PDF Dossier",
    keywords: [
      "kundli pdf", "report", "download", "dossier", "printable", "charts", "dasha", "dosha"
    ],
    content: `The Full Janam Kundli PDF Report is a comprehensive, high-resolution astrological dossier available for instant digital download.
Deliverables:
- Clear D1 Lagna and D9 Navamsha charts calculated with high precision.
- Complete planetary matrix: longitudes, nakshatras, padas, avasthas, and dignity scores.
- Detailed 4-tier Vimshottari Dasha calculation (Mahadasha, Antardasha, Pratyantardasha).
- Diagnostic analysis of major planetary yogas and doshas (Manglik, Kaal Sarp, Sade Sati, Pitra Dosha).`
  },
  {
    id: "service-gemstones",
    category: "services",
    title: "Certified Natural Vedic Gemstones",
    keywords: [
      "gemstone", "gemstones", "ratna", "pukhraj", "manik", "neelam", "panna", "moti",
      "certified", "natural", "prana pratishtha", "lab certificate"
    ],
    content: `Certified Vedic Gemstones provided by Aapka Astro are 100% natural, unheated, and untreated gemstones, each accompanied by an authenticity certificate from a recognized gemological laboratory.
Key features:
- Prescribed strictly according to individual birth chart yogakaraka planets and auspicious houses.
- Individualized Vedic consecration (Prana Pratishtha) performed under favorable planetary hora/muhurat before dispatch.
- Detailed wearing guidelines regarding ideal metal (gold/silver/panchdhatu), finger placement, and consecration mantras.`
  },

  // --------------------------------------------------------------------------
  // 2. ABOUT ACHARYA NIRAJ KUMAR
  // --------------------------------------------------------------------------
  {
    id: "about-acharya-niraj-kumar",
    category: "about",
    title: "Acharya Niraj Kumar Credentials & Lineage",
    keywords: [
      "acharya", "niraj", "kumar", "credentials", "qualifications", "lineage", "guru",
      "tiwari", "baidyanath dham", "deoghar", "bhartiya vidya bhawan", "kn rao", "ignou",
      "icas", "corporate", "reliance", "metro", "vice president"
    ],
    content: `Acharya Niraj Kumar is the founder and principal consultant of Aapka Astro with over 20 years of classical Vedic mastery and more than 15,000 personal chart consultations.
Lineage & Mentorship:
- Native of the holy spiritual seat of Baidyanath Dham (Deoghar).
- Traditional discipleship under Late Guru Shri B. B. Tiwari.
Academic & Astrological Credentials:
- Jyotish Acharya from Bharatiya Vidya Bhawan (Institute of Astrology, New Delhi - K.N. Rao Institute).
- Master of Arts (M.A.) in Jyotish from IGNOU (2024).
- Nadi Parveen from the Indian Council of Astrological Sciences (ICAS).
- Certified Logical Vastu™ Expert from DivyVastu (ISO 9001:2015 certified).
- B.Sc. (Hons.) in Physics and PGDBM in International Business.
Executive Leadership Experience:
- Former Vice President & Business Head at Reliance Retail and Metro Cash & Carry.
- Uniquely bridges traditional spiritual wisdom with analytical corporate strategy.`
  },

  // --------------------------------------------------------------------------
  // 3. FAQ & HOW TO BOOK
  // --------------------------------------------------------------------------
  {
    id: "faq-booking-process",
    category: "faq",
    title: "How to Book a Consultation & Platform Format",
    keywords: [
      "book", "booking", "process", "how to book", "step", "appointment", "schedule",
      "whatsapp call", "google meet", "platform"
    ],
    content: `How to book an appointment on Aapka Astro:
1. Visit the booking page at /consult.
2. Select your consultation type (Vedic Astro Consultation or Devta Vaastu).
3. Pick your preferred date and time slot.
4. Enter your birth details (Date, Exact Time, Place of Birth) on the secure booking form.
5. Complete payment via direct UPI to 9310709233m@pnb.
6. Share your payment reference/screenshot on WhatsApp (+91 93112 15564).
7. Receive your session link (WhatsApp Call or Google Meet) and join at the scheduled time.`
  },
  {
    id: "faq-payment-wallet-policy",
    category: "faq",
    title: "Payment Method & Zero-Wallet Policy",
    keywords: [
      "payment", "upi", "pay", "google pay", "gpay", "phonepe", "paytm", "bhim",
      "wallet", "recharge", "coin", "tokens", "coins", "balance"
    ],
    content: `Aapka Astro operates exclusively on a direct Pay-Per-Booking model:
- Payment is made via direct UPI to 9310709233m@pnb (Payee: AAPKA ASTRO).
- We support all UPI apps: Google Pay, PhonePe, Paytm, BHIM, and bank UPI apps.
- Zero Wallet Coins / Recharges: Aapka Astro DOES NOT use a wallet coin system, minute balances, or forced wallet recharges. You only pay transparently for the service you book.`
  },
  {
    id: "faq-free-online-tools",
    category: "tools",
    title: "Free Astrological Calculators & Tools",
    keywords: [
      "free", "calculator", "calculators", "tools", "kundli generator", "kundli matching",
      "milan", "36 guna", "panchang", "horoscope", "rashifal", "zodiac"
    ],
    content: `Aapka Astro provides a suite of 100% free online Vedic tools:
- Free Janam Kundli Generator (/kundli-generator): Instant planetary positions and chart wheel.
- Kundli Milan / 36 Guna Matching (/kundli-matching): Marriage compatibility scoring.
- Daily Hindu Panchang (/panchang) & Tomorrow's Panchang (/panchang/tomorrow): Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and Shubh Muhurat.
- Daily Rashifal / Horoscope (/horoscope): Daily Vedic forecasts for all 12 moon signs.
- Free Calculators: Know Your Rashi — Moon Sign, Nakshatra, Lagna & Western Sun Sign (/know-your-rashi), Numerology (/numerology-calculator), Love Compatibility (/love-calculator), and 12 Zodiac Signs Guide (/zodiac-signs).`
  },

  // --------------------------------------------------------------------------
  // 4. POLICIES & REFUNDS
  // --------------------------------------------------------------------------
  {
    id: "legal-refund-cancellation",
    category: "legal",
    title: "Refund, Cancellation & Rescheduling Policy",
    keywords: [
      "refund", "cancellation", "cancel", "reschedule", "rescheduling", "policy", "money back",
      "missed", "guarantee"
    ],
    content: `Aapka Astro's official Refund and Cancellation Policy:
- Strict No-Cancellation Policy: Once a consultation is booked, cancellations for refunds are not permitted — seekers must attend their scheduled session.
- Free Rescheduling: You may reschedule your session at no extra charge with at least 4 hours prior notice via WhatsApp (+91 93112 15564) or Email.
- Standard Eligible Verified UPI Refund: Processed directly via UPI within 1-2 business days (including verified duplicate payments).
- Service-Specific Exceptions: Acharya Ji emergency reschedule offers priority rescheduling or 100% refund; prolonged network disconnection refunds within 24-48 business hours; unresolvable Kundli PDF technical error refunds within 24 hours; consecrated gemstones/yantras are non-returnable after puja/shipping except transit damage with unboxing video proof; Vastu audits cannot be cancelled once analysis begins (updated blueprints accepted within 12 hours). Full terms: /refund-policy.
- Concluded Sessions: Once a 1-on-1 consultation has concluded, no refunds are issued as professional time has been rendered.`
  },
  {
    id: "legal-privacy-confidentiality",
    category: "legal",
    title: "Confidentiality & Privacy Policy",
    keywords: [
      "privacy", "confidential", "confidentiality", "data", "birth details", "safe", "security"
    ],
    content: `All birth details, astrological charts, consultation transcripts, and personal queries are held in strict 100% confidence.
Aapka Astro never sells, rents, or shares your personal information or birth coordinates with third-party advertisers or external platforms.`
  },

  // --------------------------------------------------------------------------
  // 5. CONTACT & SANCTUM
  // --------------------------------------------------------------------------
  {
    id: "contact-information",
    category: "contact",
    title: "Contact Information, Office Address & Operating Hours",
    keywords: [
      "contact", "phone", "whatsapp", "email", "address", "location", "hours", "office", "timing"
    ],
    content: `Official Contact Details:
- WhatsApp / Phone: +91 93112 15564 (Direct link: https://wa.me/919311215564)
- Email: contact@aapkaastro.com (Support Desk)
- Office Sanctum: Unit No. A-1212 D, Tower A, Spectrum@Metro Phase 1, Sector 75, Noida, Gautam Buddha Nagar, U.P. 201301.
- Consultation Operating Hours: Monday to Sunday: 7:00 AM – 11:00 PM IST.`
  }
];
