/**
 * ============================================================================
 * CORPORATE & INDUSTRIAL VASTU CONSULTANCY — VERBATIM APPENDIX A DEFAULTS
 * ============================================================================
 * Source: Client Brief — Appendix A (used word for word).
 * Rules:
 * - Do NOT add claims, client names, numbers, case studies, testimonials, or guarantees.
 * - Always show the closing disclaimer.
 * - Future sections (caseStudies, insights, brochures, testimonials) stay EMPTY
 *   and hidden on the public page until populated via Admin → Corporate Vastu.
 */

export const CORPORATE_VASTU_ROUTE = "/corporate-industrial-vastu-consultancy";
export const CORPORATE_VASTU_COLLECTION = "corporate_vastu_page";
export const CORPORATE_VASTU_ENTRY_KEY = "main";
export const CORPORATE_CONSENT_VERSION = "corporate-vastu-v1.0";
export const CORPORATE_CONSENT_TEXT =
  "I consent to AapkaAstro contacting me confidentially regarding this corporate Vastu enquiry. I have read the Privacy Policy and understand I may withdraw consent at any time.";

export const CORPORATE_VASTU_INDUSTRIES = [
  "Dairy & Food Processing",
  "FMCG",
  "Manufacturing & Industrial Enterprises",
  "Real Estate & Infrastructure",
  "Warehousing & Logistics",
  "Retail & Commercial Establishments",
  "Hospitality",
  "Healthcare Establishments",
  "Corporate Offices",
  "Family-Owned Businesses",
] as const;

export const CORPORATE_DESIGNATION_OPTIONS = [
  "MD",
  "CEO",
  "Director",
  "Other",
] as const;

export const CORPORATE_PROPERTY_TYPES = [
  "Office",
  "Factory",
  "Warehouse",
  "Retail",
  "Real estate project",
  "Other",
] as const;

export const CORPORATE_CONSULTATION_TYPES = [
  "One-time",
  "Project",
  "Annual Retainer",
] as const;

export const CORPORATE_ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "SITE_VISIT",
  "PROPOSAL_SENT",
  "WON",
  "CLOSED",
] as const;

export type CorporateEnquiryStatus = (typeof CORPORATE_ENQUIRY_STATUSES)[number];

export interface CorporateVastuServiceCard {
  number: string;
  title: string;
  description: string;
  bullets: string[];
  closingNote?: string;
}

export interface CorporateVastuProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface CorporateVastuCaseStudy {
  id: string;
  title: string;
  industry: string;
  summary: string;
  details?: string;
}

export interface CorporateVastuInsight {
  id: string;
  title: string;
  summary: string;
  url?: string;
  publishedDate?: string;
}

export interface CorporateVastuBrochure {
  id: string;
  title: string;
  url: string;
  description?: string;
}

export interface CorporateVastuTestimonial {
  id: string;
  authorName: string;
  designation?: string;
  company?: string;
  quote: string;
  consentNote: string; // Required before publishing
}

export interface CorporateVastuImageSlot {
  src: string;
  alt: string;
}

export interface CorporateVastuPageContent {
  published: boolean;
  divisionBranding: string;
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    sectorsLine: string;
    ctaLabel: string;
    image: CorporateVastuImageSlot;
  };
  introduction: {
    tagline: string;
    paragraphs: string[];
    image: CorporateVastuImageSlot;
  };
  areasOfExpertise: {
    heading: string;
    items: string[];
  };
  servicesSection: {
    heading: string;
    cards: CorporateVastuServiceCard[];
    image: CorporateVastuImageSlot;
  };
  retainership: {
    heading: string;
    subheading: string;
    paragraphs: string[];
    listIntro: string;
    items: string[];
    closingParagraph: string;
    closingTagline: string;
    ctaLabel: string;
  };
  approach: {
    heading: string;
    intro: string;
    items: string[];
    closingNote: string;
    image: CorporateVastuImageSlot;
  };
  industries: {
    heading: string;
    items: string[];
  };
  process: {
    heading: string;
    steps: CorporateVastuProcessStep[];
  };
  whyAapkaAstro: {
    heading: string;
    subheading: string;
    paragraphs: string[];
    highlights: string[];
    closingStatement: string;
  };
  closingCta: {
    heading: string;
    paragraphs: string[];
    ctaHeading: string;
    ctaSubtext: string;
  };
  brandClosing: {
    name: string;
    tagline: string;
  };
  disclaimer: string;
  sectionVisibility: {
    introduction: boolean;
    areasOfExpertise: boolean;
    services: boolean;
    retainership: boolean;
    approach: boolean;
    industries: boolean;
    process: boolean;
    whyAapkaAstro: boolean;
    enquiryForm: boolean;
  };
  /** Hidden while empty — strictly nothing seeded */
  futureSections: {
    caseStudies: CorporateVastuCaseStudy[];
    insights: CorporateVastuInsight[];
    brochures: CorporateVastuBrochure[];
    testimonials: CorporateVastuTestimonial[];
  };
}

