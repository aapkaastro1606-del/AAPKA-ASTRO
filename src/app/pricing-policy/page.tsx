import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { CreditCard, ArrowLeft, AlertCircle, CheckCircle2, PhoneCall, Mail } from "lucide-react";
import { PLACEHOLDER_CONTACT_INFO } from "@/config/placeholderContent";
import { BilingualBlock } from "@/components/policies/BilingualBlock";

export const metadata: Metadata = {
  title: "Pricing Policy & Transparent Rates | Aapka Astro",
  description: "Transparent upfront flat-fee pricing policy for personal astrology consultations (₹1,051 first / ₹2,100 regular), four distinct Vastu services (₹2,499, ₹4,999, ₹9,999, and ₹15,000 Comprehensive), and Kundli PDF report (₹501).",
  alternates: {
    canonical: "https://www.aapkaastro.com/pricing-policy",
  },
};

export default function PricingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF9] py-12 px-4 sm:px-6 lg:px-8 text-[#3B2A1E]">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-medium text-[#6E5545]">
          <Link href="/" className="hover:text-[#7B2D26] transition-colors flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" />
            Home
          </Link>
          <span>/</span>
          <span className="text-[#7B2D26] font-bold">Pricing Policy</span>
        </nav>

        {/* Header */}
        <header className="border-b border-[#E8D8C3] pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7B2D26]/10 text-[#7B2D26] text-xs font-bold uppercase tracking-wider mb-3">
            <CreditCard className="h-3.5 w-3.5" />
            <BilingualBlock en="Honest & Transparent Billing" hi="पारदर्शी एवं स्पष्ट शुल्क व्यवस्था" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-temple text-[#7B2D26]">
            <BilingualBlock en="Pricing Policy & Fee Structure" hi="मूल्य नीति एवं शुल्क संरचना" />
          </h1>
          <p className="text-xs text-[#6E5545] mt-2">
            <BilingualBlock
              en="Last Updated: March 2026 • Direct access to Acharya Niraj Kumar • Zero marketplace commission markups"
              hi="अंतिम अद्यतन: मार्च 2026 • आचार्य नीरज कुमार जी से सीधा संपर्क • कोई अतिरिक्त कमीशन नहीं"
            />
          </p>
        </header>

        {/* Pricing Policy Summary Notice */}
        <div className="p-4 rounded-xl bg-[#FBF3E7] border border-[#E8A33D]/60 text-xs text-[#7B2D26] flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-[#C1662F] shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">
              <BilingualBlock en="Pricing Transparency & Fee Policy:" hi="शुल्क पारदर्शिता नीति:" />
            </strong>
            <BilingualBlock
              en="Aapka Astro operates on a clear, upfront pay-per-booking flat-fee consultation model. For your first personal astrology consultation, you pay ₹1,051/- (Regular ₹2,100 — save ₹1,049, approximately 50%). Each individual personal consultation is offered without a fixed time limit or per-minute charges. Vastu consultation fees vary according to the selected service. The applicable fee is displayed against each service before booking or submitting the relevant request. All rates published on this page are inclusive of applicable statutory taxes."
              hi="आपका एस्ट्रो एक स्पष्ट, अग्रिम निर्धारित शुल्क (Flat-Fee) मॉडल पर कार्य करता है। आपके प्रथम व्यक्तिगत ज्योतिष परामर्श का शुल्क ₹1,051/- है (नियमित ₹2,100 — ₹1,049 की बचत, लगभग 50%)। प्रत्येक व्यक्तिगत परामर्श की कोई पूर्वनिर्धारित समय सीमा नहीं होती और प्रति मिनट कोई अतिरिक्त शुल्क नहीं लिया जाता। वास्तु परामर्श शुल्क चुनी गई सेवा के अनुसार भिन्न होते हैं। बुकिंग या अनुरोध जमा करने से पहले प्रत्येक सेवा का लागू शुल्क स्पष्ट रूप से दिखाया जाता है।"
            />
          </div>
        </div>

        {/* Active Consultation Rates Table */}
        <section className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-6">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
                <BilingualBlock
                  en="Consultation Products & Fee Structure"
                  hi="परामर्श सेवाएँ एवं शुल्क संरचना"
                />
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#6B8E5A]/15 text-[#2A4720] font-bold">
                <BilingualBlock
                  en="100% Upfront Pay-Per-Booking • Direct Zero-Commission UPI"
                  hi="अग्रिम निर्धारित शुल्क • सीधा शून्य-कमीशन UPI"
                />
              </span>
            </div>
            <p className="text-xs text-[#6E5545] mt-1">
              <BilingualBlock
                en="Fixed, flat-fee pricing across personal astrology consultations, four distinct Vastu services, and digital reports. Detailed personal consultations have no preset time limit and zero per-minute charges."
                hi="व्यक्तिगत ज्योतिष परामर्श, चार अलग-अलग वास्तु सेवाओं और डिजिटल रिपोर्ट के लिए स्पष्ट निर्धारित शुल्क। विस्तृत व्यक्तिगत परामर्श की कोई पूर्वनिर्धारित समय सीमा नहीं होती और प्रति मिनट कोई शुल्क नहीं लिया जाता।"
              />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Product 1: Astro Consultation */}
            <div className="p-5 rounded-xl bg-[#FBF3E7]/60 border border-[#E8D8C3] space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#7B2D26] uppercase tracking-wider">
                    Astro Consultation
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#7B2D26] text-[#FFFDF9] font-bold">
                    PERSONAL
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl sm:text-2xl font-black font-temple text-red-700 line-through decoration-red-600 decoration-2">₹2,100</span>
                    <span className="text-2xl font-bold font-temple text-[#7B2D26]">₹1,051</span>
                  </div>
                  <div className="text-xs text-[#6B8E5A] font-semibold">
                    <BilingualBlock
                      en="First Consultation: Save ₹1,049 (approx. 50%)"
                      hi="प्रथम परामर्श: ₹1,049 की बचत (लगभग 50%)"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#6E5545] mt-2">
                  <BilingualBlock
                    en="Detailed personal reading covering career, marriage, and remedies directly with Acharya Niraj Kumar — no fixed time limit, no per-minute charges."
                    hi="आचार्य नीरज कुमार जी से करियर, विवाह और उपायों पर विस्तृत व्यक्तिगत परामर्श — कोई निर्धारित समय सीमा नहीं, प्रति मिनट कोई शुल्क नहीं।"
                  />
                </p>
              </div>
              <ul className="text-xs text-[#6E5545] space-y-1 pt-2 border-t border-[#E8D8C3]">
                <li>
                  <BilingualBlock
                    en="• Choice of Voice Call, Video Call, or Live Chat"
                    hi="• वॉइस कॉल, वीडियो कॉल या लाइव चैट का विकल्प"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• First-time seekers: Flat ₹1,051 (Server-verified)"
                    hi="• प्रथम परामर्श: निर्धारित ₹1,051 (सर्वर-सत्यापित)"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Returning clients: Flat ₹2,100 standard"
                    hi="• पुनः परामर्श: नियमित निर्धारित ₹2,100"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Written remedy summary in your account"
                    hi="• आपके खाते में लिखित उपाय सारांश"
                  />
                </li>
              </ul>
            </div>

            {/* Product 2: Comprehensive Vastu Consultation */}
            <div className="p-5 rounded-xl bg-[#F4F9F2] border border-[#6B8E5A]/40 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#2A4720] uppercase tracking-wider">
                    Comprehensive Vastu Consultation
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#6B8E5A] text-[#FFFDF9] font-bold">
                    COMPREHENSIVE
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl sm:text-2xl font-black font-temple text-red-700 line-through decoration-red-600 decoration-2">₹25,000</span>
                    <span className="text-2xl font-bold font-temple text-[#2A4720]">₹15,000</span>
                  </div>
                  <div className="text-xs text-[#6B8E5A] font-semibold">
                    <BilingualBlock
                      en="Current Offer ₹15,000 | Regular ₹25,000"
                      hi="वर्तमान ऑफर ₹15,000 | नियमित ₹25,000"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#6E5545] mt-2">
                  <BilingualBlock
                    en="Separate comprehensive Devta Vaastu & Energy Vaastu consultation (distinct from the three property-audit services listed below)."
                    hi="अलग संपूर्ण देवता वास्तु एवं ऊर्जा वास्तु परामर्श (नीचे सूचीबद्ध तीन प्रॉपर्टी-ऑडिट सेवाओं से भिन्न)।"
                  />
                </p>
              </div>
              <ul className="text-xs text-[#6E5545] space-y-1 pt-2 border-t border-[#6B8E5A]/30">
                <li>
                  <BilingualBlock
                    en="• 16-zone directional energy mapping"
                    hi="• 16-ज़ोन दिशात्मक ऊर्जा मानचित्रण"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Zero-demolition, practical remedies"
                    hi="• बिना तोड़-फोड़, व्यावहारिक उपाय"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Open to all seekers (no first-time restriction)"
                    hi="• सभी साधकों के लिए उपलब्ध"
                  />
                </li>
              </ul>
            </div>

            {/* Product 3: Kundli PDF Report */}
            <div className="p-5 rounded-xl bg-[#FFFDF9] border border-[#E8A33D]/60 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#C1662F] uppercase tracking-wider">
                    Kundli Full PDF Report
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#E8A33D] text-[#3B2A1E] font-bold">
                    REPORT
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="text-2xl font-bold font-temple text-[#7B2D26]">
                    <BilingualBlock en="Flat ₹501" hi="निर्धारित ₹501" />
                  </div>
                  <div className="text-xs text-[#6B8E5A] font-semibold">
                    <BilingualBlock
                      en="Free Online Chart Always Unchanged"
                      hi="मुफ़्त ऑनलाइन कुंडली हमेशा उपलब्ध"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#6E5545] mt-2">
                  <BilingualBlock
                    en="Full formatted, multi-page downloadable PDF dossier with detailed divisional charts, dasha timelines, and planetary strengths."
                    hi="वर्ग कुंडलियों, दशा समय-रेखा और ग्रह बल सहित बहु-पृष्ठीय डाउनलोड योग्य PDF रिपोर्ट।"
                  />
                </p>
              </div>
              <ul className="text-xs text-[#6E5545] space-y-1 pt-2 border-t border-[#E8D8C3]">
                <li>
                  <BilingualBlock
                    en="• High-precision astronomical calculations"
                    hi="• उच्च-सटीक खगोलीय गणना"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Download unlocked upon payment verification"
                    hi="• भुगतान सत्यापन के बाद डाउनलोड उपलब्ध"
                  />
                </li>
                <li>
                  <BilingualBlock
                    en="• Access in your client portal"
                    hi="• आपके खाते में उपलब्ध"
                  />
                </li>
              </ul>
            </div>
          </div>

          {/* All Four Distinct Vastu Services Schedule */}
          <div className="pt-4 border-t border-[#E8D8C3] space-y-4">
            <div>
              <h3 className="text-base font-bold font-temple text-[#7B2D26]">
                Vastu Consultation Services &amp; Separate Approved Fees
              </h3>
              <p className="text-xs text-[#6E5545] mt-1">
                Vastu consultation fees vary according to the selected service. The applicable fee is displayed against each service before booking or submitting the relevant request.
                <span className="block mt-1 font-hindi">
                  वास्तु परामर्श शुल्क चुनी गई सेवा के अनुसार भिन्न होते हैं। बुकिंग या अनुरोध जमा करने से पहले प्रत्येक सेवा का लागू शुल्क स्पष्ट रूप से दिखाया जाता है।
                </span>
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
              <div className="p-4 rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/50 space-y-1">
                <span className="font-bold text-[#7B2D26] block">Residential Vastu Shastra</span>
                <span className="text-[11px] text-[#6E5545] block">आवासीय वास्तु परामर्श</span>
                <div className="font-temple text-xl font-bold text-[#3B2A1E] pt-1">₹2,499</div>
                <span className="text-[10px] text-[#6E5545] block">Enquiry workflow on /vastu</span>
              </div>
              <div className="p-4 rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/50 space-y-1">
                <span className="font-bold text-[#7B2D26] block">Corporate &amp; Retail Vastu</span>
                <span className="text-[11px] text-[#6E5545] block">व्यावसायिक एवं कॉर्पोरेट वास्तु</span>
                <div className="font-temple text-xl font-bold text-[#3B2A1E] pt-1">₹4,999</div>
                <span className="text-[10px] text-[#6E5545] block">Enquiry workflow on /vastu</span>
              </div>
              <div className="p-4 rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/50 space-y-1">
                <span className="font-bold text-[#7B2D26] block">Industrial &amp; Factory Vastu</span>
                <span className="text-[11px] text-[#6E5545] block">औद्योगिक एवं फैक्ट्री वास्तु</span>
                <div className="font-temple text-xl font-bold text-[#3B2A1E] pt-1">₹9,999</div>
                <span className="text-[10px] text-[#6E5545] block">Enquiry workflow on /vastu</span>
              </div>
              <div className="p-4 rounded-xl border border-[#6B8E5A]/50 bg-[#F4F9F2] space-y-1">
                <span className="font-bold text-[#2A4720] block">Comprehensive Vastu Consultation</span>
                <span className="text-[11px] text-[#6E5545] block">संपूर्ण वास्तु परामर्श</span>
                <div className="pt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-xs line-through text-red-700 font-bold">₹25,000</span>
                  <span className="font-temple text-xl font-bold text-[#2A4720]">₹15,000</span>
                </div>
                <span className="text-[10px] text-[#2A4720] block">Booking checkout on /consult?product=vaastu</span>
              </div>
            </div>
            <p className="text-[11px] text-[#6E5545]">
              Note: Custom Corporate &amp; Industrial Vastu Advisory and annual retainership enquiries submitted via <Link href="/corporate-industrial-vastu-consultancy" className="text-[#7B2D26] underline font-semibold">/corporate-industrial-vastu-consultancy</Link> operate as separate confidential enquiries with no payment required upon enquiry submission.
            </p>
          </div>
        </section>

        {/* Detailed Policy Clauses */}
        <div className="prose max-w-none text-xs sm:text-sm text-[#6E5545] space-y-6 leading-relaxed">
          {/* Section 1 */}
          <section className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8D8C3] pb-2">
              <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
                1. Pay-Per-Booking Model &amp; First-Time Client Rules
              </h2>
            </div>
            <p>
              Aapka Astro provides transparent, detailed personal consultations without per-minute meters:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>
                  <BilingualBlock
                    en="Unified Flat Fee & No Fixed Consultation Duration:"
                    hi="एकसमान निर्धारित शुल्क एवं कोई निश्चित समय सीमा नहीं:"
                  />
                </strong>{" "}
                <BilingualBlock
                  en="For personal Astro Consultations, whether you prefer Voice Call, Video Call, or Live Chat, the fee remains identical. Each individual booked consultation has no predetermined customer-facing time limit and no additional per-minute charges. (This applies to the single booked consultation, not unlimited future sessions or follow-ups.)"
                  hi="व्यक्तिगत ज्योतिष परामर्श में Voice Call, Video Call या Live Chat — तीनों के लिए शुल्क एकसमान रहता है। प्रत्येक बुक किए गए परामर्श की कोई पूर्वनिर्धारित समय सीमा नहीं होती और प्रति मिनट कोई अतिरिक्त शुल्क नहीं लिया जाता। (यह नियम केवल एक बुक किए गए परामर्श पर लागू होता है।)"
                />
              </li>
              <li>
                <strong>First-Time Astro Consultation Rule (₹1,051 vs ₹2,100):</strong> First-time clients pay Flat ₹1,051/- (Regular ₹2,100 — save ₹1,049, approximately 50%). Our server strictly validates whether the authenticated account has any prior confirmed, scheduled, or completed consultations. All returning clients pay the standard Flat ₹2,100/-. Only one open Astro booking is allowed per user at a time.
              </li>
              <li>
                <strong>Four Separate Vastu Consultation Services:</strong> Vastu consultation fees vary according to the selected service: Residential Vastu Shastra (<strong>₹2,499</strong>), Corporate &amp; Retail Vastu (<strong>₹4,999</strong>), Industrial &amp; Factory Vastu (<strong>₹9,999</strong>), and Comprehensive Vastu Consultation (Regular <strong>₹25,000</strong> | Current Offer <strong>₹15,000</strong>, open to all clients with no first-time restriction). The applicable fee is displayed against each service before booking or submitting the relevant request.
              </li>
              <li>
                <strong>Kundli Full PDF Report:</strong> Instant online chart viewing is permanently free. A comprehensive, formatted downloadable PDF report is available for a one-time fee of Flat ₹501/-.
              </li>
              <li>
                <strong>No Surprise Meter Deductions:</strong> You pay a single flat fee upfront per booking. There are no surprise meter deductions, no running consultation timers, and no per-minute billing.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-3">
            <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
              2. Free Calculators &amp; Content Guarantee
            </h2>
            <p>
              We firmly believe foundational Vedic knowledge must remain accessible to all seekers. The following services are permanently 100% free with no credit card or payment required:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Janam Kundli Generator
              </span>
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Kundli Milan (36 Gunas)
              </span>
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Love &amp; FLAMES Calculators
              </span>
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Daily Vedic Horoscope
              </span>
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Daily Astronomical Panchang
              </span>
              <span className="flex items-center gap-1.5 text-[#3B2A1E]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A]" />
                Hindu Festival Calendar
              </span>
            </div>
          </section>

          {/* Section 3: Direct UPI QR Payment & Manual Verification Standard */}
          <section className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8D8C3] pb-2">
              <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
                3. Direct UPI QR Payment &amp; Manual Bank Verification
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Zero Gateway Fees:</strong> All consultations and digital reports are payable exclusively via direct UPI transfer (Google Pay, PhonePe, Paytm, BHIM, Cred) by scanning the scannable QR code pre-filled with the exact booking amount and reference, or paying to our verified UPI ID: <code>9310709233m@pnb</code> (Payee: <strong>AAPKA ASTRO</strong>).
              </li>
              <li>
                <strong>Manual Bank Verification:</strong> To ensure zero transaction commissions for our seekers, we avoid third-party payment gateways. Bookings are manually verified by our sanctum desk against physical bank account credit. Screenshots submitted via WhatsApp (+91 93112 15564) and UTR entries are verified before consultation slots are confirmed.
              </li>
              <li>
                <strong>Outside India Payments:</strong> International seekers without Indian UPI access may click &quot;Message us on WhatsApp&quot; during checkout to coordinate alternative international transfer methods.
              </li>
              <li>
                <strong>Goods &amp; Services Tax (GST):</strong> Displayed rates are inclusive of all applicable statutory taxes where required.
              </li>
            </ul>
          </section>

          {/* Section 4: Cancellation, Rescheduling & Refunds */}
          <section className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8D8C3] pb-2">
              <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
                4. Cancellation, Rescheduling &amp; Refund Terms
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Rescheduling Notice:</strong> Clients may reschedule confirmed consultations at zero fee by providing at least <strong>4 hours&apos; prior notice</strong> on WhatsApp (+91 93112 15564) or Email.
              </li>
              <li>
                <strong>No-Show Policy:</strong> Appointments carry a 15-minute grace period. If a client fails to attend without prior notice, the session is marked completed.
              </li>
              <li>
                <strong>Refund Turnaround:</strong> Verified eligible refunds are returned directly via UPI to your source account within 1 to 2 business days. For full details, consult our <Link href="/refund-policy" className="text-[#7B2D26] underline font-semibold">Refund &amp; Cancellation Policy</Link>.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="bg-[#FBF3E7] p-6 rounded-2xl border border-[#E8D8C3] space-y-3">
            <h2 className="text-lg font-bold font-temple text-[#7B2D26]">
              5. Billing Inquiries &amp; Payment Support
            </h2>
            <p>
              If you experience any payment processing issue, require an updated GST invoice, or have billing inquiries, please contact our payments desk:
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <a
                href={`mailto:${PLACEHOLDER_CONTACT_INFO.email}?subject=Billing%20Inquiry`}
                className="inline-flex items-center gap-2 font-bold text-[#7B2D26] hover:text-[#C1662F]"
              >
                <Mail className="h-4 w-4" />
                {PLACEHOLDER_CONTACT_INFO.email}
              </a>
              <a
                href={`tel:${PLACEHOLDER_CONTACT_INFO.phoneRaw}`}
                className="inline-flex items-center gap-2 font-bold text-[#7B2D26] hover:text-[#C1662F]"
              >
                <PhoneCall className="h-4 w-4" />
                {PLACEHOLDER_CONTACT_INFO.phone}
              </a>
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="pt-6 border-t border-[#E8D8C3] flex flex-wrap items-center justify-between text-xs text-[#6E5545] gap-4">
          <Link href="/terms" className="hover:text-[#7B2D26] underline">
            Terms of Service
          </Link>
          <Link href="/refund-policy" className="hover:text-[#7B2D26] underline">
            Refund &amp; Cancellation Policy
          </Link>
          <Link href="/privacy-policy" className="hover:text-[#7B2D26] underline">
            Privacy Policy
          </Link>
          <Link href="/disclaimer" className="hover:text-[#7B2D26] underline">
            Vedic Astrology Disclaimer
          </Link>
        </div>
      </div>
    </div>
  );
}
