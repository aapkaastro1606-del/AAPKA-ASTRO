/**
 * ============================================================================
 * PRODUCTION BUSINESS DATA & CONTENT CONFIGURATION
 * ============================================================================
 * Official data migrated and synchronized from https://aapkaastro.com/
 * Features Acharya Niraj Kumar, authentic credentials, certificates,
 * contact details, services, pricing, and visual assets.
 */

export const PLACEHOLDER_ASTROLOGER = {
  rawName: "Niraj Kumar",
  displayName: "Acharya Niraj Kumar",
  experienceYears: "20+",
  experienceText: "20+ Years Mastery • Certified Jyotish Acharya",
  followersCount: "15,000+ Consultations",
  tagline: "Aligning Business Spaces with Vision, Growth & Harmony",
  // Draft Hindi translation — flagged for Acharya Niraj Kumar's review
  taglineHi: "व्यावसायिक स्थानों को दृष्टिकोण, विकास और संतुलन से संरेखित करना",
  silverMedalBadge: "Silver Medallist, IRIW (2022–23)",
  silverMedalBadgeHi: "रजत पदक विजेता, IRIW (2022–23)",
  bio: "Aapka Astro is led by Acharya Niraj Kumar, a practitioner who brings together deep traditional learning and rare real-world experience. Raised in the spiritually rich ecosystem of Baidyanath Dham, Deoghar, his journey into astrology and Vastu began early, shaped by both curiosity and disciplined guidance. Over the last two decades, he has studied, practiced, and refined his approach across more than 15,000 chart analyses and numerous Vastu consultations. Trained under Late Guru Shri B. B. Tiwari, he holds a Jyotish Acharya from Bhartiya Vidya Bhawan (K.N. Rao Institute), M.A. in Jyotish (IGNOU, 2024), Nadi Parveen (ICAS), Jyotish Prabhakar under Dr. Pawan Sinha, and Jyotish Visharad & Jyotish Mani (Bharat Jyotish Vidyapith). With over two decades in senior corporate leadership roles including Vice President and Business Head at Reliance Retail, Metro Cash & Carry, and NIF Food, he translates Vedic wisdom and Vastu from theory into actionable life strategy.",
  avatarUrl: "/images/Acharya_Niraj_Kumar.jpg",
  lineage: "Baidyanath Dham, Deoghar • Late Guru Shri B. B. Tiwari • Bhartiya Vidya Bhawan",
  academicQualifications: [
    "B.Sc. (Hons.) in Physics",
    "PGDBM in International Business & Marketing",
    "XLRI Leadership Development & Change Management certification",
  ],
  jyotishCertifications: [
    "Trained under Late Guru Shri B. B. Tiwari",
    "Advanced Vastu certifications from Divya Vastu and Vaastu Just For You",
    "M.A. in Jyotish (IGNOU, 2024)",
    "Jyotish Acharya from Bhartiya Vidya Bhawan (K.N. Rao Institute)",
    "Nadi Parveen (ICAS)",
    "Silver Medal, Diploma in Astrology – Praveen (3rd Level), one-year course, 2022–2023, 89% marks — Institute for Research in Indian Wisdom (IRIW)",
    "Jyotish Prabhakar (IRIW under Dr. Pawan Sinha)",
    "Jyotish Visharad & Jyotish Mani (Bharat Jyotish Vidyapith)",
  ],
};

// Exact certificate facts for the IRIW Silver Medal (academic record only; zero health claims)
export const IRIW_SILVER_MEDAL = {
  award: "Silver Medal",
  course: "Diploma in Astrology – Praveen (3rd Level)",
  duration: "One-year course",
  session: "2022–2023",
  marks: "89% marks",
  institute: "Institute for Research in Indian Wisdom (IRIW)",
  signatories: "Dr. Kavita Asthana (Director) and Dr. Pawan Sinha 'Guruji' (Founder)",
  researchPaperTitle: "Cardiovascular disease and Medical Astrology",
  certificateImage: "/gallery/iriw_silver_medal_certificate.jpg",
  certificateAlt:
    "Certificate for Niraj Kumar: Silver Medal, Diploma in Astrology – Praveen (3rd Level), 2022–2023, 89% marks, Institute for Research in Indian Wisdom (IRIW), displayed alongside the medal",
  badgeText: "Silver Medallist, IRIW (2022–23)",
  badgeTextHi: "रजत पदक विजेता, IRIW (2022–23)",
} as const;

