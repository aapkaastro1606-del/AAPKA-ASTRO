"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AstrologerStateStore, AstrologerStatus, QueueItem } from "@/lib/store/astrologerStore";
import { PhoneCall, Star, ArrowRight, Award } from "lucide-react";
import { DiyaIcon } from "@/components/ui/DiyaIcon";
import { PLACEHOLDER_ASTROLOGER, ADMIN_CONFIGURABLE_PRICING, FIRST_CONSULTATION_OFFER } from "@/config/placeholderContent";
import { HeroImageCarousel } from "@/components/home/HeroImageCarousel";
import { useLanguage } from "@/context/LanguageContext";

export const Hero: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const [status, setStatus] = useState<AstrologerStatus>("AVAILABLE");
  const [queue, setQueue] = useState<QueueItem[]>([]);

  const sync = async () => {
    try {
      const res = await fetch("/api/astrologer/presence");
      if (res.ok) {
        const data = await res.json();
        if (data?.status) {
          setStatus(data.status);
        }
      }
    } catch {
      setStatus(AstrologerStateStore.getStatus());
    }
    setQueue(AstrologerStateStore.getQueue());
  };

  useEffect(() => {
    sync();
    window.addEventListener("astro_state_changed", sync);
    const interval = setInterval(sync, 10000);
    return () => {
      window.removeEventListener("astro_state_changed", sync);
      clearInterval(interval);
    };
  }, []);

  const queueLength = queue.length;
  const estimatedWait = (queueLength + 1) * 7;

  return (
    <section className="relative overflow-hidden bg-[#FBF3E7] pt-8 pb-16 lg:pt-14 lg:pb-24 mandala-bg">
      {/* Subtle Warm Amber Glow Behind */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-[#E8A33D]/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Core Identity & Temple Callout */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live Astrologer Presence Badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E8D8C3] bg-[#FFFDF9] px-4 py-1.5 text-xs font-semibold shadow-sm">
              <DiyaIcon size={16} />
              <div className="relative flex items-center">
                {status === "AVAILABLE" && (
                  <>
                    <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#6B8E5A] opacity-75" />
                    <span className="relative h-2 w-2 rounded-full bg-[#6B8E5A]" />
                  </>
                )}
                {status === "BUSY" && (
                  <>
                    <span className="absolute h-2.5 w-2.5 animate-ping rounded-full bg-[#E8A33D] opacity-75" />
                    <span className="relative h-2 w-2 rounded-full bg-[#E8A33D]" />
                  </>
                )}
                {(status === "BREAK" || status === "OFFLINE") && (
                  <span className="relative h-2 w-2 rounded-full bg-[#A8988B]" />
                )}
              </div>

              {/* PLACEHOLDER: replace with real content */}
              <span className="text-[#3B2A1E]">
                {status === "AVAILABLE" &&
                  (isHi ? (
                    <>
                      <strong className="text-[#6B8E5A]">आचार्य नीरज कुमार ऑनलाइन हैं:</strong> 1-on-1 परामर्श के लिए उपलब्ध
                    </>
                  ) : (
                    <>
                      <strong className="text-[#6B8E5A]">{PLACEHOLDER_ASTROLOGER.displayName} is Online:</strong> Ready for 1-on-1 Consultation
                    </>
                  ))}
                {status === "BUSY" &&
                  (isHi ? (
                    <>
                      <strong className="text-[#C1662F]">परामर्श में व्यस्त:</strong> आचार्य जी सत्र में हैं &bull; अगला स्लॉट शीघ्र उपलब्ध होगा
                    </>
                  ) : (
                    <>
                      <strong className="text-[#C1662F]">In Session:</strong> Acharya Ji is consulting &bull; Next slot opens shortly
                    </>
                  ))}
                {status === "BREAK" &&
                  (isHi
                    ? "आचार्य जी लघु विश्राम पर हैं • शीघ्र वापस लौटेंगे"
                    : "Acharya Ji on brief break • Resumes shortly")}
                {status === "OFFLINE" &&
                  (isHi
                    ? "आचार्य जी ऑफलाइन हैं • अगला स्लॉट: कल सुबह 10 बजे"
                    : "Acharya Ji is Offline • Next slot: Tomorrow 10 AM")}
              </span>
            </div>

            {/* Main Headline & Tagline */}
            {/* PLACEHOLDER: replace with real content */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#C1662F] font-temple mb-2">
                {isHi
                  ? "जहाँ आध्यात्मिक विज्ञान मिलता है कॉर्पोरेट अनुभव से"
                  : PLACEHOLDER_ASTROLOGER.tagline}
              </div>
              <h1 className="font-temple text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#7B2D26] leading-tight">
                {isHi ? (
                  <>
                    प्रामाणिक वैदिक मार्गदर्शन,{" "}
                    <span className="text-[#C1662F] underline decoration-[#E8A33D] decoration-2 underline-offset-8">
                      आचार्य नीरज कुमार
                    </span>{" "}
                    के साथ
                  </>
                ) : (
                  <>
                    Sacred Vedic Wisdom, Guided by{" "}
                    <span className="text-[#C1662F] underline decoration-[#E8A33D] decoration-2 underline-offset-8">
                      {PLACEHOLDER_ASTROLOGER.displayName}
                    </span>
                  </>
                )}
              </h1>
            </div>

            {/* About / Bio Placeholder */}
            {/* PLACEHOLDER: replace with real content */}
            <p className="text-base sm:text-lg text-[#6E5545] leading-relaxed max-w-2xl font-body">
              {isHi
                ? "आपका एस्ट्रो का नेतृत्व आचार्य नीरज कुमार द्वारा किया जाता है, जो गहन पारंपरिक वैदिक ज्ञान और दो दशकों से अधिक के वरिष्ठ कॉर्पोरेट नेतृत्व अनुभव का अनूठा संगम प्रस्तुत करते हैं। भारतीय विद्या भवन (के.एन. राव संस्थान) से ज्योतिष आचार्य, इग्नू से एम.ए. ज्योतिष तथा 15,000+ कुंडलियों के अनुभव के साथ वे व्यवहारिक ज्योतिषीय और वास्तु मार्गदर्शन प्रदान करते हैं।"
                : PLACEHOLDER_ASTROLOGER.bio}
            </p>

            {/* First Consultation 50% Off Offer Pill */}
            {/* PLACEHOLDER: replace with real content */}
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#E8A33D]/50 bg-[#FAF1E4] px-3.5 py-2 text-xs font-bold text-[#7B2D26]">
              <span className="rounded-md bg-[#7B2D26] px-2 py-0.5 text-[10px] uppercase text-white font-temple">
                {isHi ? "प्रारंभिक छूट" : "Introductory Offer"}
              </span>
              <span>
                {isHi
                  ? "प्रथम ज्योतिष परामर्श: वास्तविक ₹2,100/- के स्थान पर अब मात्र ₹1,051/- (50% छूट)"
                  : FIRST_CONSULTATION_OFFER.description}
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                href="/consult"
                className="group flex items-center justify-center gap-3 rounded-xl bg-[#7B2D26] px-8 py-4 text-sm font-bold text-[#FBF3E7] shadow-md hover:bg-[#64221C] transition-all active:scale-[0.99]"
              >
                <PhoneCall className="h-4 w-4 text-[#E8A33D]" />
                <span>
                  {isHi
                    ? status === "AVAILABLE"
                      ? "लाइव परामर्श बुक करें"
                      : status === "BUSY"
                      ? "अगला सत्र बुक करें"
                      : "प्राथमिक स्लॉट बुक करें"
                    : status === "AVAILABLE"
                    ? "Book Live Consultation"
                    : status === "BUSY"
                    ? "Book Next Session"
                    : "Book Priority Slot"}
                </span>
                <span className="rounded-md bg-[#E8A33D] px-2 py-0.5 text-xs font-black text-[#3B2A1E] inline-flex items-center gap-1">
                  <span className="line-through decoration-red-700 decoration-2 text-red-900 font-black text-xs">₹2,100</span>
                  <span>{isHi ? "मात्र ₹1,051 (50% छूट)" : "Now Flat ₹1,051 (50% Off)"}</span>
                </span>
              </Link>

              <Link
                href="/kundli-generator"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] px-6 py-4 text-sm font-bold text-[#3B2A1E] hover:border-[#C1662F] hover:bg-[#FBF3E7] transition-all shadow-sm"
              >
                <span>{isHi ? "मुफ़्त जन्म कुंडली बनाएँ" : "Calculate Free Janam Kundli"}</span>
                <ArrowRight className="h-4 w-4 text-[#C1662F]" />
              </Link>
            </div>

            {/* Trust Proof Points */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#E8D8C3] max-w-xl">
              <div>
                <div className="font-temple text-2xl sm:text-3xl font-bold text-[#7B2D26]">20+</div>
                <div className="text-xs text-[#6E5545] font-medium">
                  {isHi ? "वर्षों का वैदिक अनुभव" : "Years Vedic Mastery"}
                </div>
              </div>
              <div>
                <div className="font-temple text-2xl sm:text-3xl font-bold text-[#7B2D26]">15,000+</div>
                <div className="text-xs text-[#6E5545] font-medium">
                  {isHi ? "पूर्ण परामर्श" : "Consultations Completed"}
                </div>
              </div>
              <div>
                <div className="font-temple text-xl sm:text-2xl font-bold text-[#7B2D26]">
                  {isHi ? "ज्योतिष आचार्य" : "Jyotish Acharya"}
                </div>
                <div className="text-xs text-[#6E5545] font-medium">
                  {isHi ? "भारतीय विद्या भवन" : "Bhartiya Vidya Bhawan"}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Grounded Temple Carved Astrologer Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-2xl border-2 border-[#E8D8C3] bg-[#FFFDF9] p-6 shadow-md">
              {/* Sacred Corner Ornament */}
              <div className="absolute -top-3.5 -right-3.5 rounded-full bg-[#7B2D26] p-2 text-[#E8A33D] shadow-sm border border-[#C1662F]">
                <Award className="h-5 w-5" />
              </div>

              {/* 5-Second Crossfading Auto-Rotating Credentials Carousel */}
              <HeroImageCarousel />

              {/* Bio & Credentials */}
              <div className="space-y-3">
                <div>
                  <h3 className="font-temple text-xl font-bold text-[#7B2D26]">
                    {isHi ? "आचार्य नीरज कुमार" : PLACEHOLDER_ASTROLOGER.displayName}
                  </h3>
                  <p className="text-xs font-bold text-[#C1662F] font-temple">
                    {isHi
                      ? "जहाँ आध्यात्मिक विज्ञान मिलता है कॉर्पोरेट अनुभव से"
                      : PLACEHOLDER_ASTROLOGER.tagline}
                  </p>
                </div>

                <p className="text-xs text-[#6E5545] leading-relaxed line-clamp-3 font-body">
                  {isHi
                    ? "भारतीय विद्या भवन, नई दिल्ली के ज्योतिष संस्थान से प्रमाणित ज्योतिष आचार्य और DivyVastu द्वारा प्रमाणित लॉजिकल वास्तु विशेषज्ञ। बिना तोड़-फोड़ के व्यावहारिक वैदिक और वास्तु उपाय।"
                    : "Certified Jyotish Acharya from the Institute of Astrology, Bharatiya Vidya Bhawan, New Delhi, and certified Logical Vastu™ Expert by DivyVastu. Direct, practical Vedic astrology and non-demolition space remedies."}
                </p>

                {/* Core Specialties Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(isHi
                    ? ["कुंडली एवं राशिफल", "वास्तु शास्त्र", "रत्न मार्गदर्शन", "लाइव सत्र"]
                    : ["Kundli & Horoscope", "Vastu Shastra", "Gemstone Wisdom", "Live Sessions"]
                  ).map((spec) => (
                    <span
                      key={spec}
                      className="rounded-lg border border-[#E8D8C3] bg-[#FBF3E7] px-2.5 py-1 text-[11px] font-semibold text-[#3B2A1E]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

                {/* Quick Action */}
                <div className="pt-2">
                  <Link
                    href="/consult"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7B2D26]/10 py-3 text-xs font-bold text-[#7B2D26] border border-[#7B2D26]/30 hover:bg-[#7B2D26] hover:text-[#FBF3E7] transition-all"
                  >
                    <span>
                      {isHi
                        ? "सीधा 1-on-1 परामर्श (चैट / कॉल / वीडियो)"
                        : "Direct 1-on-1 Consultation (Chat / Call / Video)"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
