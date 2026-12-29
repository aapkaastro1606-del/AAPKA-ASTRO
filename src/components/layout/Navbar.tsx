"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AstrologerStateStore, AstrologerStatus } from "@/lib/store/astrologerStore";
import {
  Menu,
  X,
  PhoneCall,
  Compass,
  FileText,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Globe,
  ChevronDown,
  Calculator,
  Gem,
  Calendar,
  Sun,
  Moon,
  Star,
  Flame,
  Award,
  MapPin,
} from "lucide-react";
import { UserButton, useUser } from "@/components/auth/ClerkAuthWrapper";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrentUserRole } from "@/lib/auth/roleContext";
import { CallbackRequestModal } from "@/components/consult/CallbackRequestModal";

type DropdownKey = "horoscope" | "kundli" | "panchang" | "content" | null;

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  if (pathname?.startsWith("/corporate-industrial-vastu-consultancy")) {
    return <CorporateNavbar />;
  }
  return <MainSiteNavbar />;
};

const CorporateNavbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/corporate-industrial-vastu-consultancy", label: "Corporate Vastu", active: true },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-[#E8D8C3] bg-[#FFFDF9]/95 backdrop-blur-md shadow-[0_2px_10px_rgba(59,42,30,0.05)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 gap-2">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
          <img
            src="/images/corporate/logo-nav.png"
            alt="Aapka Astro - Aligning Your Destiny"
            width={92}
            height={120}
            className="h-8 sm:h-10 w-auto object-contain shrink-0"
          />
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="text-xs font-bold text-[#0B1B32] tracking-wide">AapkaAstro</span>
            <span className="text-[11px] text-[#526074]">Corporate Vastu Advisory</span>
          </div>
        </Link>

        <nav aria-label="Main Navigation" className="hidden xl:flex items-center gap-5 shrink-0">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm py-1.5 border-b-2 transition-colors whitespace-nowrap ${
                l.active
                  ? "border-[#0B1B32] font-semibold text-[#0B1B32]"
                  : "border-transparent font-medium text-[#4A3525] hover:text-[#0B1B32]"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8D8C3] bg-[#FBF3E7] px-2.5 py-1 text-[11px] font-bold text-[#0B1B32] cursor-pointer whitespace-nowrap"
            title="Switch Language (English / हिन्दी)"
          >
            <Globe className="h-3 w-3 text-[#7D5F24] shrink-0" aria-hidden="true" />
            <span className="font-hindi leading-none">{language === "en" ? "हिन्दी" : "EN"}</span>
          </button>
          <a
            href="#corporate-enquiry-form"
            data-testid="primary-consult-cta"
            className="inline-flex items-center rounded-sm bg-[#0B1B32] hover:bg-[#162E52] text-[#FAF8F4] border border-[#C5A059] px-3 sm:px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Enquire</span>
            <span className="hidden sm:inline">Schedule Consultation</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D8CEBC] bg-[#FAF8F4] text-[#0B1B32] xl:hidden cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#D8CEBC] bg-[#FAF8F4] px-4 py-3 xl:hidden space-y-2 shadow-lg">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block rounded-sm px-3.5 py-2.5 text-sm font-semibold ${
                l.active ? "bg-[#0B1B32] text-[#FAF8F4]" : "text-[#0B1B32] hover:bg-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
};