// Official Gallery Images & Certificates backed by verified client documents
export const OFFICIAL_GALLERY_IMAGES = [
  {
    src: "/gallery/convocation_2026_silver_medal.jpg",
    alt: "IRIW Convocation 2026 Ceremony",
    caption: "Acharya Niraj Kumar receiving his Diploma in Astrology – Praveen (3rd Level) certificate while wearing the Silver Medal at the IRIW Convocation, 6 December 2026",
    category: "Awards",
  },
  {
    src: "/gallery/iriw_silver_medal_certificate.jpg",
    alt: "IRIW Silver Medal Certificate (2022–2023)",
    caption: "Silver Medal, Diploma in Astrology – Praveen (3rd Level), 2022–2023, 89% marks — Institute for Research in Indian Wisdom (IRIW), signed by Dr. Kavita Asthana (Director) and Dr. Pawan Sinha 'Guruji' (Founder)",
    category: "Credentials",
  },
  {
    src: "/gallery/with_spiritual_guide.jpg",
    alt: "With Spiritual Guide",
    caption: "With his spiritual guide in a traditional ashram setting",
    category: "Heritage",
  },
  {
    src: "/gallery/felicitation_pashupati_award.jpg",
    alt: "Felicitation Plaque Presentation",
    caption: "Felicitation ceremony and plaque presentation with dignitaries",
    category: "Awards",
  },
  {
    src: "/gallery/dignitary_greeting.jpg",
    alt: "Felicitation & Greeting",
    caption: "Receiving floral greeting and felicitation from a dignitary",
    category: "Recognition",
  },
  {
    src: "/gallery/best_astrologer_award.jpg",
    alt: "Best Astrologer Recognition",
    caption: "Best Astrologer recognition certificate presented at a public astrology conclave",
    category: "Awards",
  },
  {
    src: "/gallery/Jyotish_Acharya_Certificate.png",
    alt: "Jyotish Acharya Certificate",
    caption: "Jyotish Acharya — Institute of Astrology, Bharatiya Vidya Bhawan, New Delhi (Roll No. OH21011)",
    category: "Credentials",
  },
  {
    src: "/gallery/Vastu_Expert_Certificate.png",
    alt: "Logical Vastu Expert Certificate",
    caption: "Logical Vastu™ Expert — DivyVastu (Alchemy Vastu Pvt. Ltd., ISO 9001:2015 certified)",
    category: "Credentials",
  },
];

// ============================================================================
// AUTHORITATIVE VASTU SERVICES (4 DISTINCT SERVICES — DO NOT MERGE OR OVERWRITE)
// ============================================================================
export interface VastuServiceTier {
  id: "residential" | "commercial" | "industrial" | "comprehensive";
  name: string;
  hindi: string;
  price: number;
  standardPrice?: number;
  currency: string;
  workflow: "enquiry" | "checkout";
  href: string;
  idealFor: string;
  idealForHi: string;
  highlights: string[];
}

