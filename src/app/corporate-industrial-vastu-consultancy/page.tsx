import React from "react";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Download,
  Factory,
  FileText,
  Landmark,
  Layers,
  Lock,
  ShieldCheck,
  Store,
  Warehouse,
} from "lucide-react";
import { CorporateVastuContentService } from "@/lib/services/corporateVastuContentService";
import { CORPORATE_VASTU_ROUTE } from "@/config/corporateVastuDefaults";
import { CorporateEnquiryForm } from "./CorporateEnquiryForm";

export const revalidate = 300;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.aapkaastro.com";
const canonicalUrl = `${siteUrl}${CORPORATE_VASTU_ROUTE}`;

export const metadata: Metadata = {
  title: "Corporate & Industrial Vastu Consultant in Delhi NCR – AapkaAstro",
  description:
    "Professional corporate and industrial Vastu consultancy for offices, factories, warehouses and real estate projects. Explore annual Vastu retainership with AapkaAstro.",
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    title: "Corporate & Industrial Vastu Consultant in Delhi NCR – AapkaAstro",
    description:
      "Professional corporate and industrial Vastu consultancy for offices, factories, warehouses and real estate projects. Explore annual Vastu retainership with AapkaAstro.",
    url: canonicalUrl,
    siteName: "AapkaAstro · Corporate Vastu Advisory",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${siteUrl}/images/corporate/og-corporate-vastu.png`,
        width: 1200,
        height: 630,
        alt: "AapkaAstro Corporate & Industrial Vastu Consultancy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corporate & Industrial Vastu Consultant in Delhi NCR – AapkaAstro",
    description:
      "Professional corporate and industrial Vastu consultancy for offices, factories, warehouses and real estate projects. Explore annual Vastu retainership with AapkaAstro.",
    images: [`${siteUrl}/images/corporate/og-corporate-vastu.png`],
  },
};

const SERVICE_ICONS = [Building2, Factory, Warehouse, Landmark, Store, Compass];

export default async function CorporateVastuPage() {
  const { content } = await CorporateVastuContentService.getPageContent();
  let inlineHeroSvg: string | null = null;
  if (content.hero.image.src === "/images/corporate/hero-architecture.svg") {
    try {
      inlineHeroSvg = fs.readFileSync(
        path.join(process.cwd(), "public/images/corporate/hero-architecture.svg"),
        "utf-8"
      );
    } catch {
      inlineHeroSvg = null;
    }
  }

  // Structured data: Service schema strictly WITHOUT ratings, reviews, or prices
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Corporate & Industrial Vastu Consultancy",
    serviceType: "Corporate and Industrial Vastu Advisory",
    url: canonicalUrl,
    description:
      "Professional corporate and industrial Vastu consultancy for offices, factories, warehouses and real estate projects. Explore annual Vastu retainership with AapkaAstro.",
    provider: {
      "@type": "Organization",
      name: "AapkaAstro · Corporate Vastu Advisory",
      url: siteUrl,
    },
    areaServed: [
      { "@type": "Place", name: "Delhi NCR" },
      { "@type": "Country", name: "India" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Corporate Vastu Services",
      itemListElement: content.servicesSection.cards.map((card) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: card.title,
          description: card.description,
        },
      })),
    },
  };

  if (!content.published) {
    return (
      <div
        lang="en"
        className="min-h-[70vh] bg-[#0B1B32] text-[#FAF8F4] flex items-center justify-center px-6 py-24"
      >
        <div className="max-w-xl text-center space-y-4 border border-[#C5A059]/40 bg-[#0F2442] p-10 rounded-xl">
          <p className="text-xs uppercase tracking-[0.25em] text-[#C5A059] font-semibold">
            {content.divisionBranding}
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#FAF8F4]">
            Advisory Page Temporarily Unavailable
          </h1>
          <p className="text-sm text-[#FAF8F4]/80 leading-relaxed">
            This corporate advisory page is currently being updated by our desk. Please check back shortly.
          </p>
          <p className="text-xs text-[#FAF8F4]/60 pt-4 border-t border-[#C5A059]/25">
            {content.disclaimer}
          </p>
        </div>
      </div>
    );
  }

  const vis = content.sectionVisibility;
  const { caseStudies, insights, brochures, testimonials } = content.futureSections;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <div
        lang="en"
        data-testid="corporate-vastu-page"
        className="cv-theme min-h-screen bg-[#FAF8F4] text-[#0B1B32]"
      >
        {/* 1. DIVISION BRANDING BAR */}
        <div className="bg-[#081426] border-b border-[#C5A059]/30 px-4 py-2.5 text-center">
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.12em] uppercase text-[#E5D3A8]">
            {content.divisionBranding}
          </p>
        </div>

        {/* 2. HERO SECTION */}
        <section className="relative bg-[#0B1B32] text-[#FAF8F4] border-b-2 border-[#C5A059]/60 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/60 bg-[#102542] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5D3A8]">
                  <span>{content.hero.eyebrow}</span>
                </div>

                <h1 className="font-temple text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-[#FAF8F4]">
                  {content.hero.headline}
                </h1>

                <p className="text-lg sm:text-2xl font-light text-[#E5D3A8] leading-snug">
                  {content.hero.subheadline}
                </p>

                <p className="text-xs sm:text-sm uppercase tracking-[0.18em] text-[#FAF8F4]/80 border-l-2 border-[#C5A059] pl-4 py-1">
                  {content.hero.sectorsLine}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href="#corporate-enquiry-form"
                    data-testid="hero-schedule-cta"
                    className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#C5A059] hover:bg-[#D4B473] text-[#0B1B32] font-bold text-sm px-7 py-4 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FAF8F4] focus:ring-offset-2 focus:ring-offset-[#0B1B32]"
                  >
                    <span>{content.hero.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  {vis.retainership && (
                    <a
                      href="#retainership-section"
                      className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#C5A059]/60 text-[#FAF8F4] hover:bg-[#102542] font-medium text-sm px-6 py-4 transition-colors focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    >
                      <span>{content.retainership.ctaLabel}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-sm border border-[#C5A059]/45 bg-[#081426] p-2 shadow-2xl">
                  {inlineHeroSvg ? (
                    <div
                      className="w-full [&_svg]:w-full [&_svg]:h-auto [&_svg]:block rounded-xs"
                      dangerouslySetInnerHTML={{ __html: inlineHeroSvg }}
                    />
                  ) : (
                    <img
                      src={content.hero.image.src}
                      alt={content.hero.image.alt}
                      width={800}
                      height={560}
                      fetchPriority="high"
                      className="w-full h-auto block rounded-xs"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. INTRODUCTION */}
        {vis.introduction && (
          <section className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <h2 className="font-temple text-2xl sm:text-3xl font-bold text-[#0B1B32] leading-snug">
                    {content.introduction.tagline}
                  </h2>
                  <div className="h-0.5 w-20 bg-[#C5A059]" aria-hidden="true" />
                  <div className="space-y-4 text-sm sm:text-base text-[#23334B] leading-relaxed">
                    {content.introduction.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <div className="rounded-sm border border-[#C5A059]/50 bg-white p-3 shadow-sm">
                    <img
                      src={content.introduction.image.src}
                      alt={content.introduction.image.alt}
                      width={640}
                      height={420}
                      className="w-full h-auto block"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. AREAS OF EXPERTISE */}
        {vis.areasOfExpertise && (
          <section className="bg-[#FFFFFF] border-b border-[#E2DACB] py-14 lg:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24] mb-1">
                    Advisory Domains
                  </p>
                  <h2 className="font-temple text-2xl sm:text-3xl font-bold text-[#0B1B32]">
                    {content.areasOfExpertise.heading}
                  </h2>
                </div>
                <div className="h-px flex-1 bg-[#E2DACB] hidden sm:block mx-6 mb-3" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {content.areasOfExpertise.items.map((item, idx) => {
                  const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3.5 rounded-sm border border-[#E2DACB] bg-[#FAF8F4] px-5 py-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0B1B32] text-[#C5A059]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-[#0B1B32]">{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. SIX CORPORATE VASTU SERVICES */}
        {vis.services && (
          <section
            id="corporate-services"
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 900px" }}
            className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16 lg:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24] mb-1.5">
                    Core Offerings
                  </p>
                  <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#0B1B32]">
                    {content.servicesSection.heading}
                  </h2>
                </div>
                <div className="hidden lg:block w-80 rounded-sm border border-[#C5A059]/45 bg-[#0B1B32] p-1.5">
                  <img
                    src={content.servicesSection.image.src}
                    alt={content.servicesSection.image.alt}
                    width={640}
                    height={420}
                    className="w-full h-auto block"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {content.servicesSection.cards.map((card, idx) => (
                  <article
                    key={`${card.number}-${idx}`}
                    className="flex flex-col justify-between rounded-sm border border-[#D8CEBC] border-t-4 border-t-[#0B1B32] bg-white p-6 sm:p-7 shadow-xs"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-[#EFE9DC] pb-3">
                        <span className="font-temple text-2xl font-bold text-[#7D5F24]">
                          {card.number}.
                        </span>
                        <Layers className="h-4 w-4 text-[#0B1B32]/50" aria-hidden="true" />
                      </div>
                      <h3 className="font-temple text-xl font-bold text-[#0B1B32] leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#2A3B54] leading-relaxed">{card.description}</p>
                      {card.bullets.length > 0 && (
                        <ul className="space-y-2 text-xs sm:text-sm text-[#23334B]">
                          {card.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A059]" aria-hidden="true" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {card.closingNote && (
                      <p className="mt-5 pt-4 border-t border-[#EFE9DC] text-xs sm:text-sm text-[#2A3B54] leading-relaxed">
                        {card.closingNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. CORPORATE VASTU RETAINERSHIP */}
        {vis.retainership && (
          <section
            id="retainership-section"
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 700px" }}
            className="bg-[#0B1B32] text-[#FAF8F4] border-b-2 border-[#C5A059]/60 py-16 lg:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C5A059]">
                    Long-Term Partnership
                  </p>
                  <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#FAF8F4]">
                    {content.retainership.heading}
                  </h2>
                  <p className="text-lg font-medium text-[#E5D3A8]">
                    {content.retainership.subheading}
                  </p>
                  <div className="h-0.5 w-16 bg-[#C5A059]" aria-hidden="true" />
                  <div className="space-y-4 text-sm sm:text-base text-[#FAF8F4]/85 leading-relaxed">
                    {content.retainership.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  <p className="text-sm font-semibold text-[#E5D3A8] border-l-2 border-[#C5A059] pl-4 py-1">
                    {content.retainership.closingTagline}
                  </p>
                  <div className="pt-2">
                    <a
                      href="#corporate-enquiry-retainer"
                      className="inline-flex items-center gap-2.5 rounded-sm bg-[#C5A059] hover:bg-[#D4B473] text-[#0B1B32] font-bold text-sm px-7 py-3.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FAF8F4]"
                    >
                      <span>{content.retainership.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-sm border border-[#C5A059]/45 bg-[#102542] p-6 sm:p-8 space-y-5">
                  <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#E5D3A8]">
                    {content.retainership.listIntro}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {content.retainership.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-sm border border-[#C5A059]/25 bg-[#0B1B32]/70 p-3.5 text-sm text-[#FAF8F4]"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs sm:text-sm text-[#FAF8F4]/80 pt-3 border-t border-[#C5A059]/25 leading-relaxed">
                    {content.retainership.closingParagraph}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 7. ASSESSMENT APPROACH */}
        {vis.approach && (
          <section
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 600px" }}
            className="bg-white border-b border-[#E2DACB] py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-4 order-2 lg:order-1">
                  <div className="rounded-sm border border-[#E2DACB] bg-[#FAF8F4] p-4">
                    <img
                      src={content.approach.image.src}
                      alt={content.approach.image.alt}
                      width={420}
                      height={420}
                      className="w-full h-auto block max-w-xs mx-auto"
                    />
                  </div>
                </div>

                <div className="lg:col-span-8 order-1 lg:order-2 space-y-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24] mb-1">
                      Methodology
                    </p>
                    <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#0B1B32]">
                      {content.approach.heading}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-[#2A3B54]">{content.approach.intro}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {content.approach.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 rounded-sm border border-[#E2DACB] bg-[#FAF8F4] p-4 text-sm font-medium text-[#0B1B32]"
                      >
                        <Compass className="h-4 w-4 text-[#7D5F24] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-sm text-[#23334B] border-l-2 border-[#C5A059] pl-4 py-1 leading-relaxed">
                    {content.approach.closingNote}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 8. INDUSTRIES WE SERVE */}
        {vis.industries && (
          <section
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 350px" }}
            className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24] mb-1">
                  Sectors
                </p>
                <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#0B1B32]">
                  {content.industries.heading}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {content.industries.items.map((ind, idx) => (
                  <div
                    key={idx}
                    className="rounded-sm border border-[#D8CEBC] bg-white px-4 py-4 flex items-center justify-center text-center text-xs sm:text-sm font-semibold text-[#0B1B32]"
                  >
                    {ind}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. SIX-STEP CONSULTING PROCESS */}
        {vis.process && (
          <section
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 550px" }}
            className="bg-white border-b border-[#E2DACB] py-16 lg:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24] mb-1">
                  Engagement Workflow
                </p>
                <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#0B1B32]">
                  {content.process.heading}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {content.process.steps.map((s, idx) => (
                  <div key={idx} className="rounded-sm border border-[#D8CEBC] bg-[#FAF8F4] p-6 space-y-2.5">
                    <span className="inline-block rounded-xs bg-[#0B1B32] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E5D3A8]">
                      {s.step}
                    </span>
                    <h3 className="font-temple text-lg font-bold text-[#0B1B32] pt-1">{s.title}</h3>
                    <p className="text-sm text-[#2A3B54] leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 10. WHY AAPKAASTRO? */}
        {vis.whyAapkaAstro && (
          <section
            style={{ contentVisibility: "auto", containIntrinsicSize: "0 550px" }}
            className="bg-[#0B1B32] text-[#FAF8F4] border-b-2 border-[#C5A059]/60 py-16 lg:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C5A059]">
                    Advisory Leadership
                  </p>
                  <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#FAF8F4]">
                    {content.whyAapkaAstro.heading}
                  </h2>
                  <p className="text-lg font-medium text-[#E5D3A8]">
                    {content.whyAapkaAstro.subheading}
                  </p>
                  <div className="h-0.5 w-16 bg-[#C5A059]" aria-hidden="true" />
                  <div className="space-y-4 text-sm sm:text-base text-[#FAF8F4]/85 leading-relaxed">
                    {content.whyAapkaAstro.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {content.whyAapkaAstro.highlights.map((h, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-sm border border-[#C5A059]/35 bg-[#102542] p-4 text-sm font-medium text-[#FAF8F4]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#C5A059] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm text-[#E5D3A8] bg-[#102542]/70 border-l-2 border-[#C5A059] p-4 leading-relaxed">
                    {content.whyAapkaAstro.closingStatement}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FUTURE SECTIONS — STRICTLY HIDDEN WHILE EMPTY */}
        {caseStudies.length > 0 && (
          <section className="bg-white border-b border-[#E2DACB] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
              <h2 className="font-temple text-3xl font-bold text-[#0B1B32]">Case Studies</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {caseStudies.map((cs) => (
                  <article key={cs.id} className="rounded-sm border border-[#E2DACB] bg-[#FAF8F4] p-6 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7D5F24]">{cs.industry}</span>
                    <h3 className="font-temple text-lg font-bold text-[#0B1B32]">{cs.title}</h3>
                    <p className="text-sm text-[#2A3B54]">{cs.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {insights.length > 0 && (
          <section className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
              <h2 className="font-temple text-3xl font-bold text-[#0B1B32] flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-[#7D5F24]" aria-hidden="true" />
                <span>Research &amp; Insights</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {insights.map((ins) => (
                  <article key={ins.id} className="rounded-sm border border-[#E2DACB] bg-white p-6 space-y-2">
                    <h3 className="font-temple text-lg font-bold text-[#0B1B32]">{ins.title}</h3>
                    <p className="text-sm text-[#2A3B54]">{ins.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {brochures.length > 0 && (
          <section className="bg-white border-b border-[#E2DACB] py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center gap-4">
              {brochures.map((b) => (
                <a
                  key={b.id}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#0B1B32] bg-[#FAF8F4] px-5 py-3 text-sm font-semibold text-[#0B1B32] hover:bg-[#0B1B32] hover:text-[#FAF8F4] transition-colors"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{b.title}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {testimonials.length > 0 && (
          <section className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
              <h2 className="font-temple text-3xl font-bold text-[#0B1B32]">Client Perspectives</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {testimonials.map((t) => (
                  <blockquote key={t.id} className="rounded-sm border border-[#E2DACB] bg-white p-6 space-y-3">
                    <p className="text-sm text-[#23334B] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                    <footer className="text-xs font-bold text-[#0B1B32]">
                      {t.authorName}
                      {t.designation ? `, ${t.designation}` : ""}
                      {t.company ? ` — ${t.company}` : ""}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 11. CLOSING CALLOUT + CONFIDENTIAL CORPORATE ENQUIRY FORM */}
        {vis.enquiryForm && (
          <section
            id="corporate-enquiry-form"
            className="bg-[#FAF8F4] border-b border-[#E2DACB] py-16 lg:py-24 scroll-mt-20"
          >
            <div id="corporate-enquiry-retainer" className="sr-only" aria-hidden="true" />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7D5F24]">
                    Confidential Engagement
                  </p>
                  <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#0B1B32] leading-tight">
                    {content.closingCta.heading}
                  </h2>
                  <div className="h-0.5 w-16 bg-[#C5A059]" aria-hidden="true" />
                  <div className="space-y-4 text-sm sm:text-base text-[#23334B] leading-relaxed">
                    {content.closingCta.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  <div className="rounded-sm border border-[#D8CEBC] bg-white p-5 space-y-3 mt-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0B1B32]">
                      <Lock className="h-4 w-4 text-[#7D5F24]" aria-hidden="true" />
                      <span>{content.closingCta.ctaHeading}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#2A3B54] leading-relaxed">
                      {content.closingCta.ctaSubtext}
                    </p>
                    <p className="text-xs text-[#4A5A70] pt-2 border-t border-[#EFE9DC] flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>No login required. No online payment required to submit an enquiry.</span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-sm border border-[#C5A059]/60 border-t-4 border-t-[#0B1B32] bg-white p-6 sm:p-8 shadow-sm">
                  <h3 className="font-temple text-xl sm:text-2xl font-bold text-[#0B1B32] mb-1">
                    Confidential Corporate Enquiry
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5A70] mb-6">
                    All submissions are held strictly confidential and reviewed directly by the Corporate Vastu Advisory desk.
                  </p>
                  <CorporateEnquiryForm />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 12. ALWAYS-VISIBLE CLOSING BRAND & DISCLAIMER */}
        <footer className="bg-[#081426] text-[#FAF8F4] px-4 sm:px-6 lg:px-8 py-12">
          <div className="mx-auto max-w-4xl text-center space-y-4">
            <div className="space-y-1">
              <p className="font-temple text-2xl font-bold text-[#FAF8F4]">
                {content.brandClosing.name}
              </p>
              <p className="text-sm font-medium text-[#C5A059] tracking-wide">
                {content.brandClosing.tagline}
              </p>
            </div>
            <div className="h-px w-24 bg-[#C5A059]/40 mx-auto" aria-hidden="true" />
            <p
              data-testid="corporate-disclaimer"
              className="text-xs sm:text-sm text-[#FAF8F4]/80 leading-relaxed max-w-3xl mx-auto"
            >
              {content.disclaimer}
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#E5D3A8]">
              <Link href="/" className="hover:underline inline-flex items-center min-h-[36px] px-2">Home</Link>
              <Link href="/privacy-policy" className="hover:underline inline-flex items-center min-h-[36px] px-2">Privacy Policy</Link>
              <Link href="/terms" className="hover:underline inline-flex items-center min-h-[36px] px-2">Terms of Service</Link>
              <Link href="/disclaimer" className="hover:underline inline-flex items-center min-h-[36px] px-2">Disclaimer</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
