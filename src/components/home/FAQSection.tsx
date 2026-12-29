"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { MandalaDivider } from "@/components/ui/MandalaDivider";
import { PLACEHOLDER_ASTROLOGER, CONSULTATION_DURATION_COPY } from "@/config/placeholderContent";
import { useLanguage } from "@/context/LanguageContext";

export const FAQSection: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const defaultFaqsEn = [
    {
      q: CONSULTATION_DURATION_COPY.en.faqQuestion,
      a: CONSULTATION_DURATION_COPY.en.faqAnswer,
    },
    {
      q: "How does the consultation booking and connection process work?",
      a: `Consultations with ${PLACEHOLDER_ASTROLOGER.displayName} follow a simple, transparent flow: you book and pay the flat consultation fee online → you receive your confirmation on screen and via email with your booking reference and direct WhatsApp contact details (+91 93112 15564) → Acharya Niraj Kumar or his sanctum desk coordinates the exact time and connects with you via WhatsApp call or Google Meet. Every session is a genuine 1-on-1 private reading without requiring any complex in-app software.`,
    },
    {
      q: "What happens if Acharya Ji is offline or currently in a consultation when I book?",
      a: `Acharya Ji's real-time desk presence (Online, In Consultation, or Offline) is shown on the consultation page as an honest indicator of how quickly he can connect. Even if he is currently in a session or offline for sacred rituals, you can complete your booking and immediately receive your confirmation with WhatsApp contact details to coordinate the next available window.`,
    },
    {
      q: "How does consultation booking and fee payment work?",
      a: "Consultations use a transparent flat-fee, pay-per-booking model with no per-minute billing. First-time personal Astro consultations are ₹1,051 (Regular ₹2,100 — save ₹1,049, approx. 50%). Returning clients pay ₹2,100. Four separate Vastu services are offered: Residential Vastu Shastra (₹2,499), Corporate & Retail Vastu (₹4,999), Industrial & Factory Vastu (₹9,999), and Comprehensive Vastu Consultation (₹15,000; regular ₹25,000). Payments for booked services go directly via UPI to 9310709233m@pnb.",
    },
    {
      q: "How accurate is the free Janam Kundli calculator on this website?",
      a: "Our calculator uses an astronomical ephemeris engine and Chitra Paksha Lahiri Ayanamsa. It calculates planetary longitudes, Bhavas, Navamsha, and Vimshottari Mahadasha with historical timezone rules.",
    },
    {
      q: "Are the recommended gemstones genuine and certified?",
      a: "Yes. Every gemstone recommended and shipped by Aapka Astro is 100% natural, unheated, and untreated, accompanied by a gemological laboratory identification certificate and Vedic Prana Pratishtha.",
    },
    {
      q: "Can I consult about Vastu without demolishing my current house structure?",
      a: `Yes. ${PLACEHOLDER_ASTROLOGER.displayName} emphasizes practical, non-demolition Vastu recommendations using elemental balancing (Pancha Tattva), directional corrections, and traditional remedies wherever feasible.`,
    },
  ];

  const defaultFaqsHi = [
    {
      q: CONSULTATION_DURATION_COPY.hi.faqQuestion,
      a: CONSULTATION_DURATION_COPY.hi.faqAnswer,
    },
    {
      q: "परामर्श शुल्क और वास्तु सेवा शुल्क क्या हैं?",
      a: "व्यक्तिगत ज्योतिष परामर्श का सामान्य शुल्क ₹2,100 है। प्रथम परामर्श पर ₹1,051 (₹1,049 की बचत, लगभग 50% छूट)। वास्तु की चार अलग सेवाएँ हैं: आवासीय वास्तु (₹2,499), व्यावसायिक एवं कॉर्पोरेट वास्तु (₹4,999), औद्योगिक एवं फैक्ट्री वास्तु (₹9,999), और संपूर्ण वास्तु परामर्श (₹15,000; सामान्य शुल्क ₹25,000)। प्रति मिनट कोई अतिरिक्त शुल्क नहीं लिया जाता।",
    },
    {
      q: "परामर्श कैसे बुक करें और संपर्क कैसे होगा?",
      a: "आप /consult पेज पर अपना विवरण भरकर सीधे UPI (9310709233m@pnb) से भुगतान करते हैं। पुष्टि होते ही आपको WhatsApp (+91 93112 15564) या Google Meet के माध्यम से आचार्य जी के साथ समय समन्वय मिलता है।",
    },
    {
      q: "क्या बिना तोड़-फोड़ के वास्तु उपाय संभव हैं?",
      a: "जी हाँ। आचार्य नीरज कुमार जी जहाँ तक संभव हो, बिना तोड़-फोड़ के पंचतत्व संतुलन और व्यावहारिक वास्तु उपाय सुझाते हैं।",
    },
  ];

  const [cmsFaqs, setCmsFaqs] = useState<{ q: string; a: string }[] | null>(null);

  React.useEffect(() => {
    fetch("/api/content")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.content?.faqs) && data.content.faqs.length > 0) {
          setCmsFaqs(data.content.faqs);
        }
      })
      .catch(() => {});
  }, []);

  // Ensure the owner-approved duration FAQ is always visible and synced with FAQPage JSON-LD
  const baseFaqs = isHi ? defaultFaqsHi : cmsFaqs || defaultFaqsEn;
  const durationFaq = isHi
    ? { q: CONSULTATION_DURATION_COPY.hi.faqQuestion, a: CONSULTATION_DURATION_COPY.hi.faqAnswer }
    : { q: CONSULTATION_DURATION_COPY.en.faqQuestion, a: CONSULTATION_DURATION_COPY.en.faqAnswer };
  const hasDurationFaq = baseFaqs.some((f) => /fixed time limit|निर्धारित समय सीमा/i.test(f.q));
  const faqs = hasDurationFaq ? baseFaqs : [durationFaq, ...baseFaqs];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="border-t border-[#E8D8C3] bg-[#FBF3E7] py-16 lg:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8C3] bg-[#FFFDF9] px-3.5 py-1 text-xs font-bold text-[#7B2D26] mb-3">
            <HelpCircle className="h-3.5 w-3.5 text-[#E8A33D]" />
            <span>{isHi ? "पारदर्शिता एवं स्पष्ट जानकारी" : "TRANSPARENCY & INTEGRITY"}</span>
          </div>
          <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#7B2D26] tracking-tight">
            {isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}
          </h2>
          <MandalaDivider className="my-4" />
          <p className="text-[#6E5545] text-sm">
            {isHi
              ? "परामर्श प्रक्रिया, समय सीमा, शुल्क संरचना और वास्तु सेवाओं से जुड़े प्रमुख प्रश्न।"
              : "Everything you need to know regarding our flat-fee personal consultation model, WhatsApp/Meet coordination, and remedies."}
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] shadow-sm transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-bold text-[#3B2A1E] hover:text-[#7B2D26] transition-colors"
                >
                  <span className="pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#C1662F] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E8D8C3] bg-[#FBF3E7]/40 px-5 pb-5 pt-3 text-xs sm:text-sm text-[#6E5545] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