export const VASTU_SERVICES: VastuServiceTier[] = [
  {
    id: "residential",
    name: "Residential Vastu Shastra",
    hindi: "आवासीय वास्तु परामर्श",
    price: 2499,
    currency: "₹",
    workflow: "enquiry",
    href: "/vastu?package=residential",
    idealFor: "Apartments, Villas, Independent Houses, Duplexes",
    idealForHi: "अपार्टमेंट, विला, स्वतंत्र मकान, डुप्लेक्स",
    highlights: [
      "Main Entrance (Simha Dwar) energy analysis",
      "Kitchen (Agni Kon) & Master Bedroom (Nairutya Kon) balancing",
      "Children study room & directional layout assessment",
      "Zero-demolition non-invasive metallic strip & pyramid remedies",
    ],
  },
  {
    id: "commercial",
    name: "Corporate & Retail Vastu",
    hindi: "व्यावसायिक एवं कॉर्पोरेट वास्तु",
    price: 4999,
    currency: "₹",
    workflow: "enquiry",
    href: "/vastu?package=commercial",
    idealFor: "Offices, Showrooms, Clinics, Retail Outlets",
    idealForHi: "कार्यालय, शोरूम, क्लिनिक, रिटेल आउटलेट",
    highlights: [
      "Promoter / Director seating orientation for operational clarity",
      "Cash counter & Accounts department directional placement",
      "Workspace zoning and team environment alignment",
      "Directional assessment for customer movement and commercial flow",
    ],
  },
  {
    id: "industrial",
    name: "Industrial & Factory Vastu",
    hindi: "औद्योगिक एवं फैक्ट्री वास्तु",
    price: 9999,
    currency: "₹",
    workflow: "enquiry",
    href: "/vastu?package=industrial",
    idealFor: "Manufacturing Plants, Warehouses, Processing Units",
    idealForHi: "विनिर्माण संयंत्र, वेयरहाउस, प्रोसेसिंग इकाइयाँ",
    highlights: [
      "Heavy machinery alignment in South-West stability zones",
      "Transformer & Boiler placement in Fire sector considerations",
      "Raw material vs Finished goods movement flow",
      "Vastu-based assessment of work zones, machinery placement, and industrial layouts",
    ],
  },
  {
    id: "comprehensive",
    name: "Comprehensive Vastu Consultation",
    hindi: "संपूर्ण वास्तु परामर्श",
    price: 15000,
    standardPrice: 25000,
    currency: "₹",
    workflow: "checkout",
    href: "/consult?product=vaastu",
    idealFor: "Comprehensive 16-zone Devta Vaastu & Energy Vaastu evaluation",
    idealForHi: "संपूर्ण 16-जोन देवता वास्तु एवं ऊर्जा वास्तु मूल्यांकन",
    highlights: [
      "16-zone directional energy mapping",
      "Entrance, kitchen, bedroom, and workspace layout analysis",
      "Elemental balancing (Earth, Water, Fire, Air, Space)",
      "Zero-demolition remedial treatments & energy stabilizers",
    ],
  },
];

// Owner-approved flat-fee, no-fixed-duration consultation messaging (individual session only)
export const CONSULTATION_DURATION_COPY = {
  en: {
    headline: "Detailed Personal Consultation. One Transparent Fee. No Per-Minute Charges.",
    summary:
      "Consult directly with Acharya Niraj Kumar for a detailed and personalized discussion of your concerns. Each individual consultation is offered at a fixed fee, without a preset time limit or additional per-minute charges.",
    short: "One Consultation. One Fixed Fee. No Time Pressure.",
    badges: [
      "Detailed Consultation",
      "No Fixed Time Limit",
      "No Per-Minute Charges",
    ],
    faqQuestion: "Is there a fixed time limit for my consultation?",
    faqAnswer:
      "No. Aapka Astro offers detailed personal consultations without a predetermined time limit. You pay the applicable flat consultation fee, with no additional per-minute charges during your booked session.",
  },
  hi: {
    headline: "विस्तृत व्यक्तिगत परामर्श। एक निर्धारित शुल्क। प्रति मिनट कोई अतिरिक्त शुल्क नहीं।",
    summary:
      "आचार्य नीरज कुमार जी से अपनी समस्याओं एवं जिज्ञासाओं पर विस्तृत व्यक्तिगत परामर्श प्राप्त करें। प्रत्येक परामर्श के लिए एक निर्धारित शुल्क है। परामर्श की कोई पूर्वनिर्धारित समय सीमा नहीं है और प्रति मिनट कोई अतिरिक्त शुल्क नहीं लिया जाता।",
    short: "एक परामर्श। एक निर्धारित शुल्क। समय का कोई दबाव नहीं।",
    badges: [
      "विस्तृत व्यक्तिगत परामर्श",
      "कोई निर्धारित समय सीमा नहीं",
      "प्रति मिनट कोई शुल्क नहीं",
    ],
    faqQuestion: "क्या परामर्श के लिए कोई निर्धारित समय सीमा है?",
    faqAnswer:
      "नहीं। Aapka Astro में व्यक्तिगत परामर्श के लिए कोई पूर्वनिर्धारित समय सीमा नहीं है। आप अपने निर्धारित परामर्श का शुल्क एक बार देते हैं और परामर्श के दौरान प्रति मिनट कोई अतिरिक्त शुल्क नहीं लिया जाता।",
  },
} as const;