const MainSiteNavbar: React.FC = () => {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { isAstrologer } = useCurrentUserRole();
  const { isLoaded, isSignedIn, user } = useUser();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [status, setStatus] = useState<AstrologerStatus>("AVAILABLE");
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileAccordion, setMobileAccordion] = useState<DropdownKey>("horoscope");

  const [serverNavState, setServerNavState] = useState<{
    isOwner: boolean;
    hasAdminAccess: boolean;
    adminUrl: string | null;
    label: string | null;
    isEligibleForFirstTimeDiscount: boolean;
  }>({
    isOwner: false,
    hasAdminAccess: false,
    adminUrl: null,
    label: null,
    isEligibleForFirstTimeDiscount: true,
  });

  const navRef = useRef<HTMLElement | null>(null);

  const isAuthenticatedUser = Boolean(mounted && isLoaded && isSignedIn && user);
  const isHi = language === "hi" || pathname?.startsWith("/hi");
  const isEligibleForDiscount = !isAuthenticatedUser || serverNavState.isEligibleForFirstTimeDiscount !== false;

  // Server-authoritative nav check: never advertise /admin publicly
  useEffect(() => {
    if (!isSignedIn || !user) {
      setServerNavState({
        isOwner: false,
        hasAdminAccess: false,
        adminUrl: null,
        label: null,
        isEligibleForFirstTimeDiscount: true,
      });
      return;
    }
    let isCurrent = true;
    fetch("/api/auth/nav-state")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isCurrent && data) {
          setServerNavState({
            isOwner: Boolean(data.isOwner),
            hasAdminAccess: Boolean(data.hasAdminAccess),
            adminUrl: data.adminUrl || null,
            label: data.label || null,
            isEligibleForFirstTimeDiscount: data.isEligibleForFirstTimeDiscount !== undefined ? Boolean(data.isEligibleForFirstTimeDiscount) : true,
          });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setServerNavState({
            isOwner: false,
            hasAdminAccess: false,
            adminUrl: null,
            label: null,
            isEligibleForFirstTimeDiscount: true,
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [isSignedIn, user]);

  const syncState = async () => {
    try {
      const res = await fetch("/api/astrologer/presence");
      if (res.ok) {
        const data = await res.json();
        if (data?.status) {
          setStatus(data.status);
          return;
        }
      }
    } catch {
      // Fallback
    }
    setStatus(AstrologerStateStore.getStatus());
  };

  useEffect(() => {
    setMounted(true);
    if (pathname?.startsWith("/corporate-industrial-vastu-consultancy")) {
      return;
    }
    syncState();
    window.addEventListener("astro_state_changed", syncState);
    const interval = setInterval(syncState, 10000);
    return () => {
      window.removeEventListener("astro_state_changed", syncState);
      clearInterval(interval);
    };
  }, [pathname]);

  // Close dropdowns when navigating
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close desktop dropdown when clicking outside header
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const panchangHref = isHi ? "/hi/panchang" : "/panchang";
  const panchangTomorrowHref = isHi ? "/hi/panchang/tomorrow" : "/panchang/tomorrow";
  const horoscopeHref = isHi ? "/hi/horoscope" : "/horoscope";

  // 1. Horoscope Dropdown Items
  const horoscopeItems = [
    {
      label: isHi ? "दैनिक राशिफल" : "Daily Horoscope (Chandra Rashi)",
      desc: isHi
        ? "चन्द्र गोचर, नक्षत्र एवं ताराबल आधारित १२ राशियों का फल"
        : "Authentic Moon-sign transit forecasts & domain scores",
      href: horoscopeHref,
      icon: Sparkles,
    },
    {
      label: isHi ? "१२ वैदिक राशियाँ" : "Zodiac Signs Hub (12 Rashis)",
      desc: isHi
        ? "सभी १२ राशियों के स्वामी, तत्व, स्वभाव एवं इष्ट देव"
        : "Explore traits, ruling planets & elements for all 12 signs",
      href: "/zodiac-signs",
      icon: Star,
    },
    {
      label: isHi ? "अंक ज्योतिष कैलकुलेटर" : "Numerology Calculator",
      desc: isHi
        ? "मूलांक एवं भाग्यांक की गणना"
        : "Calculate your Vedic Numerology life path & destiny numbers",
      href: "/numerology-calculator",
      icon: Calculator,
    },
  ];

  // 2. Kundli & Matching Dropdown Items
  const kundliMatchingItems = [
    {
      label: isHi ? "जन्म कुंडली निर्माण" : "Free Kundli Generator",
      desc: isHi
        ? "लग्न चार्ट, नवमांश, विंशोत्तरी दशा एवं ग्रह स्थिति"
        : "Full Lagna chart, Navamsha, planetary degrees & Dasha periods",
      href: "/kundli-generator",
      icon: FileText,
    },
    {
      label: isHi ? "अपनी राशि जानें (चन्द्र व सूर्य)" : "Know Your Rashi (Moon & Sun)",
      desc: isHi
        ? "वैदिक चन्द्र राशि, नक्षत्र, लग्न और पाश्चात्य सूर्य राशि की वास्तविक गणना"
        : "Vedic Rashi, Nakshatra, Lagna & Western Sun Sign via Lahiri ephemeris",
      href: "/know-your-rashi",
      icon: Moon,
    },
    {
      label: isHi ? "कुंडली मिलान" : "Kundli Matching (Guna Milan)",
      desc: isHi
        ? "अष्टकूट ३६ गुण मिलान एवं मांगलिक दोष विश्लेषण"
        : "36-point Ashtakoota marriage compatibility & Manglik check",
      href: "/kundli-matching",
      icon: HeartHandshake,
    },
    {
      label: isHi ? "प्रेम अनुकूलता" : "Love Compatibility Calculator",
      desc: isHi
        ? "राशि एवं नाम के आधार पर संबंध सामंजस्य"
        : "Check relationship harmony & cosmic bond score",
      href: "/love-calculator",
      icon: Calculator,
    },
    {
      label: isHi ? "फ्लेम्स कैलकुलेटर" : "FLAMES Relationship Calculator",
      desc: isHi
        ? "नाम अक्षरों से मित्रता और संबंध विश्लेषण"
        : "Classic name-based relationship & bond analyzer",
      href: "/flames-calculator",
      icon: Flame,
    },
  ];

  // 3. Panchang & Festivals Dropdown Items
  const panchangFestivalItems = [
    {
      label: isHi ? "आज का पंचांग" : "Today's Vedic Panchang",
      desc: isHi
        ? "तिथि, नक्षत्र, योग, करण, राहुकाल एवं चौघड़िया समयरेखा"
        : "Tithi, Nakshatra, Rahu Kaal, Abhijit Muhurat & 24h Choghadiya",
      href: panchangHref,
      icon: Calendar,
    },
    {
      label: isHi ? "कल का पंचांग" : "Tomorrow's Panchang",
      desc: isHi
        ? "आगामी दिन के शुभ मुहूर्त एवं चौघड़िया की पूर्व जानकारी"
        : "Plan ahead with tomorrow's sunrise, tithi & auspicious timings",
      href: panchangTomorrowHref,
      icon: Sun,
    },
    {
      label: isHi ? "व्रत एवं त्यौहार कैलेंडर" : "Hindu Festival & Vrat Calendar",
      desc: isHi
        ? "एकादशी, पूर्णिमा, अमावस्या एवं प्रमुख सनातन पर्व सूची"
        : "Upcoming Ekadashi, Purnima, Sankranti & major Hindu festivals",
      href: "/festivals",
      icon: Sparkles,
    },
  ];

  // 4. Content Dropdown Items (Blog, Reels, Vastu & Gemstones)
  const contentItems = [
    {
      label: isHi ? "ज्योतिष लेख" : "Astrology Blog & Guides",
      desc: isHi
        ? "ग्रह गोचर, शास्त्रीय उपाय एवं पर्व विशेषांक लेख"
        : "In-depth articles on planetary transits, remedies & scriptures",
      href: "/blog",
      icon: BookOpen,
    },
    {
      label: isHi ? "आध्यात्मिक रील्स" : "Astro Reels & Short Videos",
      desc: isHi
        ? "आचार्य जी के संक्षिप्त ज्योतिषीय एवं वास्तु सूत्र"
        : "Bite-sized daily Vedic wisdom & remedies by Acharya Ji",
      href: "/reels",
      icon: Sparkles,
    },
    {
      label: isHi ? "वास्तु शास्त्र" : "Vastu Shastra & Devta Vastu",
      desc: isHi
        ? "भवन, कार्यालय एवं ४५ देवता ऊर्जा क्षेत्र मार्गदर्शन"
        : "45-Devta energy mapping for homes, offices & factories",
      href: "/vastu",
      icon: Compass,
    },
    {
      label: isHi ? "प्रमाणित रत्न" : "Natural Vedic Gemstones",
      desc: isHi
        ? "लग्न अनुसार अभिमंत्रित एवं प्रमाणित रत्न मार्गदर्शन"
        : "Guide to lab-certified planetary gemstones energized by mantra",
      href: "/gemstones",
      icon: Gem,
    },
  ];

  const isHoroscopeActive =
    pathname?.includes("/horoscope") ||
    pathname?.startsWith("/zodiac-signs") ||
    pathname === "/numerology-calculator";

  const isKundliActive =
    pathname?.startsWith("/kundli") ||
    pathname === "/know-your-rashi" ||
    pathname === "/love-calculator" ||
    pathname === "/flames-calculator";

  const isPanchangActive =
    pathname?.includes("/panchang") || pathname?.startsWith("/festivals");

  const isServicesActive = pathname?.startsWith("/services");
  const isCorporateVastuPage = Boolean(
    pathname?.startsWith("/corporate-industrial-vastu-consultancy")
  );
  const isAboutActive = pathname === "/about" || pathname === "/about-us";
  const isContactActive = pathname === "/contact" || pathname === "/contact-us";

  const isContentActive =
    pathname?.startsWith("/blog") ||
    pathname?.startsWith("/reels") ||
    pathname?.startsWith("/vastu") ||
    pathname?.startsWith("/gemstones");

  const renderDesktopDropdown = (
    key: Exclude<DropdownKey, null>,
    label: string,
    isActive: boolean,
    items: {
      label: string;
      desc: string;
      href: string;
      icon: React.ComponentType<{ className?: string }>;
    }[],
    isSecondary = false
  ) => {
    const isOpen = openDropdown === key;
    return (
      <div
        className="relative"
        onMouseEnter={() => setOpenDropdown(key)}
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <button
          type="button"
          onClick={() => setOpenDropdown(isOpen ? null : key)}
          aria-expanded={isOpen}
          className={`flex items-center gap-0.5 xl:gap-1 py-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
            isSecondary ? "text-xs 2xl:text-[13px]" : "text-xs 2xl:text-[13px]"
          } ${
            isActive || isOpen
              ? "border-[#7B2D26] font-semibold text-[#7B2D26]"
              : isSecondary
              ? "border-transparent font-normal text-[#6E5545] hover:text-[#7B2D26]"
              : "border-transparent font-medium text-[#4A3525] hover:text-[#7B2D26]"
          }`}
        >
          <span>{label}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[#7B2D26]" : "text-[#8C7565]"
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute left-0 top-full pt-2.5 w-80 z-50">
            <div className="rounded-2xl border border-[#E8D8C3] border-t-2 border-t-[#E8A33D] bg-[#FFFDF9] p-2 shadow-[0_14px_34px_rgba(59,42,30,0.14)] ring-1 ring-[#7B2D26]/5">
              {items.map((item) => {
                const Icon = item.icon;
                const itemActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors group ${
                      itemActive ? "bg-[#FBF3E7]" : "hover:bg-[#FBF3E7]"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        itemActive
                          ? "bg-[#7B2D26] text-[#FBF3E7] border-[#7B2D26]"
                          : "bg-[#FBF3E7] text-[#7B2D26] border-[#E8D8C3] group-hover:bg-[#7B2D26] group-hover:text-[#FBF3E7] group-hover:border-[#7B2D26]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#3B2A1E] group-hover:text-[#7B2D26] transition-colors">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-[#6E5545] leading-snug mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header
        ref={navRef}
        className="sticky top-0 z-40 border-b border-[#E8D8C3] bg-[#FFFDF9]/95 backdrop-blur-md shadow-[0_2px_10px_rgba(59,42,30,0.05)]"
      >
        {/* Slim Offer-Only Utility Strip (Hidden on Corporate & Industrial Vastu page) */}
        {!isCorporateVastuPage && (
        <div className="bg-[#7B2D26] px-3 py-1 text-center text-[10px] sm:text-[11px] font-medium text-[#FBF3E7]">
          <Link
            href="/consult"
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 hover:underline max-w-full"
          >
            <span className="font-bold text-[#E8A33D] shrink-0">
              {isEligibleForDiscount
                ? (isHi
                  ? "विशेष छूट • वास्तविक ₹2,100 ➔ अब मात्र ₹1,051/- (50% छूट)"
                  : "Special Offer • Regular ₹2,100 ➔ Now Flat ₹1,051/- (50% Off)")
                : (isHi
                  ? "वैदिक ज्योतिष परामर्श • आचार्य नीरज कुमार के साथ 1-on-1 अपॉइंटमेंट (फ्लैट ₹2,100)"
                  : "Vedic Astrology Consultation • Direct 1-on-1 Guidance with Acharya Niraj Kumar (Flat ₹2,100)")}
            </span>
            <span className="truncate">
              {isHi
                ? "(कॅरियर, विवाह, स्वास्थ्य व संपूर्ण कुण्डली मार्गदर्शन)"
                : "(Flat Fee 1-on-1 Session • Career, Wealth & Relationship Guidance)"}
            </span>
            <span className="font-bold text-[#E8A33D] shrink-0">&rarr;</span>
          </Link>
        </div>
        )}

        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-2.5 sm:px-4 lg:px-6 2xl:px-8 py-2.5 sm:py-3 gap-2 sm:gap-3 2xl:gap-4">
          {/* 1. Left: Brand Identity + Single Compact "Online" Indicator (Shown Once) */}
          <div className="flex items-center shrink-0 min-w-0">
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <img
                src={isCorporateVastuPage ? "/images/corporate/logo-nav.png" : "/images/logo.png"}
                alt="Aapka Astro - Aligning Your Destiny"
                width={isCorporateVastuPage ? 92 : undefined}
                height={isCorporateVastuPage ? 120 : undefined}
                className="h-8 sm:h-10 w-auto max-w-[140px] sm:max-w-[170px] object-contain shrink-0 group-hover:scale-[1.02] transition-transform"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                {/* Single Compact Online Indicator (Pulsing Dot + "Online" Text — Not Repeated Elsewhere) */}
                <span
                  className={`inline-flex w-fit items-center gap-1 rounded-full px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold border leading-none ${
                    status === "AVAILABLE"
                      ? "bg-[#6B8E5A]/12 border-[#6B8E5A]/40 text-[#2A4720]"
                      : status === "BUSY"
                      ? "bg-[#E8A33D]/15 border-[#E8A33D]/40 text-[#7B2D26]"
                      : "bg-[#E8D8C3]/50 border-[#E8D8C3] text-[#6E5545]"
                  }`}
                  title={
                    status === "AVAILABLE"
                      ? "Niraj Kumar is currently online"
                      : status === "BUSY"
                      ? "Niraj Kumar is currently in a consultation"
                      : "Niraj Kumar is currently offline"
                  }
                >
                  <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                    {status !== "OFFLINE" && (
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                          status === "AVAILABLE" ? "bg-[#6B8E5A]" : "bg-[#E8A33D]"
                        }`}
                      />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 ${
                        status === "AVAILABLE"
                          ? "bg-[#6B8E5A]"
                          : status === "BUSY"
                          ? "bg-[#E8A33D]"
                          : "bg-[#8C7565]"
                      }`}
                    />
                  </span>
                  <span className="whitespace-nowrap">
                    {status === "AVAILABLE"
                      ? isHi
                        ? "ऑनलाइन"
                        : "Online"
                      : status === "BUSY"
                      ? isHi
                        ? "परामर्श में"
                        : "In Session"
                      : isHi
                      ? "ऑफलाइन"
                      : "Offline"}
                  </span>
                </span>
                <div className="hidden sm:block max-w-[145px] min-[1400px]:max-w-none text-[10px] min-[1400px]:text-[11px] text-[#6E5545] font-medium tracking-wide truncate">
                  {isHi ? "नीरज कुमार • ज्योतिष आचार्य एवं वास्तु" : "Niraj Kumar • Jyotish Acharya & Vastu"}
                </div>
              </div>
            </Link>
          </div>

          {/* 2. Center: Primary Top-Level Navigation Items (Collapsed into Hamburger below xl/1280px) */}
          <nav
            aria-label="Main Navigation"
            className={`hidden xl:flex items-center shrink-0 ${
              isHi
                ? "gap-3 min-[1340px]:gap-4 min-[1440px]:gap-5"
                : "gap-2.5 min-[1360px]:gap-3.5 min-[1440px]:gap-4 2xl:gap-4"
            }`}
          >
            {/* First Item: Corporate Vastu */}
            <Link
              href="/corporate-industrial-vastu-consultancy"
              data-testid="desktop-nav-corporate-vastu"
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] 2xl:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isCorporateVastuPage
                  ? "border-[#0B1B32] bg-[#0B1B32] text-[#FAF8F4]"
                  : "border-[#C5A059]/80 bg-[#0B1B32]/5 text-[#0B1B32] hover:bg-[#0B1B32] hover:text-[#FAF8F4] hover:border-[#0B1B32]"
              }`}
            >
              Corporate Vastu
            </Link>

            {/* Group 1: Horoscope (Dropdown) */}
            {renderDesktopDropdown(
              "horoscope",
              isHi ? "राशिफल" : "Horoscope",
              Boolean(isHoroscopeActive),
              horoscopeItems
            )}

            {/* Group 2: Kundli & Matching (Dropdown) */}
            {renderDesktopDropdown(
              "kundli",
              isHi ? "कुंडली एवं मिलान" : "Kundli & Matching",
              Boolean(isKundliActive),
              kundliMatchingItems
            )}

            {/* Group 3: Panchang & Festivals (Dropdown) */}
            {renderDesktopDropdown(
              "panchang",
              isHi ? "पंचांग एवं पर्व" : "Panchang & Festivals",
              Boolean(isPanchangActive),
              panchangFestivalItems
            )}

            {/* Group 4: Services (Direct Link) */}
            <Link
              href="/services"
              className={`text-xs 2xl:text-[13px] py-1.5 border-b-2 transition-colors whitespace-nowrap ${
                isServicesActive
                  ? "border-[#7B2D26] font-semibold text-[#7B2D26]"
                  : "border-transparent font-medium text-[#4A3525] hover:text-[#7B2D26]"
              }`}
            >
              {isHi ? "सेवाएँ" : "Services"}
            </Link>

            {/* Direct Link: About Us */}
            <Link
              href="/about"
              className={`text-xs 2xl:text-[13px] py-1.5 border-b-2 transition-colors whitespace-nowrap ${
                isAboutActive
                  ? "border-[#7B2D26] font-semibold text-[#7B2D26]"
                  : "border-transparent font-medium text-[#4A3525] hover:text-[#7B2D26]"
              }`}
            >
              {isHi ? "परिचय" : "About Us"}
            </Link>

            {/* Direct Link: Contact Us */}
            <Link
              href="/contact"
              className={`text-xs 2xl:text-[13px] py-1.5 border-b-2 transition-colors whitespace-nowrap ${
                isContactActive
                  ? "border-[#7B2D26] font-semibold text-[#7B2D26]"
                  : "border-transparent font-medium text-[#4A3525] hover:text-[#7B2D26]"
              }`}
            >
              {isHi ? "संपर्क" : "Contact Us"}
            </Link>

            {/* Subtle vertical divider before lightweight Content dropdown */}
            <span className="h-3.5 w-px bg-[#E8D8C3] mx-0.5 shrink-0" aria-hidden="true" />

            {/* Group 5: Content (Collapsed Blog, Reels, Vastu & Gemstones — Lightweight Secondary Dropdown) */}
            {renderDesktopDropdown(
              "content",
              isHi ? "लेख एवं रील्स" : "Content",
              Boolean(isContentActive),
              contentItems,
              true
            )}
          </nav>

          {/* 3. Right Cluster: Small Pill हिंदी Toggle + Account Controls + Always-Visible Consult CTA + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* हिंदी Language Toggle — Small, Clearly-Styled Pill Positioned Consistently Before Account Controls */}
            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              className="inline-flex items-center gap-1 rounded-full border border-[#E8D8C3] bg-[#FBF3E7] hover:bg-[#F5E6D0] hover:border-[#C1662F]/50 px-1.5 sm:px-2.5 py-1 text-[10px] sm:text-xs font-bold text-[#7B2D26] transition-colors cursor-pointer whitespace-nowrap"
              title="Switch Language (English / हिन्दी)"
            >
              <Globe className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#C1662F] shrink-0" />
              <span className="font-hindi leading-none">
                {language === "en" ? "हिन्दी" : "EN"}
              </span>
            </button>

            {/* STRICT AUTH STATE (Positioned right after Language Pill, before Consult CTA) */}
            {isAuthenticatedUser ? (
              <div className="hidden sm:flex items-center gap-2.5">
                {serverNavState.hasAdminAccess && serverNavState.adminUrl && (
                  <Link
                    href={serverNavState.adminUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8A33D]/25 border border-[#E8A33D] px-2.5 py-1 text-xs font-bold text-[#7B2D26] hover:bg-[#E8A33D]/40 transition-all shadow-xs"
                    title={serverNavState.isOwner ? "Owner Verification Queue & Admin Desk" : "Staff Portal Desk"}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#C1662F]" />
                    <span>{serverNavState.label || "Admin Panel"}</span>
                  </Link>
                )}

                <Link
                  href="/account/consult"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A4332] hover:text-[#7B2D26] transition-colors"
                  title="Your Consultations & Bookings"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#C1662F]" />
                  <span>{isHi ? "मेरी बुकिंग्स" : "My Bookings"}</span>
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    href="/account"
                    className="hidden 2xl:inline text-xs font-medium text-[#5A4332] hover:text-[#7B2D26] transition-colors whitespace-nowrap"
                  >
                    {isHi ? "मेरा खाता" : t("nav_my_account")}
                  </Link>
                  <UserButton
                    appearance={{
                      elements: {
                        avatarBox: "h-7 w-7 rounded-full border border-[#E8D8C3]",
                      },
                    }}
                  />
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex items-center px-1.5 py-1 text-xs font-medium text-[#5A4332] hover:text-[#7B2D26] transition-colors whitespace-nowrap"
              >
                {isHi ? "लॉग इन" : t("nav_sign_in")}
              </Link>
            )}

            {/* CONSULT — Always Visible in Both Desktop and Collapsed Mobile State (No ₹ price on Corporate Vastu page) */}
            {isCorporateVastuPage ? (
              <a
                href="#corporate-enquiry-form"
                data-testid="primary-consult-cta"
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B1B32] hover:bg-[#162E52] text-[#FAF8F4] border border-[#C5A059] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">Enquire</span>
                <span className="hidden sm:inline">Schedule Consultation</span>
              </a>
            ) : status !== "OFFLINE" ? (
              <Link
                href="/consult"
                data-testid="primary-consult-cta"
                className="inline-flex items-center gap-1 sm:gap-1.5 2xl:gap-2 rounded-xl bg-[#7B2D26] hover:bg-[#5E201A] text-[#FFFDF9] border-2 border-[#E8A33D] px-2 sm:px-3 2xl:px-3.5 py-1.5 sm:py-2 text-xs 2xl:text-[13px] font-extrabold tracking-wide shadow-[0_4px_14px_rgba(123,45,38,0.28)] hover:shadow-[0_6px_18px_rgba(123,45,38,0.38)] transition-all whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5 2xl:h-4 2xl:w-4 text-[#E8A33D] shrink-0" />
                {isEligibleForDiscount ? (
                  <>
                    <span className="sm:hidden">
                      <span className="line-through text-red-200/90 mr-0.5 text-[10px]">₹2,100</span>
                      <span>₹1,051</span>
                    </span>
                    <span className="hidden sm:inline">
                      {isHi ? (
                        "परामर्श "
                      ) : (
                        <>
                          <span className="hidden min-[1400px]:inline">Book Consultation </span>
                          <span className="min-[1400px]:hidden">Consult </span>
                        </>
                      )}
                      <span className="line-through text-red-200 font-bold decoration-red-300 mr-1">₹2,100</span>
                      <span className="text-[#FFE29A]">➔ ₹1,051</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">
                      <span>₹2,100</span>
                    </span>
                    <span className="hidden sm:inline">
                      {isHi ? "परामर्श बुक करें • ₹2,100" : "Book Consultation • ₹2,100"}
                    </span>
                  </>
                )}
              </Link>
            ) : (
              <button
                type="button"
                data-testid="primary-consult-cta"
                onClick={() => setCallbackModalOpen(true)}
                className="inline-flex items-center gap-1 sm:gap-1.5 2xl:gap-2 rounded-xl bg-[#7B2D26] hover:bg-[#5E201A] text-[#FFFDF9] border-2 border-[#E8A33D] px-2 sm:px-3 2xl:px-3.5 py-1.5 sm:py-2 text-xs 2xl:text-[13px] font-extrabold tracking-wide shadow-[0_4px_14px_rgba(123,45,38,0.28)] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5 2xl:h-4 2xl:w-4 text-[#E8A33D] shrink-0" />
                {isEligibleForDiscount ? (
                  <>
                    <span className="sm:hidden">
                      <span className="line-through text-red-200/90 mr-0.5 text-[10px]">₹2,100</span>
                      <span>₹1,051</span>
                    </span>
                    <span className="hidden sm:inline">
                      {isHi ? (
                        "परामर्श "
                      ) : (
                        <>
                          <span className="hidden min-[1400px]:inline">Book Consultation </span>
                          <span className="min-[1400px]:hidden">Consult </span>
                        </>
                      )}
                      <span className="line-through text-red-200 font-bold decoration-red-300 mr-1">₹2,100</span>
                      <span className="text-[#FFE29A]">➔ ₹1,051</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">
                      <span>₹2,100</span>
                    </span>
                    <span className="hidden sm:inline">
                      {isHi ? "परामर्श बुक करें • ₹2,100" : "Book Consultation • ₹2,100"}
                    </span>
                  </>
                )}
              </button>
            )}

            {/* Mobile/Tablet Hamburger Toggle (< 1280px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] text-[#3B2A1E] xl:hidden hover:bg-[#E8D8C3] transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Menu Drawer — Preserves Exact Grouped Structure with Tap-to-Expand Sections */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E8D8C3] bg-[#FFFDF9] px-4 py-4 xl:hidden max-h-[82vh] overflow-y-auto space-y-2.5 shadow-xl">
            {/* First Item — Corporate Vastu */}
            <Link
              href="/corporate-industrial-vastu-consultancy"
              data-testid="mobile-nav-corporate-vastu"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-xs font-bold transition-colors ${
                isCorporateVastuPage
                  ? "border-[#0B1B32] bg-[#0B1B32] text-[#FAF8F4]"
                  : "border-[#C5A059]/70 bg-[#0B1B32] text-[#FAF8F4] hover:bg-[#162E52]"
              }`}
            >
              <span className="whitespace-nowrap">Corporate Vastu</span>
              <span className="text-[#C5A059]">&rarr;</span>
            </Link>

            {/* Expandable Dropdown Groups (1: Horoscope, 2: Kundli & Matching, 3: Panchang & Festivals) */}
            {(
              [
                {
                  key: "horoscope" as const,
                  title: isHi ? "राशिफल" : "Horoscope",
                  items: horoscopeItems,
                },
                {
                  key: "kundli" as const,
                  title: isHi ? "कुंडली एवं मिलान" : "Kundli & Matching",
                  items: kundliMatchingItems,
                },
                {
                  key: "panchang" as const,
                  title: isHi ? "पंचांग एवं पर्व" : "Panchang & Festivals",
                  items: panchangFestivalItems,
                },
              ]
            ).map((group) => {
              const expanded = mobileAccordion === group.key;
              return (
                <div
                  key={group.key}
                  className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/55 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setMobileAccordion(expanded ? null : group.key)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left text-xs font-bold text-[#3B2A1E] hover:bg-[#FBF3E7] cursor-pointer"
                  >
                    <span>{group.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#7B2D26] transition-transform duration-150 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="border-t border-[#E8D8C3] bg-[#FFFDF9] p-2 space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-start gap-2.5 rounded-lg p-2 hover:bg-[#FBF3E7]"
                          >
                            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#FBF3E7] border border-[#E8D8C3] text-[#7B2D26]">
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#3B2A1E]">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-[#6E5545] leading-snug">
                                {item.desc}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Group 4: Direct Link — Services */}
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/55 px-3.5 py-3 text-xs font-bold text-[#3B2A1E] hover:bg-[#FBF3E7]"
            >
              <span>{isHi ? "वैदिक सेवाएँ एवं पूजा" : "Services (Puja, Vastu & Remedies)"}</span>
              <span className="text-[#7B2D26] font-bold">&rarr;</span>
            </Link>

            {/* Direct Link — About Us */}
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-xs font-bold transition-colors ${
                isAboutActive
                  ? "border-[#7B2D26] bg-[#7B2D26]/10 text-[#7B2D26]"
                  : "border-[#E8D8C3] bg-[#FBF3E7]/55 text-[#3B2A1E] hover:bg-[#FBF3E7]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#FFFDF9] border border-[#E8D8C3] text-[#7B2D26]">
                  <Award className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div>{isHi ? "परिचय" : "About Us"}</div>
                  <div className="text-[10px] text-[#6E5545] font-normal">
                    {isHi ? "प्रमाणपत्र, अनुभव एवं परिचय" : "Verified Credentials & Bio"}
                  </div>
                </div>
              </div>
              <span className="text-[#7B2D26] font-bold">&rarr;</span>
            </Link>

            {/* Direct Link — Contact Us */}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-xs font-bold transition-colors ${
                isContactActive
                  ? "border-[#7B2D26] bg-[#7B2D26]/10 text-[#7B2D26]"
                  : "border-[#E8D8C3] bg-[#FBF3E7]/55 text-[#3B2A1E] hover:bg-[#FBF3E7]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#FFFDF9] border border-[#E8D8C3] text-[#7B2D26]">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div>{isHi ? "संपर्क करें" : "Contact Us"}</div>
                  <div className="text-[10px] text-[#6E5545] font-normal">
                    {isHi ? "नोएडा कार्यालय एवं हेल्पलाइन" : "Noida Office & Direct Helpline"}
                  </div>
                </div>
              </div>
              <span className="text-[#7B2D26] font-bold">&rarr;</span>
            </Link>

            {/* Group 5: Secondary Expandable Section — Content (Blog & Reels) */}
            {(() => {
              const expanded = mobileAccordion === "content";
              return (
                <div className="rounded-xl border border-[#E8D8C3]/80 bg-[#FFFDF9] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setMobileAccordion(expanded ? null : "content")}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#6E5545] hover:bg-[#FBF3E7]/50 cursor-pointer"
                  >
                    <span>{isHi ? "लेख एवं रील्स" : "Content (Blog, Reels & Guides)"}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#8C7565] transition-transform duration-150 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="border-t border-[#E8D8C3] bg-[#FFFDF9] p-2 space-y-1">
                      {contentItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-start gap-2.5 rounded-lg p-2 hover:bg-[#FBF3E7]"
                          >
                            <Icon className="h-4 w-4 text-[#7B2D26] mt-0.5 shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-[#3B2A1E]">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-[#6E5545]">
                                {item.desc}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Trust & Legal Quick Links Row */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-2 pb-1 text-[11px] text-[#6E5545]">
              <Link
                href="/terms"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#7B2D26] underline underline-offset-2 font-medium"
              >
                {isHi ? "नियम एवं शर्तें" : "Terms of Service"}
              </Link>
              <span>&bull;</span>
              <Link
                href="/privacy-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#7B2D26] underline underline-offset-2 font-medium"
              >
                {isHi ? "गोपनीयता नीति" : "Privacy Policy"}
              </Link>
              <span>&bull;</span>
              <Link
                href="/refund-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#7B2D26]"
              >
                {isHi ? "रिफंड नीति" : "Refund Policy"}
              </Link>
              <span>&bull;</span>
              <Link
                href="/pricing-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#7B2D26]"
              >
                {isHi ? "मूल्य निर्धारण" : "Pricing Policy"}
              </Link>
            </div>

            {/* Mobile Auth Footer (Strict Guest vs. Signed-In Separation) */}
            <div className="border-t border-[#E8D8C3] pt-3 space-y-2">
              {serverNavState.hasAdminAccess && serverNavState.adminUrl && (
                <Link
                  href={serverNavState.adminUrl}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-[#E8A33D]/25 border border-[#E8A33D] p-2.5 text-xs font-bold text-[#7B2D26]"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#C1662F]" />
                    <span>{serverNavState.label || "Admin Panel"}</span>
                  </div>
                  <span className="text-[10px] bg-[#7B2D26] text-white px-2 py-0.5 rounded-full font-bold">
                    {serverNavState.isOwner ? "Desk" : "Staff"}
                  </span>
                </Link>
              )}
              {isAuthenticatedUser ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UserButton />
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs font-bold text-[#3B2A1E]"
                    >
                      {isHi ? "मेरा खाता" : t("nav_my_account")}
                    </Link>
                  </div>
                  <Link
                    href="/account/consult"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E8D8C3] bg-[#FBF3E7] px-3 py-1.5 text-xs font-bold text-[#7B2D26]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#C1662F]" />
                    <span>{isHi ? "मेरी बुकिंग्स" : "My Bookings"}</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-lg border border-[#7B2D26] px-3 py-2 text-xs font-bold text-[#7B2D26]"
                  >
                    {isHi ? "लॉग इन" : t("nav_sign_in")}
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center rounded-lg bg-[#7B2D26] px-3 py-2 text-xs font-bold text-[#FBF3E7]"
                  >
                    {isHi ? "खाता बनाएँ" : "Sign Up"}
                  </Link>
                </div>
              )}

              {isAstrologer && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 flex items-center gap-2 rounded-lg border border-[#7B2D26]/20 bg-[#7B2D26]/10 px-3 py-2 text-xs font-bold text-[#7B2D26]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Operator Cockpit</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Callback / Notify Me Modal */}
      <CallbackRequestModal
        isOpen={callbackModalOpen}
        onClose={() => setCallbackModalOpen(false)}
        astrologerStatus={status}
      />
    </>
  );
};
