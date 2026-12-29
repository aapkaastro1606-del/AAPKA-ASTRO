"use client";

import React from "react";
import Link from "next/link";
import { Compass, Gem, FileText, PhoneCall, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { MandalaDivider } from "@/components/ui/MandalaDivider";
import { PLACEHOLDER_ASTROLOGER } from "@/config/placeholderContent";

export const ServicesGrid: React.FC = () => {
  // {/* PLACEHOLDER: replace with real content */}
  // Core services (equal focus, four categories)
  const coreServices = [
    {
      id: "kundli",
      title: "Kundli & Horoscope Reading",
      hindi: "जन्म कुण्डली एवं फलित ज्योतिष",
      description:
        "Birth chart analysis, life predictions, and dosha identification using classical Vedic astrological principles.",
      pricing: "Included in Live Session & Detailed PDF Readings",
      badge: "Core Service",
      icon: FileText,
      href: "/kundli-generator",
      features: [
        "Lagna & planetary degrees calculation",
        "Vimshottari Dasha timing & upcoming life transits",
        "Manglik, Sade Sati & Kaal Sarp dosha identification",
        "Clear timeframes for career, marriage & health events",
      ],
    },
    {
      id: "vastu",
      title: "Vastu Consultancy",
      hindi: "वैदिक वास्तु परामर्श",
      description:
        "Four separate non-demolition Vastu services: Residential (₹2,499), Corporate & Retail (₹4,999), Industrial & Factory (₹9,999), and Comprehensive Vastu (₹15,000; regular ₹25,000).",
      pricing: "₹2,499 • ₹4,999 • ₹9,999 • ₹15,000",
      badge: "4 Separate Tiers",
      icon: Compass,
      href: "/vastu",
      features: [
        "Residential Vastu Shastra — ₹2,499",
        "Corporate & Retail Vastu — ₹4,999",
        "Industrial & Factory Vastu — ₹9,999",
        "Comprehensive Vastu Consultation — ₹15,000 (Reg. ₹25,000)",
      ],
    },
    {
      id: "gemstone",
      title: "Gemstone Recommendation",
      hindi: "रत्न परामर्श एवं प्राण-प्रतिष्ठा",
      description:
        "Personalized gemstone guidance based on planetary positions, Shadbala, and Lagna Lord strength.",
      pricing: "100% Natural Lab-Certified Stones",
      badge: "Core Service",
      icon: Gem,
      href: "/gemstones",
      features: [
        "Lagna lord fortifying & planet pacification guidance",
        "Govt. recognized laboratory certification",
        "Individualized Vedic consecration (Prana Pratishtha)",
        "Precise wearing finger, auspicious day & Vedic mantra",
      ],
    },
    {
      id: "live-consultation",
      title: "Live Consultation",
      hindi: "सीधा व्यक्तिगत परामर्श",
      description:
        `Direct 1-on-1 personal consultation via WhatsApp Call or Google Meet with ${PLACEHOLDER_ASTROLOGER.displayName}. No fixed time limit and no per-minute charges.`,
      pricing: "Reg. ₹2,100 • 1st Session ₹1,051",
      badge: "Save ₹1,049 (1st)",
      icon: PhoneCall,
      href: "/consult",
      features: [
        "Direct 1-on-1 session via WhatsApp Call or Google Meet",
        "Format choice: Voice Call, Video Call, or Live Chat (Same Flat Fee)",
        "Detailed consultation with no fixed time limit or per-minute billing",
        "First consultation ₹1,051 (Reg. ₹2,100 — save ₹1,049, approx. 50%)",
      ],
    },
  ];

  return (
    <section className="border-t border-[#E8D8C3] bg-[#FFFDF9] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FBF3E7] px-3.5 py-1 text-xs font-bold text-[#7B2D26] mb-3 font-temple">
            <span>CORE PILLARS OF WISDOM</span>
          </div>
          <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#7B2D26] tracking-tight">
            Comprehensive Vedic Guidance
          </h2>
          <MandalaDivider className="my-4" />
          <p className="text-[#6E5545] text-sm sm:text-base leading-relaxed font-body">
            Equal focus across four essential dimensions of life: personalized birth chart analysis, living space harmony, consecrated gemstone power, and direct live consultation.
          </p>
        </div>

        {/* 4 Core Services Grid */}
        {/* PLACEHOLDER: replace with real content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {coreServices.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-8 shadow-sm hover:shadow-md hover:border-[#D4C3B3] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF1E4] text-[#7B2D26] border border-[#E8D8C3]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-[#FAF1E4] px-3 py-1 text-xs font-bold text-[#7B2D26] border border-[#E8D8C3] font-temple">
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="font-temple text-xl font-bold text-[#7B2D26]">{service.title}</h3>
                  <div className="text-xs text-[#C1662F] font-semibold mb-3">{service.hindi}</div>
                  <p className="text-xs sm:text-sm text-[#6E5545] leading-relaxed mb-6 font-body">
                    {service.description}
                  </p>

                  <ul className="space-y-2.5 border-t border-[#E8D8C3] pt-5 text-xs text-[#6B5A4E] font-body">
                    {service.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#6B8E5A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-[#E8D8C3] flex items-center justify-between">
                  <div className="text-xs font-semibold text-[#7D6B5D] max-w-[200px] truncate font-body">
                    {service.pricing}
                  </div>

                  <Link
                    href={service.href}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#7B2D26] hover:text-[#64231D] font-temple"
                  >
                    <span>Explore Service</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flat-Fee Consultation Offer Strip */}
        <div className="rounded-2xl border border-[#E8A33D]/50 bg-[#FAF1E4] p-6 shadow-sm">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7B2D26] font-temple mb-1">
                <Sparkles className="h-4 w-4 text-[#E8A33D]" />
                <span>Detailed Personal Consultation • One Transparent Fee</span>
              </div>
              <p className="text-xs text-[#6E5545] font-body">
                Same flat fee for Voice Call, Video Call, or Live Chat. Regular ₹2,100 • First consultation ₹1,051 (save ₹1,049, approx. 50%). No fixed time limit and no per-minute charges.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] px-4 py-2.5 text-center shadow-xs">
                <div className="text-[10px] uppercase font-bold text-[#7D6B5D] font-temple">Voice • Video • Chat</div>
                <div className="flex items-baseline justify-center gap-2 mt-0.5">
                  <span className="text-sm font-black font-temple text-red-700 line-through decoration-red-600 decoration-2">₹2,100</span>
                  <span className="text-lg font-black font-temple text-[#7B2D26]">₹1,051</span>
                </div>
              </div>

              <Link
                href="/consult"
                className="rounded-xl bg-[#7B2D26] px-6 py-3.5 text-xs font-bold text-white hover:bg-[#64231D] shadow-sm transition-all whitespace-nowrap"
              >
                Book Personal Consultation
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