// Two Flat-Fee Pay-Per-Booking Consultation Products (mirroring Viar one-time checkout pattern)
export interface ConsultationProductConfig {
  id: "astro" | "vaastu";
  name: string;
  tagline: string;
  badge: string;
  standardPrice: number;
  promoPrice: number;
  firstTimeOnly: boolean;
  currency: string;
  description: string;
  deliverables: string[];
  formats: string[];
}

export const CONSULTATION_PRODUCTS: Record<"astro" | "vaastu", ConsultationProductConfig> = {
  astro: {
    id: "astro",
    name: "Astro Consultation",
    tagline: "Detailed Personal Consultation • No Fixed Time Limit • No Per-Minute Charges",
    badge: "Save ₹1,049 on First Consultation",
    standardPrice: 2100,
    promoPrice: 1051,
    firstTimeOnly: true, // Gated per user ID server-side, one-time only
    currency: "₹",
    description: "Detailed birth chart examination, planetary transits, dasha analysis, and customized Vedic remedies with Acharya Niraj Kumar at a transparent flat fee.",
    deliverables: [
      "Full Janam Kundli & D10/D9 chart analysis",
      "Career, business, marriage, and personal guidance",
      "Dasha timeline & current Sade Sati/Rahu impacts",
      "Non-destructive remedial guidance & mantras",
    ],
    formats: ["Voice Call", "Video Call", "Live Chat"],
  },
  vaastu: {
    id: "vaastu",
    name: "Comprehensive Vastu Consultation",
    tagline: "Comprehensive Devta Vaastu Architectural & Spatial Energy Alignment",
    badge: "Current Offer: ₹15,000 (Regular ₹25,000)",
    standardPrice: 25000,
    promoPrice: 15000,
    firstTimeOnly: false, // Standing price for everyone, NOT gated by first-time check
    currency: "₹",
    description: "Separate comprehensive spatial and architectural evaluation according to classical Devta Vaastu without demolition. Residential (₹2,499), Corporate & Retail (₹4,999), and Industrial & Factory (₹9,999) Vastu services are offered separately on /vastu.",
    deliverables: [
      "16-zone directional energy mapping",
      "Entrance, kitchen, bedroom, and workspace layout analysis",
      "Elemental balancing (Earth, Water, Fire, Air, Space)",
      "Zero-demolition remedial treatments & energy stabilizers",
    ],
    formats: ["Video Call (Floorplan Review)", "Voice Call", "Digital Report Consultation"],
  },
};

// Flat-Fee Pay-Per-Booking Consultation Configuration (Source of Truth: Confirmed Promotional Creative)
export interface FlatConsultationPricing {
  standardFee: number;
  firstConsultationFee: number;
  currency: string;
  discountAmount: number;
  discountPercentage: number;
  includedTopics: string[];
  formats: Array<"Voice Call" | "Video Call" | "Live Chat">;
}

export const FLAT_CONSULTATION_PRICING: FlatConsultationPricing = {
  standardFee: 2100,
  firstConsultationFee: 1051,
  currency: "₹",
  discountAmount: 1049,
  discountPercentage: 50,
  includedTopics: [
    "Career Insights & Professional Direction",
    "Financial Growth & Prosperity Roadmaps",
    "Relationship Harmony & Marriage Compatibility",
    "Health & Well-being Astrological Diagnostics",
    "Non-Destructive Vedic & Vastu Remedies",
  ],
  formats: ["Voice Call", "Video Call", "Live Chat"],
};

