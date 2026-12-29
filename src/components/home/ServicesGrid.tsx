"use client";

import React from "react";
import Link from "next/link";
import { Compass, Gem, FileText, PhoneCall, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { MandalaDivider } from "@/components/ui/MandalaDivider";
import { PLACEHOLDER_ASTROLOGER, CONSULTATION_DURATION_COPY } from "@/config/placeholderContent";
import { useLanguage } from "@/context/LanguageContext";

export const ServicesGrid: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const coreServices = [
    {
      id: "kundli",
      title: isHi ? "कुंडली एवं राशिफल विश्लेषण" : "Kundli & Horoscope Reading",
      subtitle: isHi ? "Kundli & Horoscope Reading" : "जन्म कुण्डली एवं फलित ज्योतिष",
      description: isHi
        ? "शास्त्रीय वैदिक ज्योतिष सिद्धांतों द्वारा जन्म कुंडली विश्लेषण, जीवन मार्गदर्शन और दोष पहचान।"
        : "Birth chart analysis, life predictions, and dosha identification using classical Vedic astrological principles.",
      pricing: isHi
        ? "लाइव परामर्श एवं विस्तृत PDF रिपोर्ट में शामिल"
        : "Included in Live Session & Detailed PDF Readings",
      badge: isHi ? "प्रमुख सेवा" : "Core Service",
      icon: FileText,
      href: "/kundli-generator",
      features: isHi
        ? [
            "लग्न एवं ग्रहों के स्पष्ट अंशों की गणना",
            "विंशोत्तरी दशा समय-चक्र एवं आगामी गोचर विश्लेषण",
            "मांगलिक, साढ़ेसाती एवं कालसर्प दोष पहचान",
            "करियर, विवाह एवं जीवन निर्णयों हेतु स्पष्ट समय-रेखा",
          ]
        : [
            "Lagna & planetary degrees calculation",
            "Vimshottari Dasha timing & upcoming life transits",
            "Manglik, Sade Sati & Kaal Sarp dosha identification",
            "Clear timeframes for career, marriage & health events",
          ],
    },
    {
      id: "vastu",
      title: isHi ? "वैदिक वास्तु परामर्श" : "Vastu Consultancy",
      subtitle: isHi ? "Vastu Consultancy" : "वैदिक वास्तु परामर्श",
      description: isHi
        ? "बिना तोड़-फोड़ चार अलग-अलग वास्तु सेवाएँ: आवासीय (₹2,499), कॉर्पोरेट एवं रिटेल (₹4,999), औद्योगिक एवं फैक्ट्री (₹9,999), तथा संपूर्ण वास्तु परामर्श (₹15,000; नियमित ₹25,000)।"
        : "Four separate non-demolition Vastu services: Residential (₹2,499), Corporate & Retail (₹4,999), Industrial & Factory (₹9,999), and Comprehensive Vastu (₹15,000; regular ₹25,000).",
      pricing: "₹2,499 • ₹4,999 • ₹9,999 • ₹15,000",
      badge: isHi ? "4 अलग सेवाएँ" : "4 Separate Tiers",
      icon: Compass,
      href: "/vastu",
      features: isHi
        ? [
            "आवासीय वास्तु शास्त्र — ₹2,499",
            "कॉर्पोरेट एवं रिटेल वास्तु — ₹4,999",
            "औद्योगिक एवं फैक्ट्री वास्तु — ₹9,999",
            "संपूर्ण वास्तु परामर्श — ₹15,000 (नियमित ₹25,000)",
          ]
        : [
            "Residential Vastu Shastra — ₹2,499",
            "Corporate & Retail Vastu — ₹4,999",
            "Industrial & Factory Vastu — ₹9,999",
            "Comprehensive Vastu Consultation — ₹15,000 (Reg. ₹25,000)",
          ],
    },
    {
      id: "gemstone",
      title: isHi ? "रत्न परामर्श एवं प्राण-प्रतिष्ठा" : "Gemstone Recommendation",
      subtitle: isHi ? "Gemstone Recommendation" : "रत्न परामर्श एवं प्राण-प्रतिष्ठा",
      description: isHi
        ? "ग्रह स्थिति, षड्बल और लग्नेश के बल के आधार पर व्यक्तिगत एवं व्यावहारिक रत्न मार्गदर्शन।"
        : "Personalized gemstone guidance based on planetary positions, Shadbala, and Lagna Lord strength.",
      pricing: isHi
        ? "100% प्राकृतिक प्रयोगशाला-प्रमाणित रत्न"
        : "100% Natural Lab-Certified Stones",
      badge: isHi ? "प्रमुख सेवा" : "Core Service",
      icon: Gem,
      href: "/gemstones",
      features: isHi
        ? [
            "लग्नेश सुदृढ़ीकरण एवं ग्रह शांति रत्न मार्गदर्शन",
            "मान्यता प्राप्त प्रयोगशाला से प्रमाणन",
            "व्यक्तिगत वैदिक विधि से प्राण-प्रतिष्ठा",
            "सही उंगली, शुभ दिवस एवं वैदिक मंत्र निर्देश",
          ]
        : [
            "Lagna lord fortifying & planet pacification guidance",
            "Govt. recognized laboratory certification",
            "Individualized Vedic consecration (Prana Pratishtha)",
            "Precise wearing finger, auspicious day & Vedic mantra",
          ],
    },
    {
      id: "live-consultation",
      title: isHi ? "सीधा व्यक्तिगत परामर्श" : "Live Consultation",
      subtitle: isHi ? "Live Consultation" : "सीधा व्यक्तिगत परामर्श",
      description: isHi
        ? "आचार्य नीरज कुमार जी से WhatsApp Call या Google Meet के माध्यम से सीधा 1-on-1 व्यक्तिगत परामर्श। कोई निर्धारित समय सीमा नहीं और प्रति मिनट कोई शुल्क नहीं।"
        : `Direct 1-on-1 personal consultation via WhatsApp Call or Google Meet with ${PLACEHOLDER_ASTROLOGER.displayName}. No fixed time limit and no per-minute charges.`,
      pricing: isHi
        ? "नियमित ₹2,100 • प्रथम सत्र ₹1,051"
        : "Reg. ₹2,100 • 1st Session ₹1,051",
      badge: isHi ? "₹1,049 की बचत (प्रथम)" : "Save ₹1,049 (1st)",
      icon: PhoneCall,
      href: "/consult",
      features: isHi
        ? [
            "WhatsApp Call या Google Meet द्वारा सीधा 1-on-1 सत्र",
            "Voice Call, Video Call या Live Chat — समान निर्धारित शुल्क",
            "बिना किसी निर्धारित समय सीमा या प्रति-मिनट शुल्क के विस्तृत परामर्श",
            "प्रथम परामर्श ₹1,051 (नियमित ₹2,100 — ₹1,049 की बचत, लगभग 50%)",
          ]
        : [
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
            <span>{isHi ? "ज्ञान के प्रमुख स्तंभ" : "CORE PILLARS OF WISDOM"}</span>
          </div>
          <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#7B2D26] tracking-tight">
            {isHi ? "समग्र वैदिक मार्गदर्शन" : "Comprehensive Vedic Guidance"}
          </h2>
          <MandalaDivider className="my-4" />
          <p className="text-[#6E5545] text-sm sm:text-base leading-relaxed font-body">
            {isHi
              ? "जीवन के चार महत्वपूर्ण आयामों पर समान ध्यान: व्यक्तिगत जन्म कुंडली विश्लेषण, वास्तु संतुलन, प्रमाणित रत्न मार्गदर्शन और सीधा लाइव परामर्श।"
              : "Equal focus across four essential dimensions of life: personalized birth chart analysis, living space harmony, consecrated gemstone power, and direct live consultation."}
          </p>
        </div>

        {/* 4 Core Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {coreServices.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-8 shadow-sm hover:shadow-md hover:border-[#D4C3B3] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-4 gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF1E4] text-[#7B2D26] border border-[#E8D8C3] shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-[#FAF1E4] px-3 py-1 text-xs font-bold text-[#7B2D26] border border-[#E8D8C3] font-temple text-right">
                      {service.badge}
                    </span>
                  </div>

                  <h3 className="font-temple text-xl font-bold text-[#7B2D26]">{service.title}</h3>
                  <div className="text-xs text-[#C1662F] font-semibold mb-3">{service.subtitle}</div>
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

                <div className="mt-8 pt-5 border-t border-[#E8D8C3] flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-[#7D6B5D] max-w-[220px] truncate font-body">
                    {service.pricing}
                  </div>

                  <Link
                    href={service.href}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#7B2D26] hover:text-[#64231D] font-temple whitespace-nowrap shrink-0"
                  >
                    <span>{isHi ? "सेवा देखें" : "Explore Service"}</span>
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
                <Sparkles className="h-4 w-4 text-[#E8A33D] shrink-0" />
                <span>
                  {isHi
                    ? "विस्तृत व्यक्तिगत परामर्श • एक पारदर्शी शुल्क"
                    : "Detailed Personal Consultation • One Transparent Fee"}
                </span>
              </div>
              <p className="text-xs text-[#6E5545] font-body leading-relaxed">
                {isHi
                  ? `Voice Call, Video Call या Live Chat के लिए समान निर्धारित शुल्क। नियमित ₹2,100 • प्रथम परामर्श ₹1,051 (₹1,049 की बचत, लगभग 50%)। ${CONSULTATION_DURATION_COPY.hi.short} प्रति मिनट कोई शुल्क नहीं।`
                  : "Same flat fee for Voice Call, Video Call, or Live Chat. Regular ₹2,100 • First consultation ₹1,051 (save ₹1,049, approx. 50%). No fixed time limit and no per-minute charges."}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] px-4 py-2.5 text-center shadow-xs">
                <div className="text-[10px] uppercase font-bold text-[#7D6B5D] font-temple">
                  {isHi ? "वॉइस • वीडियो • चैट" : "Voice • Video • Chat"}
                </div>
                <div className="flex items-baseline justify-center gap-2 mt-0.5">
                  <span className="text-sm font-black font-temple text-red-700 line-through decoration-red-600 decoration-2">₹2,100</span>
                  <span className="text-lg font-black font-temple text-[#7B2D26]">₹1,051</span>
                </div>
              </div>

              <Link
                href="/consult"
                className="rounded-xl bg-[#7B2D26] px-6 py-3.5 text-xs font-bold text-white hover:bg-[#64231D] shadow-sm transition-all whitespace-nowrap"
              >
                {isHi ? "व्यक्तिगत परामर्श बुक करें" : "Book Personal Consultation"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
