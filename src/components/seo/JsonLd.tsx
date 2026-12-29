import React from "react";
import { PLACEHOLDER_ASTROLOGER, PLACEHOLDER_CONTACT_INFO, PLACEHOLDER_SOCIAL_LINKS } from "@/config/placeholderContent";

export interface LocalBusinessJsonLdProps {
  url?: string;
  name?: string;
  telephone?: string;
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
}

export function LocalBusinessJsonLd({
  url = "https://www.aapkaastro.com",
  name = "Aapka Astro — Vedic Astrology, Vastu & Gemstone Wisdom",
  telephone = PLACEHOLDER_CONTACT_INFO.phone,
  address = {
    streetAddress: "Unit No. A-1212 D, Tower A, Spectrum@Metro Phase 1, Sector 75",
    addressLocality: "Noida, G.B. Nagar",
    addressRegion: "Uttar Pradesh",
    postalCode: "201301",
    addressCountry: "IN",
  },
}: LocalBusinessJsonLdProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name,
    url,
    telephone,
    priceRange: "₹501 - ₹25,000",
    image: "https://www.aapkaastro.com/images/logo.png",
    address: {
      "@type": "PostalAddress",
      ...address,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 28.5672,
      longitude: 77.3248,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "07:00",
      closes: "23:00",
    },
    sameAs: [
      PLACEHOLDER_SOCIAL_LINKS.instagram.url,
      PLACEHOLDER_SOCIAL_LINKS.facebook.url,
      PLACEHOLDER_SOCIAL_LINKS.youtube.url,
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Vedic Astrology & Vastu Consultation Products",
      itemListElement: [
        {
          "@type": "Offer",
          name: "1-on-1 Vedic Astrology Consultation (First-Time Promotional Offer)",
          price: "1051",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/consult",
          description: "Flat ₹1,051 first-time introductory fee (Regular returning fee ₹2,100; save ₹1,049). Detailed personal consultation with no fixed time limit and no per-minute billing.",
          priceSpecification: [
            {
              "@type": "UnitPriceSpecification",
              price: "1051",
              priceCurrency: "INR",
              name: "First-Time Consultation Promotional Fee",
            },
            {
              "@type": "UnitPriceSpecification",
              price: "2100",
              priceCurrency: "INR",
              priceType: "https://schema.org/ListPrice",
              name: "Regular Standard Consultation Fee",
            },
          ],
        },
        {
          "@type": "Offer",
          name: "1-on-1 Vedic Astrology Consultation (Standard Returning Rate)",
          price: "2100",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/consult",
          description: "Standard flat fee of ₹2,100 for returning personal astrology consultations. No fixed time limit and no per-minute billing.",
        },
        {
          "@type": "Offer",
          name: "Residential Vastu Shastra (Enquiry Service)",
          price: "2499",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/vastu?package=residential",
          description: "Separate residential Vastu enquiry service for apartments, villas, and independent houses (₹2,499; no online payment on enquiry submission).",
        },
        {
          "@type": "Offer",
          name: "Corporate & Retail Vastu (Enquiry Service)",
          price: "4999",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/vastu?package=commercial",
          description: "Separate corporate and retail Vastu enquiry service for offices, showrooms, clinics, and retail outlets (₹4,999; no online payment on enquiry submission).",
        },
        {
          "@type": "Offer",
          name: "Industrial & Factory Vastu (Enquiry Service)",
          price: "9999",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/vastu?package=industrial",
          description: "Separate industrial and factory Vastu enquiry service for manufacturing plants, warehouses, and processing units (₹9,999; no online payment on enquiry submission).",
        },
        {
          "@type": "Offer",
          name: "Comprehensive Vastu Consultation",
          price: "15000",
          priceCurrency: "INR",
          url: "https://www.aapkaastro.com/consult?product=vaastu",
          description: "Comprehensive Vastu Consultation: Current promotional fee ₹15,000 (Regular ₹25,000).",
          priceSpecification: [
            {
              "@type": "UnitPriceSpecification",
              price: "15000",
              priceCurrency: "INR",
              name: "Current Promotional Fee",
            },
            {
              "@type": "UnitPriceSpecification",
              price: "25000",
              priceCurrency: "INR",
              priceType: "https://schema.org/ListPrice",
              name: "Regular Standard Fee",
            },
          ],
        },
        {
          "@type": "Offer",
          name: "Janam Kundli Full PDF Report",
          price: "501",
          priceCurrency: "INR",
          description: "Downloadable high-precision formatted PDF report for Flat ₹501.",
        },
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function PersonJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PLACEHOLDER_ASTROLOGER.displayName,
    jobTitle: "Principal Vedic Astrologer & Vastu Consultant",
    worksFor: {
      "@type": "Organization",
      name: "Aapka Astro",
      url: "https://www.aapkaastro.com",
    },
    description: PLACEHOLDER_ASTROLOGER.bio,
    image: "https://www.aapkaastro.com/images/logo.png",
    url: "https://www.aapkaastro.com/about",
    knowsAbout: [
      "Vedic Astrology (Parashari & Jaimini)",
      "Vedic Vastu Shastra",
      "Ratna Vigyan (Vedic Gemology)",
      "Panchang Calculation",
      "Muhurat Shastra",
    ],
    sameAs: [
      PLACEHOLDER_SOCIAL_LINKS.instagram.url,
      PLACEHOLDER_SOCIAL_LINKS.facebook.url,
      PLACEHOLDER_SOCIAL_LINKS.youtube.url,
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function ConsultationServicesJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Aapka Astro Consultation Products & Services",
    itemListElement: [
      {
        "@type": "Service",
        name: "1-on-1 Vedic Astrology Consultation",
        description:
          "Detailed 1-on-1 personal Vedic horoscope reading with Acharya Niraj Kumar across Voice, Video, or Live Chat. No fixed time limit and no per-minute billing.",
        provider: { "@type": "Organization", name: "Aapka Astro" },
        offers: [
          {
            "@type": "Offer",
            name: "First-Time Promotional Offer",
            priceCurrency: "INR",
            price: "1051",
            priceValidUntil: "2027-12-31",
            url: "https://www.aapkaastro.com/consult",
            description: "Flat ₹1,051 introductory fee for first-time clients (Regular ₹2,100; save ₹1,049).",
            priceSpecification: [
              {
                "@type": "UnitPriceSpecification",
                price: "1051",
                priceCurrency: "INR",
                name: "First-Time Promotional Fee",
              },
              {
                "@type": "UnitPriceSpecification",
                price: "2100",
                priceCurrency: "INR",
                priceType: "https://schema.org/ListPrice",
                name: "Regular Standard Fee",
              },
            ],
          },
          {
            "@type": "Offer",
            name: "Standard Returning Consultation",
            priceCurrency: "INR",
            price: "2100",
            priceValidUntil: "2027-12-31",
            url: "https://www.aapkaastro.com/consult",
            description: "Standard flat fee ₹2,100 for returning personal astrology consultations.",
          },
        ],
      },
      {
        "@type": "Service",
        name: "Residential Vastu Shastra",
        description:
          "Separate enquiry-based Vastu Shastra service for apartments, villas, independent houses, and duplexes. No online checkout payment on enquiry submission.",
        provider: { "@type": "Organization", name: "Aapka Astro" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "2499",
          url: "https://www.aapkaastro.com/vastu?package=residential",
          description: "Approved fee: ₹2,499 (enquiry service on /vastu; payment is not taken during enquiry submission).",
        },
      },
      {
        "@type": "Service",
        name: "Corporate & Retail Vastu",
        description:
          "Separate enquiry-based Vastu service for offices, showrooms, clinics, and retail outlets. No online checkout payment on enquiry submission.",
        provider: { "@type": "Organization", name: "Aapka Astro" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "4999",
          url: "https://www.aapkaastro.com/vastu?package=commercial",
          description: "Approved fee: ₹4,999 (enquiry service on /vastu; payment is not taken during enquiry submission).",
        },
      },
      {
        "@type": "Service",
        name: "Industrial & Factory Vastu",
        description:
          "Separate enquiry-based Vastu service for manufacturing plants, warehouses, and processing units. No online checkout payment on enquiry submission.",
        provider: { "@type": "Organization", name: "Aapka Astro" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "9999",
          url: "https://www.aapkaastro.com/vastu?package=industrial",
          description: "Approved fee: ₹9,999 (enquiry service on /vastu; payment is not taken during enquiry submission).",
        },
      },
      {
        "@type": "Service",
        name: "Comprehensive Vastu Consultation",
        description:
          "Comprehensive 16-zone Devta Vaastu and Energy Vaastu evaluation without structural demolition. Separate booking checkout service.",
        provider: { "@type": "Organization", name: "Aapka Astro" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "15000",
          priceValidUntil: "2027-12-31",
          url: "https://www.aapkaastro.com/consult?product=vaastu",
          description: "Current promotional fee ₹15,000 (Regular ₹25,000).",
          priceSpecification: [
            {
              "@type": "UnitPriceSpecification",
              price: "15000",
              priceCurrency: "INR",
              name: "Current Promotional Fee",
            },
            {
              "@type": "UnitPriceSpecification",
              price: "25000",
              priceCurrency: "INR",
              priceType: "https://schema.org/ListPrice",
              name: "Regular Standard Fee",
            },
          ],
        },
      },
      {
        "@type": "Product",
        name: "Comprehensive Janam Kundli PDF Report",
        description:
          "Full formatted, multi-page downloadable PDF Vedic astrological dossier calculated from verified Swiss Ephemeris.",
        image: "https://www.aapkaastro.com/images/logo.png",
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "501",
          priceValidUntil: "2027-12-31",
          availability: "https://schema.org/InStock",
          url: "https://www.aapkaastro.com/kundli-generator",
          description: "Download Full Formatted PDF Report for Flat ₹501 (Free online chart viewing permanently complimentary).",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