export const FIRST_CONSULTATION_OFFER = {
  standardFee: 2100,
  promotionalFee: 1051,
  discountAmount: 1049,
  discountPercentage: 50,
  code: "FIRST1051",
  promoCode: "FIRST1051",
  description: "Regular ₹2,100 • First Consultation ₹1,051 (Save ₹1,049, approx. 50%)",
};

// Kundli Full PDF Report Product (₹501 One-Time Download)
export const KUNDLI_PDF_PRODUCT = {
  id: "kundli_pdf",
  name: "Customized Janam Kundli PDF Dossier by Acharya Ji",
  price: 501,
  currency: "₹",
  tagline: "Custom-designed and hand-analyzed Kundli PDF dossier curated personally by Acharya Niraj Kumar",
  deliverables: [
    "High-resolution D1 Lagna & D9 Navamsha charts formatted for clean printing",
    "Planetary longitudes, avasthas, degrees & dignity matrix (exalted/debilitated)",
    "4-tier Vimshottari Dasha timeline (Mahadasha to Sookshmadasha)",
    "Classical dosha diagnosis (Manglik, Shani Sade Sati, Kaal Sarp, Pitra Dosha)",
    "Personalized gemstone, favorable color, number, and Vedic lifestyle remedies",
  ],
};

// ============================================================================
// NAVRATRI PROMOTIONAL CAMPAIGN CONFIGURATION (ABHIMANTRIT RUDRAKSH OFFER)
// ============================================================================
export interface NavratriPromoConfig {
  enabled: boolean;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  headline: string;
  subheadline: string;
  blessingDescription: string;
  applicabilityNote: string;
  appliesTo: "both" | "astro" | "vaastu";
  ctaText: string;
}

export const DEFAULT_NAVRATRI_PROMO_CONFIG: NavratriPromoConfig = {
  enabled: true,
  startDate: "2026-09-25",
  endDate: "2026-10-12", // Navratri festive offer concluded
  headline: "Get one abhimantrit Rudraksh on consultation — limited period offer, only for Navratri.",
  subheadline: "Special Festive Blessing • Auspicious Nine Nights of Maa Durga",
  blessingDescription:
    "Celebrate the sacred nine nights of Maa Durga. Every consultation booked during this festive window includes a genuine 5-Mukhi Nepali Rudraksh, consecrated (abhimantrit) with authentic Vedic stotras by Acharya Niraj Kumar for peace, health, and spiritual protection.",
  applicabilityNote:
    "Limited period offer — valid on all booked consultations (applies to both Vedic Astro Consultation and Vaastu Consultation).",
  appliesTo: "both",
  ctaText: "Book Consultation & Claim Rudraksh",
};

/**
 * Evaluates whether the Navratri promotional campaign is currently active.
 * Considers admin configuration, environment variables, and the active date window.
 */
export function isNavratriPromoActive(
  config?: Partial<NavratriPromoConfig> | null,
  referenceDate: Date = new Date()
): boolean {
  // 1. Environment variable forced overrides
  if (typeof process !== "undefined" && process.env) {
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_FORCE === "true") return true;
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_FORCE === "false") return false;
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_ENABLED === "false") return false;
  }

  const merged: NavratriPromoConfig = {
    ...DEFAULT_NAVRATRI_PROMO_CONFIG,
    ...(config || {}),
  };

  // Environment variable date overrides if supplied
  if (typeof process !== "undefined" && process.env) {
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_START) {
      merged.startDate = process.env.NEXT_PUBLIC_NAVRATRI_PROMO_START;
    }
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_END) {
      merged.endDate = process.env.NEXT_PUBLIC_NAVRATRI_PROMO_END;
    }
    if (process.env.NEXT_PUBLIC_NAVRATRI_PROMO_ENABLED !== undefined) {
      merged.enabled = process.env.NEXT_PUBLIC_NAVRATRI_PROMO_ENABLED === "true";
    }
  }

  if (!merged.enabled) {
    return false;
  }

  if (!merged.startDate || !merged.endDate) {
    return false;
  }

  try {
    // Parse start date: beginning of day (00:00:00.000)
    const [startYear, startMonth, startDay] = merged.startDate.split("-").map(Number);
    const startTime = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0).getTime();

    // Parse end date: end of day (23:59:59.999)
    const [endYear, endMonth, endDay] = merged.endDate.split("-").map(Number);
    const endTime = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999).getTime();

    const currentTime = referenceDate.getTime();

    return currentTime >= startTime && currentTime <= endTime;
  } catch {
    return false;
  }
}