export const CORPORATE_VASTU_DEFAULT_CONTENT: CorporateVastuPageContent = {
  published: true,
  divisionBranding:
    "AapkaAstro · Corporate Vastu Advisory · Aligning Spaces. Empowering Businesses.",
  hero: {
    eyebrow: "Strategic Vastu Advisory",
    headline: "Corporate & Industrial Vastu Consultancy",
    subheadline: "Aligning Business Spaces with Vision, Growth & Harmony",
    sectorsLine: "Corporate • Industrial • Commercial • Real Estate",
    ctaLabel: "Schedule a Corporate Consultation",
    image: {
      src: "/images/corporate/hero-architecture.svg",
      alt: "Modern corporate headquarters architectural line drawing with directional orientation grid",
    },
  },
  introduction: {
    tagline:
      "Traditional Vastu Wisdom. Modern Business Perspective. Strategic Advisory.",
    paragraphs: [
      "Every business space has a purpose. Its orientation, layout, design and spatial environment can influence how people experience and interact with their workplace.",
      "At AapkaAstro, we integrate traditional Vastu Shastra principles with a practical understanding of modern business environments to help organisations create balanced, functional and harmonious spaces.",
      "From corporate offices and manufacturing facilities to warehouses, commercial developments and business expansion projects, we offer customised Vastu advisory solutions aligned with your organisational requirements.",
    ],
    image: {
      src: "/images/corporate/office-floorplan.svg",
      alt: "Modern corporate office architectural floor plan blueprint",
    },
  },
  areasOfExpertise: {
    heading: "Areas of Expertise",
    items: [
      "Corporate Offices",
      "Industrial & Manufacturing Facilities",
      "Warehouses & Logistics",
      "Real Estate & Commercial Projects",
      "Retail & Business Establishments",
      "Business Expansion & New Sites",
    ],
  },
  servicesSection: {
    heading: "Our Corporate Vastu Services",
    image: {
      src: "/images/corporate/industrial-campus.svg",
      alt: "Industrial plant and warehouse logistics zoning blueprint",
    },
    cards: [
      {
        number: "01",
        title: "Corporate Office Vastu",
        description:
          "Strategic Vastu assessment of corporate headquarters, offices and commercial establishments.",
        bullets: [
          "Chairman, MD and CEO cabins",
          "Departmental placement",
          "Boardrooms and conference rooms",
          "Reception and entrance planning",
          "Finance and accounts departments",
          "Employee workspaces",
          "Existing office layout optimisation",
        ],
      },
      {
        number: "02",
        title: "Industrial & Factory Vastu",
        description:
          "Specialised Vastu consultancy for manufacturing units, industrial plants and production facilities.",
        bullets: [
          "Industrial land and site selection",
          "Factory layout assessment",
          "Production and machinery placement",
          "Raw material and finished goods storage",
          "Electrical and utility zones",
          "Administrative blocks",
          "Factory expansion planning",
        ],
        closingNote:
          "Our recommendations respect operational requirements, engineering standards, industrial safety and statutory regulations.",
      },
      {
        number: "03",
        title: "Warehouse & Logistics Vastu",
        description:
          "Vastu advisory for warehouses, distribution centres, cold storage facilities and logistics infrastructure.",
        bullets: [
          "Site orientation and entrance assessment",
          "Loading and unloading areas",
          "Storage zone planning",
          "Inventory movement and circulation",
          "Administrative and operational spaces",
          "New warehouse selection",
        ],
      },
      {
        number: "04",
        title: "Real Estate & Commercial Project Vastu",
        description:
          "Strategic advisory for developers, architects, builders and commercial property owners, from concept to completion.",
        bullets: [
          "Land selection and plot assessment",
          "Master plan and layout review",
          "Commercial complexes",
          "Residential townships",
          "Shopping malls and retail developments",
          "Hospitality projects",
          "Pre-construction Vastu advisory",
        ],
      },
      {
        number: "05",
        title: "Retail & Business Establishment Vastu",
        description:
          "Customised Vastu solutions for retail chains, showrooms, restaurants, hotels and customer-facing establishments.",
        bullets: [
          "Customer entrance and movement",
          "Billing and cash counter placement",
          "Product display zones",
          "Owner and management cabins",
          "Brand outlet expansion",
          "Multi-location Vastu assessment",
        ],
      },
      {
        number: "06",
        title: "Business Expansion & New Site Advisory",
        description:
          "Make Vastu considerations a part of your business expansion planning.",
        bullets: [],
        closingNote:
          "We assist organisations in evaluating prospective offices, industrial properties, commercial spaces and new project locations before acquisition, leasing or construction.",
      },
    ],
  },
  retainership: {
    heading: "Corporate Vastu Retainership",
    subheading: "Your Long-Term Strategic Vastu Partner",
    paragraphs: [
      "Business environments evolve continuously. New offices, expansion projects, operational changes and infrastructure development require ongoing planning and review.",
      "AapkaAstro offers structured corporate Vastu retainership programmes designed to provide continuous advisory support to organisations.",
    ],
    listIntro: "Our retainership services can include:",
    items: [
      "Dedicated Corporate Vastu Advisor",
      "Periodic Vastu audits and site visits",
      "Quarterly management review meetings",
      "New property and project assessment",
      "Layout and architectural plan review",
      "Multi-location Vastu consultancy",
      "Implementation guidance",
      "Priority consultation support",
      "Annual Vastu assessment report",
    ],
    closingParagraph:
      "Engagements can be customised according to the organisation's size, geographical presence, operational requirements and expansion plans.",
    closingTagline:
      "One Strategic Partner. Multiple Business Locations. Continuous Advisory.",
    ctaLabel: "Explore Retainership Programmes",
  },
  approach: {
    heading: "Our Vastu Assessment Approach",
    intro:
      "Our approach combines traditional Vastu principles with practical spatial assessment.",
    items: [
      "16 Directional Zone Analysis",
      "45 Devta Vastu Analysis",
      "Panch Tatva Assessment",
      "Energy Vastu Assessment",
      "Entrance and Orientation Analysis",
      "Departmental and Functional Placement",
      "Workplace Environment Assessment",
      "Practical and Non-Structural Remedies, wherever feasible",
    ],
    closingNote:
      "We focus on recommendations that respect existing infrastructure, business continuity and operational constraints.",
    image: {
      src: "/images/corporate/vastu-grid-diagram.svg",
      alt: "Geometric 16-directional-zone spatial analysis diagram",
    },
  },
  industries: {
    heading: "Industries We Serve",
    items: [...CORPORATE_VASTU_INDUSTRIES],
  },
  process: {
    heading: "Our Consulting Process",
    steps: [
      {
        step: "Step 1",
        title: "Business Understanding",
        description:
          "Understanding your organisation, operational requirements and project objectives.",
      },
      {
        step: "Step 2",
        title: "Site & Layout Assessment",
        description:
          "Detailed assessment of the property, architectural plans, directions and functional zones.",
      },
      {
        step: "Step 3",
        title: "Comprehensive Vastu Analysis",
        description:
          "Evaluation based on traditional Vastu principles and practical spatial considerations.",
      },
      {
        step: "Step 4",
        title: "Strategic Recommendations",
        description:
          "A customised report with prioritised recommendations and practical solutions.",
      },
      {
        step: "Step 5",
        title: "Implementation Support",
        description:
          "Coordination with management, architects, interior designers and project teams, as required.",
      },
      {
        step: "Step 6",
        title: "Periodic Review",
        description:
          "Follow-up assessments and continuous advisory support under the agreed engagement.",
      },
    ],
  },
  whyAapkaAstro: {
    heading: "Why AapkaAstro?",
    subheading: "Where Corporate Experience Meets Vastu Expertise",
    paragraphs: [
      "Led by Acharya Niraj Kumar Sinha, Astrologer & Vastu Consultant, AapkaAstro brings together traditional Vastu knowledge and senior-level corporate leadership experience.",
      "Our understanding of business operations, sales, distribution, organisational structures and commercial environments enables us to approach Vastu consultancy from both a traditional and a practical business perspective.",
    ],
    highlights: [
      "Senior-level corporate leadership experience",
      "Business-oriented Vastu advisory",
      "Customised, industry-specific recommendations",
      "Practical solutions with minimal operational disruption",
      "Confidential and professional engagements",
      "Long-term strategic advisory approach",
    ],
    closingStatement:
      "We believe that Vastu consultancy should complement business strategy, modern architecture and operational efficiency rather than interfere with them.",
  },
  closingCta: {
    heading: "Build Spaces That Align With Your Business Vision",
    paragraphs: [
      "Whether you are planning a new corporate office, expanding your manufacturing facility, developing a commercial project or evaluating your existing business premises, AapkaAstro can assist you with a structured Vastu advisory approach.",
      "Let us be your strategic partner in creating balanced and harmonious business spaces.",
    ],
    ctaHeading: "Schedule a Confidential Corporate Consultation",
    ctaSubtext:
      "Connect with us to discuss your organisation's Vastu requirements, upcoming projects or annual advisory engagement.",
  },
  brandClosing: {
    name: "AapkaAstro",
    tagline: "Aligning Your Destiny.",
  },
  disclaimer:
    "Vastu advisory is based on traditional principles and is complementary to professional architectural, engineering and business advice. Specific financial or business outcomes are not guaranteed.",
  sectionVisibility: {
    introduction: true,
    areasOfExpertise: true,
    services: true,
    retainership: true,
    approach: true,
    industries: true,
    process: true,
    whyAapkaAstro: true,
    enquiryForm: true,
  },
  futureSections: {
    caseStudies: [],
    insights: [],
    brochures: [],
    testimonials: [],
  },
};
