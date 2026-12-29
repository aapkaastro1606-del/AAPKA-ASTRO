"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HeroBannerSlider } from "@/components/home/HeroBannerSlider";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { WhyAapkaAstro } from "@/components/home/WhyAapkaAstro";
import { Testimonials } from "@/components/home/Testimonials";
import { FAQSection } from "@/components/home/FAQSection";
import { PanchangWidget } from "@/components/home/PanchangWidget";
import { InstagramFeedSection } from "@/components/home/InstagramFeedSection";
import { BlogPreviewSection } from "@/components/home/BlogPreviewSection";
import { TrustCredentialsSection } from "@/components/home/TrustCredentialsSection";
import { SisterServicesSection } from "@/components/home/SisterServicesSection";
import { KundliForm } from "@/components/kundli/KundliForm";
import { NorthIndianChart } from "@/components/kundli/NorthIndianChart";
import { SouthIndianChart } from "@/components/kundli/SouthIndianChart";
import { PlanetaryTable } from "@/components/kundli/PlanetaryTable";
import { DashaTimeline } from "@/components/kundli/DashaTimeline";
import { DoshaAnalysis } from "@/components/kundli/DoshaAnalysis";
import { calculateKundli } from "@/lib/astrology/chartCalculations";
import { KundliData } from "@/lib/astrology/types";
import {
  PhoneCall,
  ArrowRight,
  Moon,
  Sun,
  Compass,
  Sparkles,
  Clock,
  Building2,
  Factory,
  Warehouse,
  Landmark,
} from "lucide-react";
import { DiyaIcon } from "@/components/ui/DiyaIcon";
import { MandalaDivider } from "@/components/ui/MandalaDivider";
import { PLACEHOLDER_ASTROLOGER } from "@/config/placeholderContent";
import { CORPORATE_VASTU_DEFAULT_CONTENT } from "@/config/corporateVastuDefaults";
import { HeroSlideData } from "@/config/heroSliderDefaults";
import { useLanguage } from "@/context/LanguageContext";
import { LocalBusinessJsonLd, PersonJsonLd, ConsultationServicesJsonLd } from "@/components/seo/JsonLd";

interface HomePageClientProps {
  heroSlides: HeroSlideData[];
}

const PRIORITY_EXPERTISE_ICONS = [Building2, Factory, Warehouse, Landmark];
const PRIORITY_EXPERTISE_HI = [
  "कॉर्पोरेट कार्यालय",
  "औद्योगिक एवं विनिर्माण इकाइयाँ",
  "वेयरहाउस एवं लॉजिस्टिक्स",
  "रियल एस्टेट एवं वाणिज्यिक परियोजनाएँ",
];