// Legacy compatibility shim for transitioned components
export interface PricingTier {
  type: "chat" | "voice" | "video";
  label: string;
  ratePerMinute: number;
  flatFee: number;
  standardFee: number;
  currency: string;
  discountPercentage: number;
  effectiveFirstTimeRate: number;
  unit: string;
}

export const ADMIN_CONFIGURABLE_PRICING: Record<"chat" | "voice" | "video", PricingTier> = {
  chat: {
    type: "chat",
    label: "Live Chat Consultation",
    ratePerMinute: 15,
    flatFee: 1051,
    standardFee: 2100,
    currency: "₹",
    discountPercentage: 50,
    effectiveFirstTimeRate: 1051, // Flat ₹1,051 first-time promotional fee
    unit: "session",
  },
  voice: {
    type: "voice",
    label: "Voice Call Consultation",
    ratePerMinute: 20,
    flatFee: 1051,
    standardFee: 2100,
    currency: "₹",
    discountPercentage: 50,
    effectiveFirstTimeRate: 1051, // Flat ₹1,051 first-time promotional fee
    unit: "session",
  },
  video: {
    type: "video",
    label: "Video Call Consultation",
    ratePerMinute: 25,
    flatFee: 1051,
    standardFee: 2100,
    currency: "₹",
    discountPercentage: 50,
    effectiveFirstTimeRate: 1051, // Flat ₹1,051 first-time promotional fee
    unit: "session",
  },
};

// Core services
export const CORE_SERVICES = [
  {
    id: "kundli",
    title: "Kundli & Horoscope Reading",
    hindi: "जन्म कुण्डली एवं फलित ज्योतिष",
    description: "Deep insights into your life path, career, and relationships based on your birth chart with ancient mathematical calculations.",
    highlights: [
      "Lagna & planetary degrees calculation",
      "Vimshottari Dasha timing & life roadmap",
      "Manglik, Sade Sati & Kaal Sarp analysis",
    ],
    href: "/kundli-generator",
  },
  {
    id: "vastu",
    title: "Vastu Consultancy",
    hindi: "वैदिक वास्तु परामर्श (देवता व ऊर्जा वास्तु)",
    description: "Precision Devta Vastu, Energy Vastu, and AstroVastu using non-destructive, non-demolition scientific remedies.",
    highlights: [
      "Micro-zoning & 45 Devta energy flow alignment",
      "Zero-demolition elemental metallic & pyramid corrections",
      "Residential, corporate headquarters & industrial audits",
    ],
    href: "/vastu",
  },
  {
    id: "gemstone",
    title: "Gemstone Recommendation",
    hindi: "रत्न परामर्श एवं प्राण-प्रतिष्ठा",
    description: "Find the authentic gemstone to balance your planetary energies, strengthen beneficial planets, and bring harmony.",
    highlights: [
      "Govt.-certified 100% natural unheated stones",
      "Individualized Vedic consecration (Prana Pratishtha)",
      "Wearing rules, metal choice & muhurat timing",
    ],
    href: "/gemstones",
  },
  {
    id: "live-consultation",
    title: "Live 1-on-1 Consultation",
    hindi: "सीधा व्यक्तिगत परामर्श",
    description: "Direct 1-on-1 personal sessions via WhatsApp Call or Google Meet covering Kundli, Vastu, and Gemstones directly with Acharya Niraj Kumar.",
    highlights: [
      "Direct 1-on-1 session via WhatsApp Call or Google Meet",
      "Audio, video, or consultation text chat",
      "Transparent flat fee with 50% off first consultation",
    ],
    href: "/consult",
  },
];

