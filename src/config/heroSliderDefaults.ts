/**
 * Built-in defaults for the two-slide homepage hero banner.
 * Used automatically whenever the database is empty or unavailable.
 */

export type HeroSlideKind = "corporate" | "astrology";

export interface HeroSlideData {
  id: string;
  kind: HeroSlideKind;
  eyebrow: string;
  eyebrowHi: string;
  headline: string;
  headlineHi: string;
  subline: string;
  sublineHi: string;
  primaryCtaLabel: string;
  primaryCtaLabelHi: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaLabelHi: string;
  secondaryCtaHref: string;
  imageUrl: string;
  imageAlt: string;
  order: number;
  visible: boolean;
}

export const HERO_SLIDE_AUTO_INTERVAL_MS = 7000;

export const DEFAULT_HERO_SLIDES: HeroSlideData[] = [
  {
    id: "slide-corporate-vastu",
    kind: "corporate",
    eyebrow: "Strategic Vastu Advisory",
    // Draft Hindi translation — flagged for Acharya Niraj Kumar's review
    eyebrowHi: "रणनीतिक वास्तु परामर्श",
    headline: "Aligning Business Spaces with Vision, Growth & Harmony",
    // Draft Hindi translation — flagged for Acharya Niraj Kumar's review
    headlineHi: "व्यावसायिक स्थानों को दृष्टिकोण, विकास और संतुलन से संरेखित करना",
    subline: "Corporate • Industrial • Commercial • Real Estate",
    sublineHi: "कॉर्पोरेट • औद्योगिक • वाणिज्यिक • रियल एस्टेट",
    primaryCtaLabel: "Schedule a Corporate Consultation",
    primaryCtaLabelHi: "कॉर्पोरेट परामर्श निर्धारित करें",
    primaryCtaHref: "/corporate-industrial-vastu-consultancy#corporate-enquiry-form",
    secondaryCtaLabel: "Explore Retainership Programmes",
    secondaryCtaLabelHi: "रिटेनरशिप प्रोग्राम देखें",
    secondaryCtaHref: "/corporate-industrial-vastu-consultancy#retainership-section",
    imageUrl: "/images/corporate/hero-architecture.svg",
    imageAlt:
      "Original architectural line drawing of a modern corporate office and industrial facility with directional Vastu orientation grid",
    order: 1,
    visible: true,
  },
  {
    id: "slide-vedic-astrology",
    kind: "astrology",
    eyebrow: "Aligning Business Spaces with Vision, Growth & Harmony",
    // Draft Hindi translation — flagged for Acharya Niraj Kumar's review
    eyebrowHi: "व्यावसायिक स्थानों को दृष्टिकोण, विकास और संतुलन से संरेखित करना",
    headline: "Sacred Vedic Wisdom, Guided by Acharya Niraj Kumar",
    headlineHi: "प्रामाणिक वैदिक मार्गदर्शन, आचार्य नीरज कुमार के साथ",
    subline:
      "Aapka Astro is led by Acharya Niraj Kumar, a practitioner who brings together deep traditional learning and rare real-world experience.",
    sublineHi:
      "आपका एस्ट्रो का नेतृत्व आचार्य नीरज कुमार द्वारा किया जाता है, जो गहन पारंपरिक वैदिक ज्ञान और दो दशकों से अधिक के वरिष्ठ कॉर्पोरेट नेतृत्व अनुभव का संगम प्रस्तुत करते हैं।",
    primaryCtaLabel: "Book Live Consultation",
    primaryCtaLabelHi: "लाइव परामर्श बुक करें",
    primaryCtaHref: "/consult",
    secondaryCtaLabel: "Calculate Free Janam Kundli",
    secondaryCtaLabelHi: "मुफ़्त जन्म कुंडली बनाएँ",
    secondaryCtaHref: "/kundli-generator",
    imageUrl: "/gallery/convocation_2026_silver_medal.jpg",
    imageAlt:
      "Acharya Niraj Kumar receiving his Diploma in Astrology – Praveen (3rd Level) certificate while wearing the Silver Medal at the IRIW Convocation, 6 December 2026",
    order: 2,
    visible: true,
  },
];