export function HomePageClient({ heroSlides }: HomePageClientProps) {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [kundli, setKundli] = useState<KundliData>(() =>
    calculateKundli({
      name: "Sample Chart",
      gender: "male",
      birthDate: "1995-10-24",
      birthTime: "14:35",
      birthPlace: "New Delhi, Delhi",
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 5.5,
    })
  );

  const [chartType, setChartType] = useState<"north" | "south">("north");
  const [activeTab, setActiveTab] = useState<"chart" | "planets" | "dasha" | "dosha">("chart");

  const fourAreas = CORPORATE_VASTU_DEFAULT_CONTENT.areasOfExpertise.items.slice(0, 4);

  return (
    <div className="bg-[#FBF3E7] text-[#3B2A1E]">
      {/* Schema.org Structured Data */}
      <LocalBusinessJsonLd />
      <PersonJsonLd />
      <ConsultationServicesJsonLd />

      {/* 1. Two-Slide Hero Banner (Slide 1: Corporate Vastu SSR-first, Slide 2: Astrology Hero) */}
      <HeroBannerSlider slides={heroSlides} />

      {/* 1.5 Priority Corporate & Industrial Vastu Advisory Block (Directly after Hero; NO consultation price) */}
      <section
        id="corporate-vastu-priority"
        data-testid="home-corporate-vastu-priority"
        className="border-b-2 border-[#C5A059]/60 bg-[#FAF8F4] py-14 lg:py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl border-2 border-[#C5A059] bg-[#0B1B32] text-[#FAF8F4] p-7 sm:p-10 lg:p-12 shadow-lg space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#C5A059]/30 pb-7">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/70 bg-[#102542] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5D3A8]">
                  <Building2 className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                  <span>{isHi ? "कॉर्पोरेट वास्तु सलाहकार" : "Corporate Vastu Advisory"}</span>
                </div>
                <h2 className="font-temple text-2xl sm:text-4xl font-bold text-[#FAF8F4] leading-tight">
                  {isHi
                    ? "कॉर्पोरेट एवं औद्योगिक वास्तु परामर्श"
                    : "Corporate & Industrial Vastu Consultancy"}
                </h2>
                <p className="text-sm sm:text-base text-[#FAF8F4]/85 leading-relaxed max-w-2xl">
                  {isHi
                    ? "कॉर्पोरेट कार्यालयों, कारखानों, वेयरहाउस, वाणिज्यिक परियोजनाओं और वार्षिक रिटेनरशिप हेतु संरचित वास्तु परामर्श।"
                    : "Strategic Vastu advisory for corporate offices, factories, warehouses, commercial developments and annual retainership engagements."}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/corporate-industrial-vastu-consultancy#corporate-enquiry-form"
                  data-testid="home-corporate-vastu-card"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#C5A059] hover:bg-[#D4B473] text-[#0B1B32] px-6 py-3.5 text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <span>{isHi ? "कॉर्पोरेट परामर्श बुक करें" : "Schedule a Corporate Consultation"}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/corporate-industrial-vastu-consultancy#retainership-section"
                  className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#C5A059]/60 bg-transparent hover:bg-[#102542] text-[#FAF8F4] px-5 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{isHi ? "रिटेनरशिप देखें" : "Explore Retainership"}</span>
                </Link>
              </div>
            </div>

            {/* Four Areas of Expertise */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5D3A8] mb-4">
                {isHi ? "विशेषज्ञता के प्रमुख क्षेत्र" : "Four Core Areas of Expertise"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {fourAreas.map((area, idx) => {
                  const Icon = PRIORITY_EXPERTISE_ICONS[idx % PRIORITY_EXPERTISE_ICONS.length];
                  return (
                    <div
                      key={area}
                      className="flex items-start gap-3.5 rounded-sm border border-[#C5A059]/35 bg-[#102542] p-5"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#E5D3A8]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-[#FAF8F4] leading-snug">
                        {isHi ? PRIORITY_EXPERTISE_HI[idx] || area : area}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Free Janam Kundli Lead Section */}
      <section className="border-t border-[#E8D8C3] bg-[#FFFDF9] py-16 lg:py-24 mandala-bg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FBF3E7] px-3.5 py-1 text-xs font-bold text-[#7B2D26] mb-3">
              <DiyaIcon size={14} />
              <span>{isHi ? "त्वरित वैदिक पंचांग गणना" : "INSTANT VEDIC EPHEMERIS"}</span>
            </div>
            <h2 className="font-temple text-3xl sm:text-4xl font-bold text-[#7B2D26] tracking-tight">
              {isHi ? "अपनी संपूर्ण जन्म कुंडली बनाएँ" : "Generate Your Complete Janam Kundli"}
            </h2>
            <MandalaDivider className="my-4" />
            <p className="text-[#6E5545] text-sm sm:text-base">
              {isHi
                ? "लग्न, ग्रहों के स्पष्ट अंश, विंशोत्तरी दशा और मांगलिक स्थिति की सटीक खगोलीय गणना के लिए अपना जन्म विवरण दर्ज करें।"
                : "Enter your birth coordinates to calculate your Lagna, planetary degrees, Vimshottari Dasha, and Manglik status with ancient mathematical precision."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Input Form */}
            <div className="lg:col-span-5 space-y-6">
              <KundliForm onCalculated={(data) => setKundli(data)} />

              {/* Quick Consultation Callout */}
              <div className="rounded-2xl border-2 border-[#E8D8C3] bg-[#FBF3E7] p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-[#7B2D26] p-2.5 text-[#E8A33D] font-bold shrink-0">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-temple text-sm font-bold text-[#7B2D26]">
                      {isHi
                        ? "क्या आप आचार्य जी से इस कुंडली का व्यक्तिगत विश्लेषण चाहते हैं?"
                        : "Want Acharya Ji to personally read this chart?"}
                    </h4>
                    <p className="text-xs text-[#6E5545] mt-1 leading-relaxed">
                      {isHi
                        ? "अपनी महादशा परिवर्तन, करियर योग और प्रामाणिक वैदिक उपायों को विस्तार से समझें।"
                        : "Understand your Mahadasha transitions, career turnaround yogas, and authentic Vedic remedies."}
                    </p>
                    <Link
                      href="/consult"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#7B2D26] hover:text-[#C1662F] underline underline-offset-4"
                    >
                      <span>{isHi ? "सीधा 1-on-1 परामर्श शुरू करें" : "Start 1-on-1 Consultation"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Kundli Output & Visualizer */}
            <div className="lg:col-span-7 rounded-2xl border-2 border-[#E8D8C3] bg-[#FFFDF9] p-6 sm:p-8 shadow-sm">
              {/* Header & Chart Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8D8C3] pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-temple text-lg font-bold text-[#7B2D26]">
                      {kundli.name}&apos;s Chart
                    </h3>
                    <span className="rounded-full bg-[#E8A33D]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#7B2D26] border border-[#E8A33D]/40">
                      Lagna: {kundli.ascendant.rashiName}
                    </span>
                  </div>
                  <div className="text-xs text-[#6E5545] mt-0.5">
                    {kundli.birthDate} &bull; {kundli.birthTime} &bull; {kundli.birthPlace}
                  </div>
                </div>

                {/* Chart Style Switcher */}
                <div className="flex items-center rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setChartType("north")}
                    className={`rounded-lg px-3 py-1 font-bold transition-all ${
                      chartType === "north"
                        ? "bg-[#7B2D26] text-[#FBF3E7] shadow-sm"
                        : "text-[#6E5545] hover:text-[#3B2A1E]"
                    }`}
                  >
                    North Indian
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartType("south")}
                    className={`rounded-lg px-3 py-1 font-bold transition-all ${
                      chartType === "south"
                        ? "bg-[#7B2D26] text-[#FBF3E7] shadow-sm"
                        : "text-[#6E5545] hover:text-[#3B2A1E]"
                    }`}
                  >
                    South Indian
                  </button>
                </div>
              </div>

              {/* Key Astrological Pillars Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-[#E8D8C3] text-xs">
                <div className="rounded-xl bg-[#FBF3E7] p-2.5 border border-[#E8D8C3]">
                  <span className="text-[10px] text-[#6E5545] uppercase font-bold block">Moon Sign (Rashi)</span>
                  <span className="font-bold text-[#7B2D26]">{kundli.moonSign}</span>
                </div>
                <div className="rounded-xl bg-[#FBF3E7] p-2.5 border border-[#E8D8C3]">
                  <span className="text-[10px] text-[#6E5545] uppercase font-bold block">Nakshatra</span>
                  <span className="font-bold text-[#7B2D26]">{kundli.nakshatra} (P{kundli.charanPada})</span>
                </div>
                <div className="rounded-xl bg-[#FBF3E7] p-2.5 border border-[#E8D8C3]">
                  <span className="text-[10px] text-[#6E5545] uppercase font-bold block">Sun Sign</span>
                  <span className="font-bold text-[#7B2D26]">{kundli.sunSign}</span>
                </div>
                <div className="rounded-xl bg-[#FBF3E7] p-2.5 border border-[#E8D8C3]">
                  <span className="text-[10px] text-[#6E5545] uppercase font-bold block">Lucky Gemstone</span>
                  <span className="font-bold text-[#2E7D32]">{kundli.luckyGemstone.split(" ")[0]}</span>
                </div>
              </div>

              {/* Sub-tabs: Chart, Planets, Dasha, Doshas */}
              <div className="flex border-b border-[#E8D8C3] my-4 text-xs font-bold gap-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab("chart")}
                  className={`pb-2.5 px-3 border-b-2 transition-all shrink-0 ${
                    activeTab === "chart"
                      ? "border-[#7B2D26] text-[#7B2D26]"
                      : "border-transparent text-[#6E5545] hover:text-[#3B2A1E]"
                  }`}
                >
                  Lagna Chart (D1)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("planets")}
                  className={`pb-2.5 px-3 border-b-2 transition-all shrink-0 ${
                    activeTab === "planets"
                      ? "border-[#7B2D26] text-[#7B2D26]"
                      : "border-transparent text-[#6E5545] hover:text-[#3B2A1E]"
                  }`}
                >
                  Planetary Degrees
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("dasha")}
                  className={`pb-2.5 px-3 border-b-2 transition-all shrink-0 ${
                    activeTab === "dasha"
                      ? "border-[#7B2D26] text-[#7B2D26]"
                      : "border-transparent text-[#6E5545] hover:text-[#3B2A1E]"
                  }`}
                >
                  Vimshottari Dasha
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("dosha")}
                  className={`pb-2.5 px-3 border-b-2 transition-all shrink-0 ${
                    activeTab === "dosha"
                      ? "border-[#7B2D26] text-[#7B2D26]"
                      : "border-transparent text-[#6E5545] hover:text-[#3B2A1E]"
                  }`}
                >
                  Dosha Diagnosis
                </button>
              </div>

              {/* Tab Views */}
              <div className="pt-2">
                {activeTab === "chart" && (
                  <div className="flex justify-center py-4">
                    {chartType === "north" ? (
                      <NorthIndianChart kundli={kundli} size={360} />
                    ) : (
                      <SouthIndianChart kundli={kundli} size={360} />
                    )}
                  </div>
                )}

                {activeTab === "planets" && <PlanetaryTable kundli={kundli} />}
                {activeTab === "dasha" && <DashaTimeline dashas={kundli.dashas} />}
                {activeTab === "dosha" && <DoshaAnalysis doshas={kundli.doshas} />}
              </div>

              {/* Direct Full Report Link */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E8D8C3] pt-4 text-xs">
                <span className="text-[#6E5545]">
                  Calculated with Lahiri Ayanamsa: <strong className="text-[#3B2A1E]">{kundli.ayanamsa.toFixed(2)}°</strong>
                </span>
                <Link
                  href="/kundli-generator"
                  className="flex items-center gap-1.5 font-bold text-[#7B2D26] hover:underline"
                >
                  <span>Open Full Screen Detailed Kundli</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.5 Know Your Rashi Section (below Janam Kundli, above Dainik Vedic Panchang) */}
      <section
        id="know-your-rashi-section"
        aria-labelledby="home-rashi-heading"
        className="border-y border-[#E8D8C3] bg-[#FBF3E7] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border-2 border-[#E8A33D] bg-gradient-to-br from-[#FFFDF9] via-[#FBF3E7] to-[#FFFDF9] p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#E8D8C3] pb-7">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#7B2D26] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFE29A] font-temple">
                  <DiyaIcon size={12} />
                  <span>
                    {isHi
                      ? "निःशुल्क खगोलीय कैलकुलेटर • लाहिड़ी अयनांश"
                      : "Free Astronomical Calculator • Lahiri Ayanamsa"}
                  </span>
                </div>
                <h2
                  id="home-rashi-heading"
                  className="font-temple text-2xl sm:text-3xl lg:text-4xl font-bold text-[#7B2D26] tracking-tight"
                >
                  {isHi
                    ? "अपनी राशि, नक्षत्र और पश्चिमी सूर्य राशि जानें"
                    : "Know Your Rashi, Nakshatra & Western Sun Sign"}
                </h2>
                <p className="text-xs sm:text-sm text-[#6E5545] leading-relaxed">
                  {isHi
                    ? "यह गणना हमारे जन्म कुंडली जनरेटर के समान एफेमेरिस और लाहिड़ी अयनांश द्वारा जन्म समय के चंद्रमा और सूर्य की वास्तविक स्थिति से की जाती है — ऐतिहासिक IANA समय-क्षेत्र नियमों और अज्ञात जन्म समय की ईमानदार जानकारी के साथ।"
                    : "Calculated from the real astronomical positions of the Moon and Sun at your birth using the same ephemeris and Lahiri ayanamsa as our Janam Kundli generator — with historical IANA timezone rules and honest handling when birth time is unknown or near a sign change."}
                </p>
              </div>
              <Link
                href="/know-your-rashi"
                data-testid="home-know-your-rashi-card"
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#7B2D26] hover:bg-[#64221C] px-7 py-3.5 text-sm font-bold text-[#FFFDF9] shadow-md transition-all"
              >
                <Moon className="h-4 w-4 text-[#E8A33D]" />
                <span>{isHi ? "अभी अपनी राशि जानें" : "Know Your Rashi Now"}</span>
                <ArrowRight className="h-4 w-4 text-[#E8A33D]" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-4 space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7B2D26]/10 text-[#7B2D26]">
                  <Moon className="h-4 w-4" />
                </div>
                <h3 className="font-temple text-sm font-bold text-[#7B2D26]">
                  {isHi ? "वैदिक राशि (चंद्र राशि)" : "Vedic Rashi (Moon Sign)"}
                </h3>
                <p className="text-[#6E5545] leading-relaxed">
                  {isHi
                    ? "चंद्रमा के निरयन देशांतर से संस्कृत, हिंदी एवं अंग्रेज़ी नामों सहित गणना।"
                    : "Sanskrit, Hindi & English names computed from the Moon's sidereal longitude."}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-4 space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8A33D]/20 text-[#7B2D26]">
                  <Sparkles className="h-4 w-4 text-[#C1662F]" />
                </div>
                <h3 className="font-temple text-sm font-bold text-[#7B2D26]">
                  {isHi ? "नक्षत्र एवं चरण" : "Nakshatra & Pada"}
                </h3>
                <p className="text-[#6E5545] leading-relaxed">
                  {isHi
                    ? "सटीक नक्षत्र एवं चरण — जन्म समय अज्ञात होने पर परिवर्तन समय सहित दोनों विकल्प।"
                    : "Shows exact Nakshatra & Pada — or both with the change time if birth time is unknown."}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-4 space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#7B2D26]/10 text-[#7B2D26]">
                  <Compass className="h-4 w-4" />
                </div>
                <h3 className="font-temple text-sm font-bold text-[#7B2D26]">
                  {isHi ? "लग्न" : "Lagna (Ascendant)"}
                </h3>
                <p className="text-[#6E5545] leading-relaxed">
                  {isHi
                    ? "केवल सटीक जन्म समय ज्ञात होने पर प्रदर्शित; संधि समय के पास स्पष्ट चेतावनी सहित।"
                    : "Displayed only when exact birth time is known, with boundary warnings if close to a change."}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-4 space-y-1.5">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Sun className="h-4 w-4 text-amber-600" />
                </div>
                <h3 className="font-temple text-sm font-bold text-[#3B2A1E]">
                  {isHi ? "पश्चिमी सूर्य राशि" : "Western Sun Sign"}
                </h3>
                <p className="text-[#6E5545] leading-relaxed">
                  {isHi
                    ? "सूर्य की वास्तविक सायन स्थिति से गणना — निश्चित तारीख सीमा पर नहीं।"
                    : "Clearly labelled tropical system from the Sun's actual position — not fixed date ranges."}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#6E5545]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#C1662F]" />
                <span>
                  {isHi
                    ? "अंग्रेज़ी एवं हिंदी • ऐतिहासिक DST व समय-क्षेत्र नियम • अज्ञात जन्म समय समर्थित"
                    : "English & Hindi • Historical DST & Timezone Rules • Unknown Birth Time Supported"}
                </span>
              </span>
              <Link
                href="/know-your-rashi"
                className="font-bold text-[#7B2D26] hover:text-[#C1662F] underline underline-offset-4"
              >
                {isHi ? "/know-your-rashi खोलें →" : "Open /know-your-rashi →"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Daily Vedic Panchang Alignment */}
      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 420px" }}>
        <PanchangWidget />
      </div>

      {/* 3. Offerings Grid */}
      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 680px" }}>
        <ServicesGrid />
      </div>

      {/* 4. Below-the-fold sections wrapped with content-visibility for smooth mobile rendering */}
      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 600px" }}>
        <InstagramFeedSection />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 650px" }}>
        <WhyAapkaAstro />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 850px" }}>
        <TrustCredentialsSection />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 550px" }}>
        <Testimonials />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 550px" }}>
        <BlogPreviewSection />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 550px" }}>
        <FAQSection />
      </div>

      <div style={{ contentVisibility: "auto", containIntrinsicSize: "auto 500px" }}>
        <SisterServicesSection />
      </div>

      {/* 10. Sacred Action Banner */}
      <section className="border-t border-[#E8D8C3] bg-[#7B2D26] py-16 text-[#FBF3E7]">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#64221C] px-3.5 py-1 text-xs font-bold text-[#E8A33D] border border-[#E8A33D]/30 mb-4">
            <DiyaIcon size={16} />
            <span>{isHi ? "गोपनीय 1-on-1 वैदिक परामर्श" : "CONFIDENTIAL 1-ON-1 VEDIC CONSULTATION"}</span>
          </div>
          <h2 className="font-temple text-3xl sm:text-5xl font-bold text-[#FBF3E7] tracking-tight">
            {isHi ? "अनुमान छोड़ें, स्पष्टता के साथ आगे बढ़ें।" : "Stop Guessing Your Future. Step Into Clarity."}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#FBF3E7]/80 max-w-2xl mx-auto leading-relaxed font-body">
            {isHi
              ? "आचार्य नीरज कुमार जी से सीधे जुड़ें। अपनी जन्म कुंडली के अनुसार करियर, विवाह, जीवन निर्णय और व्यावहारिक वैदिक उपायों पर विस्तृत चर्चा करें।"
              : `Connect directly with ${PLACEHOLDER_ASTROLOGER.displayName}. Discuss career dilemmas, relationship knots, health timings, and practical remedies tailored specifically to your Janam Kundli.`}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/consult"
              className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-[#E8A33D] px-8 py-4 font-bold text-[#3B2A1E] hover:bg-[#F6CF86] transition-all text-sm shadow-md"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{isHi ? "अभी आचार्य जी से परामर्श लें" : "Consult Acharya Ji Now"}</span>
              <span className="rounded-md bg-[#3B2A1E]/15 px-2 py-0.5 text-xs font-black">
                {isHi ? "₹1,051 (नियमित ₹2,100)" : "Flat ₹1,051 (Reg. ₹2,100)"}
              </span>
            </Link>

            <Link
              href="/consult"
              className="flex items-center gap-2 rounded-xl border border-[#FBF3E7]/30 bg-[#64221C] px-7 py-4 text-sm font-semibold text-[#FBF3E7] hover:bg-[#FBF3E7]/10 transition-all"
            >
              <span>{isHi ? "परामर्श प्रारूप एवं विषय देखें" : "View Consultation Formats & Topics"}</span>
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-[#FBF3E7]/15 flex flex-wrap items-center justify-center gap-2 text-xs text-[#FBF3E7]/80 font-body">
            <span className="font-temple font-bold text-[#FBF3E7]">
              {isHi ? "15,000+ जन्म कुंडली विश्लेषण" : "15,000+ Natal Charts Analyzed"}
            </span>
            <span>&bull;</span>
            <span>{isHi ? "प्रामाणिक मार्गदर्शन" : "Authentic Guidance"}</span>
            <span>&bull;</span>
            <span>{isHi ? "कोई दिखावा नहीं" : "Zero Gimmicks"}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