// Verified Client Testimonials from https://aapkaastro.com/
export const PLACEHOLDER_TESTIMONIALS = [
  {
    id: "test-1",
    clientName: "Priya Sharma",
    city: "Entrepreneur, New Delhi",
    service: "Kundli & Vastu Suggestions",
    stars: 5,
    text: "I was going through a very tough phase in my career and personal life. The Kundli reading and Vastu suggestions from Aapka Astro were incredibly accurate. Within a few months of following their remedies, I saw a massive positive shift. Highly recommended!",
    verified: true,
  },
  {
    id: "test-2",
    clientName: "Vikramaditya Singhal",
    city: "Managing Director, Gurgaon",
    service: "Commercial Vastu Consultancy",
    stars: 5,
    text: "What makes Niraj Kumar uniquely effective is his logical, scientific approach to Vastu. He understood our layout bottlenecks immediately and applied micro-zone corrections without breaking a single wall. Productivity and flow improved remarkably.",
    verified: true,
  },
  {
    id: "test-3",
    clientName: "Ananya Deshmukh",
    city: "Senior Architect, Mumbai",
    service: "AstroVastu & Residential Audit",
    stars: 5,
    text: "Niraj Kumar's expertise in Logical Vastu and Astro Vastu goes far beyond conventional directional advice. Grounded in pure calculation and space balancing, zero superstition. Truly insightful guidance.",
    verified: true,
  },
  {
    id: "test-4",
    clientName: "Siddharth Malhotra",
    city: "Tech Founder, Bengaluru",
    service: "Career Guidance & Dasha Analysis",
    stars: 5,
    text: "Had a live 1-on-1 consultation regarding career expansion and investment timing. The planetary Dasha roadmap Acharya Ji predicted materialized precisely. Transparent, calm, and reassuring.",
    verified: true,
  },
  {
    id: "test-5",
    clientName: "Sunita Agarwal",
    city: "Jaipur, Rajasthan",
    service: "Kundli Reading & Gemstones",
    stars: 5,
    text: "The 50% first-session discount made it effortless to connect. The natural Yellow Sapphire prescribed with consecration brought immense mental peace and clarity to our family.",
    verified: true,
  },
];

// Official Contact & Sanctum Information from https://aapkaastro.com/
export const PLACEHOLDER_CONTACT_INFO = {
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "contact@aapkaastro.com",
  phone: "+91 931-121-5564",
  phoneRaw: "+919311215564",
  whatsapp: "+91 93112 15564",
  whatsappLink: "https://wa.me/919311215564",
  sanctumCity: "Unit No. A-1212 D, Tower A, Spectrum@Metro Phase 1, Sector 75, Noida, G.B. Nagar - U.P. 201301",
  address: "Unit No. A-1212 D, Tower A, Spectrum@Metro Phase 1, Sector 75, Noida, G.B. Nagar - U.P. 201301",
  operatingHours: "Monday – Sunday: 7:00 AM – 11:00 PM IST",
};

// Official Social Media Handles from https://aapkaastro.com/
export const PLACEHOLDER_SOCIAL_LINKS = {
  instagram: {
    name: "Instagram",
    url: "https://www.instagram.com/aapkaastrologer/",
    handle: "@aapkaastrologer",
  },
  youtube: {
    name: "YouTube",
    url: "https://www.youtube.com/@aapkaastro7900",
    embedUrl: "https://www.youtube.com/embed/hibDdoH5kbQ?si=1fp_acyv9bs01pLm",
    handle: "@aapkaastro7900",
  },
  facebook: {
    name: "Facebook",
    url: "https://www.facebook.com/aapkaastro",
    handle: "@aapkaastro",
  },
};

