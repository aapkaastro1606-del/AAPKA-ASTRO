"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Moon,
  Sun,
  Compass,
  Sparkles,
  AlertTriangle,
  AlertCircle,
  Clock,
  Calendar,
  User,
  Phone,
  Mail,
  ShieldCheck,
  PhoneCall,
  ArrowRight,
  Globe,
  RefreshCw,
  Info,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LocationAutocomplete } from "@/components/kundli/LocationAutocomplete";
import { LocationResult } from "@/lib/services/locationService";
import { RashiCalculationResult } from "@/lib/astrology/rashiCalculator";
import { KundliLeadService } from "@/lib/services/kundliLeadService";
import { trackRashiGenerated } from "@/lib/analytics/trackEvent";
import { DiyaIcon } from "@/components/ui/DiyaIcon";
import { MandalaDivider } from "@/components/ui/MandalaDivider";

export default function KnowYourRashiClient() {
  const { language, setLanguage } = useLanguage();
  const isHi = language === "hi";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [placeQuery, setPlaceQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<LocationResult | null>(null);
  const [placeSearchError, setPlaceSearchError] = useState<string | null>(null);
  const [consentGiven, setConsentGiven] = useState(false);

  // Anti-spam fields
  const [honeypot, setHoneypot] = useState("");
  const [formRenderedAt] = useState<number>(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [result, setResult] = useState<RashiCalculationResult | null>(null);
  const [leadSaveWarning, setLeadSaveWarning] = useState<string | null>(null);
  const [maxDate, setMaxDate] = useState<string>("2026-12-31");

  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    setMaxDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const consentText = isHi
    ? KundliLeadService.RASHI_CONSENT_TEXT_HI
    : KundliLeadService.RASHI_CONSENT_TEXT_EN;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setPlaceError(null);
    setLeadSaveWarning(null);

    // 1. Validate name
    if (name.trim().length < 2) {
      setErrorMessage(
        isHi
          ? "कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।"
          : "Please enter your full name (at least 2 characters)."
      );
      return;
    }

    // 2. Validate phone
    const digitsOnly = phone.replace(/[^\d]/g, "");
    if (digitsOnly.length < 10) {
      setErrorMessage(
        isHi
          ? "कृपया कम से कम 10 अंकों का मान्य फ़ोन या WhatsApp नंबर दर्ज करें।"
          : "Please enter a valid phone or WhatsApp number with at least 10 digits."
      );
      return;
    }

    // 3. Validate email (optional)
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage(
        isHi ? "कृपया मान्य ईमेल पता दर्ज करें।" : "Please enter a valid email address."
      );
      return;
    }

    // 4. Validate birth date
    if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setErrorMessage(
        isHi ? "कृपया अपनी जन्म तिथि चुनें।" : "Please enter a valid date of birth."
      );
      return;
    }
    const birthYear = parseInt(birthDate.split("-")[0], 10);
    if (birthYear < 1900) {
      setErrorMessage(
        isHi
          ? "जन्म वर्ष 1900 या उसके बाद का होना चाहिए।"
          : "Birth year must be 1900 or later."
      );
      return;
    }
    if (birthDate > maxDate) {
      setErrorMessage(
        isHi
          ? "जन्म तिथि भविष्य की नहीं हो सकती।"
          : "Date of birth cannot be in the future."
      );
      return;
    }

    // 5. Validate birth time unless timeUnknown
    if (!timeUnknown && !birthTime) {
      setErrorMessage(
        isHi
          ? "कृपया जन्म समय दर्ज करें या \"मुझे अपना जन्म समय नहीं पता\" विकल्प चुनें।"
          : "Please enter your birth time, or tick \"I don't know my birth time\"."
      );
      return;
    }

    // 6. Validate place picked from search results
    if (!selectedLocation) {
      const msg = isHi
        ? "कृपया खोज सूची में से अपना जन्म स्थान चुनें — केवल टाइप किया गया नाम स्वीकार नहीं है।"
        : "Please select your birth place from the search dropdown results (free text alone cannot resolve coordinates).";
      setPlaceError(msg);
      setErrorMessage(msg);
      return;
    }

    // 7. Validate unticked consent box
    if (!consentGiven) {
      setErrorMessage(
        isHi
          ? "कृपया सहमति बॉक्स चुनें (परामर्श हेतु संपर्क की सहमति, किसी भी समय वापसी का अधिकार, और 18+ आयु की पुष्टि)।"
          : "Please tick the consent box (confirming you are 18+, agree to be contacted about consultations, and can withdraw at any time)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/rashi/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          birthDate,
          birthTime: timeUnknown ? null : birthTime,
          timeUnknown,
          birthPlace: selectedLocation.displayName,
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
          timezoneId: selectedLocation.timezoneId,
          consentGiven: true,
          consentText,
          consentVersion: KundliLeadService.RASHI_CONSENT_VERSION,
          language,
          website_hp: honeypot,
          formRenderedAt,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data || !data.success || !data.result) {
        // NEVER show a default or fallback sign on failure
        setResult(null);
        const msg =
          isHi && data?.messageHi
            ? data.messageHi
            : data?.message ||
              (isHi
                ? "गणना पूरी नहीं हो सकी। कृपया अपने विवरण जाँचें और पुनः प्रयास करें।"
                : "Could not complete the calculation. Please check your details and try again.");
        setErrorMessage(msg);
        return;
      }

      setResult(data.result);

      if (data.leadSaved === false && (data.leadError || data.leadErrorHi)) {
        setLeadSaveWarning(isHi ? data.leadErrorHi || data.leadError : data.leadError);
      }

      // Consent-gated, zero-PII analytics event
      trackRashiGenerated({
        timeUnknown: data.result.inputs.timeUnknown,
        hasLagna: Boolean(data.result.lagna),
        rashiUncertain: data.result.rashi.uncertain,
        hasBoundaryWarning: data.result.boundaryWarnings.length > 0,
        language,
      });

      // Move focus politely to result section on mobile/keyboard
      setTimeout(() => {
        const el = document.getElementById("rashi-result-heading");
        if (el) {
          el.focus({ preventScroll: false });
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } catch {
      setResult(null);
      setErrorMessage(
        isHi
          ? "नेटवर्क त्रुटि के कारण गणना पूरी नहीं हो सकी। कृपया पुनः प्रयास करें।"
          : "A network error occurred while calculating your signs. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div lang={isHi ? "hi" : "en"} className="bg-[#FBF3E7] min-h-screen text-[#3B2A1E] py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Top Breadcrumb + Inline Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[#6E5545]">
            <Link href="/" className="hover:text-[#7B2D26] hover:underline focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/40 rounded">
              {isHi ? "मुख्य पृष्ठ" : "Home"}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-[#7B2D26]">
              {isHi ? "अपनी राशि जानें" : "Know Your Rashi"}
            </span>
          </nav>

          <div
            role="group"
            aria-label={isHi ? "भाषा चुनें" : "Select language"}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8D8C3] bg-[#FFFDF9] p-0.5 text-xs font-bold shadow-xs"
          >
            <Globe className="h-3.5 w-3.5 text-[#C1662F] ml-2" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={!isHi}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/40 ${
                !isHi ? "bg-[#7B2D26] text-white" : "text-[#6E5545] hover:text-[#7B2D26]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              aria-pressed={isHi}
              className={`rounded-full px-3 py-1 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/40 ${
                isHi ? "bg-[#7B2D26] text-white" : "text-[#6E5545] hover:text-[#7B2D26]"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {/* Hero Heading */}
        <header className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8A33D]/50 bg-[#FFFDF9] px-3.5 py-1 text-[11px] sm:text-xs font-bold text-[#7B2D26] uppercase tracking-wider font-temple">
            <DiyaIcon size={14} />
            <span>
              {isHi
                ? "वास्तविक खगोलीय गणना • लाहिड़ी अयनांश"
                : "Astronomical Ephemeris • Lahiri Ayanamsa"}
            </span>
          </div>

          <h1 className="font-temple text-2xl sm:text-4xl lg:text-5xl font-bold text-[#7B2D26] leading-tight">
            {isHi
              ? "अपनी वैदिक राशि, नक्षत्र और पाश्चात्य सूर्य राशि जानें"
              : "Know Your Rashi, Nakshatra & Western Sun Sign"}
          </h1>

          <p className="text-xs sm:text-sm text-[#6E5545] leading-relaxed max-w-2xl mx-auto">
            {isHi
              ? "हमारी जन्म कुंडली निर्माण पद्धति वाले ही खगोलीय इंजन (लाहिड़ी अयनांश) द्वारा वास्तविक चन्द्रमा और सूर्य स्थितियों की गणना — बिना किसी अनुमान या निश्चित तारीख़ तालिका के।"
              : "Computed from the actual positions of the Moon and Sun at your birth using the exact same astronomical engine and Lahiri ayanamsa as our Janam Kundli generator — no guesses and no fixed date ranges."}
          </p>

          <MandalaDivider className="mx-auto my-3 max-w-xs" />
        </header>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Birth Details Form */}
          <section
            aria-labelledby="rashi-form-title"
            className="lg:col-span-5 rounded-3xl border-2 border-[#E8D8C3] bg-[#FFFDF9] p-5 sm:p-7 shadow-sm"
          >
            <h2
              id="rashi-form-title"
              className="font-temple text-lg sm:text-xl font-bold text-[#7B2D26] flex items-center gap-2 border-b border-[#E8D8C3] pb-3.5 mb-5"
            >
              <Sparkles className="h-5 w-5 text-[#E8A33D]" aria-hidden="true" />
              <span>{isHi ? "जन्म विवरण दर्ज करें" : "Enter Your Birth Details"}</span>
            </h2>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-[#FDF2F0] border border-[#E0A899] text-[#7B2D26] text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="h-4 w-4 text-[#C1662F] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-semibold leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Anti-spam honeypot field (hidden from human visitors) */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="rashi-website-hp">Website</label>
                <input
                  id="rashi-website-hp"
                  name="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Name */}
              <div>
                <label
                  htmlFor="rashi-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#3B2A1E] mb-1.5"
                >
                  {isHi ? "पूरा नाम *" : "Full Name *"}
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none h-4 w-4 text-[#6E5545] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="rashi-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isHi ? "उदा. रोहन शर्मा" : "e.g. Rohan Sharma"}
                    className="w-full rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/20"
                  />
                </div>
              </div>

              {/* Phone / WhatsApp */}
              <div>
                <label
                  htmlFor="rashi-phone"
                  className="block text-xs font-bold uppercase tracking-wider text-[#3B2A1E] mb-1.5"
                >
                  {isHi ? "फ़ोन / WhatsApp नंबर *" : "Phone or WhatsApp Number *"}
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none h-4 w-4 text-[#6E5545] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="rashi-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isHi ? "उदा. +91 98765 43210" : "e.g. +91 98765 43210"}
                    className="w-full rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/20"
                  />
                </div>
              </div>

              {/* Email (optional) */}
              <div>
                <label
                  htmlFor="rashi-email"
                  className="block text-xs font-bold uppercase tracking-wider text-[#3B2A1E] mb-1.5"
                >
                  {isHi ? "ईमेल (वैकल्पिक)" : "Email (Optional)"}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none h-4 w-4 text-[#6E5545] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="rashi-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isHi ? "उदा. rohan@example.com" : "e.g. rohan@example.com"}
                    className="w-full rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/20"
                  />
                </div>
              </div>

              {/* DOB + TOB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="rashi-dob"
                    className="block text-xs font-bold uppercase tracking-wider text-[#3B2A1E] mb-1.5"
                  >
                    {isHi ? "जन्म तिथि *" : "Date of Birth *"}
                  </label>
                  <div className="relative">
                    <Calendar
                      className="pointer-events-none h-4 w-4 text-[#6E5545] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="rashi-dob"
                      name="birthDate"
                      type="date"
                      required
                      min="1900-01-01"
                      max={maxDate}
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] pl-10 pr-2.5 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rashi-tob"
                    className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${
                      timeUnknown ? "text-[#6E5545]/60" : "text-[#3B2A1E]"
                    }`}
                  >
                    {isHi ? "जन्म समय" : "Time of Birth"}
                    {!timeUnknown && " *"}
                  </label>
                  <div className="relative">
                    <Clock
                      className="pointer-events-none h-4 w-4 text-[#6E5545] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="rashi-tob"
                      name="birthTime"
                      type="time"
                      required={!timeUnknown}
                      disabled={timeUnknown}
                      value={timeUnknown ? "" : birthTime}
                      onChange={(e) => setBirthTime(e.target.value)}
                      className="w-full rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] pl-10 pr-2.5 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Unknown Birth Time Option */}
              <label
                htmlFor="rashi-time-unknown"
                className="flex items-start gap-2.5 rounded-xl border border-[#E8D8C3] bg-[#FAF3EA] p-3 text-xs text-[#3B2A1E] cursor-pointer hover:border-[#C1662F]/50 transition-colors"
              >
                <input
                  id="rashi-time-unknown"
                  name="timeUnknown"
                  type="checkbox"
                  checked={timeUnknown}
                  onChange={(e) => {
                    setTimeUnknown(e.target.checked);
                    if (e.target.checked) setBirthTime("");
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-[#C1662F] text-[#7B2D26] focus:ring-[#7B2D26]"
                />
                <span>
                  <strong className="block font-bold">
                    {isHi ? "मुझे अपना जन्म समय नहीं पता" : "I don't know my birth time"}
                  </strong>
                  <span className="text-[11px] text-[#6E5545]">
                    {isHi
                      ? "हम पूरे दिन की जाँच करेंगे। यदि चन्द्रमा राशि या नक्षत्र बदलेगा तो दोनों दिखाएँगे; लग्न नहीं दिखाया जाएगा।"
                      : "We will check the entire day. If Moon sign or Nakshatra changes, we show both and the change time. Lagna will not be shown."}
                  </span>
                </span>
              </label>

              {/* Place of Birth Autocomplete (must select from dropdown) */}
              <div>
                <LocationAutocomplete
                  id="rashi-place"
                  value={placeQuery}
                  language={language}
                  preferIanaLabel={true}
                  isSelectionConfirmed={Boolean(selectedLocation)}
                  errorText={placeError || placeSearchError}
                  label={isHi ? "जन्म स्थान (सूची से चुनें) *" : "Place of Birth (Choose from List) *"}
                  placeholder={
                    isHi
                      ? "शहर या कस्बा खोजें (जैसे नई दिल्ली, लंदन)..."
                      : "Search city or town (e.g. New Delhi, London)..."
                  }
                  onSelect={(loc) => {
                    setSelectedLocation(loc);
                    setPlaceQuery(loc.displayName);
                    setPlaceError(null);
                  }}
                  onClear={() => {
                    setSelectedLocation(null);
                  }}
                  onSearchError={(err) => setPlaceSearchError(err)}
                />
                <p className="mt-1 text-[10px] text-[#6E5545]">
                  {isHi
                    ? "जन्म तिथि के दिन लागू ऐतिहासिक समय-क्षेत्र व DST नियम (IANA) अपने-आप उपयोग होंगे।"
                    : "Uses the historical IANA timezone and DST rules that applied on your birth date, not today's offset."}
                </p>
              </div>

              {/* Mandatory Unticked Consent Box */}
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/80 p-3.5">
                <label
                  htmlFor="rashi-consent"
                  className="flex items-start gap-2.5 text-[11px] sm:text-xs text-[#3B2A1E] cursor-pointer leading-relaxed"
                >
                  <input
                    id="rashi-consent"
                    name="consentGiven"
                    type="checkbox"
                    required
                    checked={consentGiven}
                    onChange={(e) => setConsentGiven(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#7B2D26] text-[#7B2D26] focus:ring-[#7B2D26]"
                  />
                  <span>
                    {consentText}{" "}
                    <Link
                      href="/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#7B2D26] underline hover:text-[#C1662F]"
                    >
                      {isHi ? "गोपनीयता नीति पढ़ें" : "Read our Privacy Policy"}
                    </Link>
                    .
                  </span>
                </label>
                <div className="mt-2 pl-6 flex items-center gap-1.5 text-[10px] text-[#6E5545]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#6B8E5A] shrink-0" aria-hidden="true" />
                  <span>
                    {isHi
                      ? "हम आपका डेटा कभी बेचते नहीं। सहमति का संस्करण व समय सुरक्षित दर्ज होता है।"
                      : "We never sell your data. Consent text version and timestamp are securely recorded."}
                  </span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#7B2D26] hover:bg-[#64221C] py-3.5 px-4 text-sm font-bold text-[#FFFDF9] shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#7B2D26] focus:ring-offset-2"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>
                      {isHi
                        ? "वास्तविक ग्रह स्थितियों की गणना हो रही है..."
                        : "Computing real planetary positions..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-[#E8A33D]" aria-hidden="true" />
                    <span>{isHi ? "मेरी राशि जानें" : "Know My Rashi"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </section>

          {/* RIGHT: Calculated Results Panel (never shows default/fake sign!) */}
          <section
            aria-live="polite"
            className="lg:col-span-7 space-y-5"
          >
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-[#E8D8C3] bg-[#FFFDF9] p-6 sm:p-10 text-center space-y-4">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBF3E7] border border-[#E8D8C3] flex items-center justify-center text-[#7B2D26]">
                  <Compass className="h-7 w-7 text-[#C1662F]" aria-hidden="true" />
                </div>
                <h2 className="font-temple text-xl sm:text-2xl font-bold text-[#7B2D26]">
                  {isHi
                    ? "आपका खगोलीय परिणाम यहाँ दिखाई देगा"
                    : "Your Astronomical Result Will Appear Here"}
                </h2>
                <p className="text-xs sm:text-sm text-[#6E5545] max-w-lg mx-auto leading-relaxed">
                  {isHi
                    ? "बाएँ फ़ॉर्म में अपना जन्म विवरण भरें और सहमति देकर गणना करें। हम कभी भी कोई डिफ़ॉल्ट या अनुमानित राशि नहीं दिखाते।"
                    : "Enter your birth details on the form and tick consent to compute your signs. We never display a default or guessed sign before your real calculation completes."}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-xl mx-auto pt-2 text-xs">
                  <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/60 p-3">
                    <div className="font-bold text-[#7B2D26] mb-0.5">
                      {isHi ? "1. वैदिक राशि (चन्द्र राशि)" : "1. Vedic Rashi (Moon Sign)"}
                    </div>
                    <p className="text-[11px] text-[#6E5545]">
                      {isHi
                        ? "संस्कृत, हिन्दी व अंग्रेज़ी नाम, लाहिड़ी अयनांश सहित।"
                        : "Sanskrit, Hindi & English names via Lahiri ayanamsa."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/60 p-3">
                    <div className="font-bold text-[#7B2D26] mb-0.5">
                      {isHi ? "2. नक्षत्र व चरण" : "2. Nakshatra & Pada"}
                    </div>
                    <p className="text-[11px] text-[#6E5545]">
                      {isHi
                        ? "असमय परिवर्तन होने पर दोनों नक्षत्र और समय दिखेंगे।"
                        : "Shows both Nakshatras & transition time if unknown time spans a change."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/60 p-3">
                    <div className="font-bold text-[#7B2D26] mb-0.5">
                      {isHi ? "3. लग्न (Ascendant)" : "3. Lagna (Ascendant)"}
                    </div>
                    <p className="text-[11px] text-[#6E5545]">
                      {isHi
                        ? "केवल तब दिखाया जाता है जब सटीक जन्म समय ज्ञात हो।"
                        : "Shown only when exact birth time is known."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7]/60 p-3">
                    <div className="font-bold text-[#3B2A1E] mb-0.5">
                      {isHi ? "4. पाश्चात्य सूर्य राशि (भिन्न पद्धति)" : "4. Western Sun Sign (Different System)"}
                    </div>
                    <p className="text-[11px] text-[#6E5545]">
                      {isHi
                        ? "निश्चित तारीख़ों से नहीं, सूर्य की वास्तविक सायन स्थिति से।"
                        : "Computed from the Sun's actual tropical longitude, not date ranges."}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Optional Lead Save Failure Notice (does NOT alter real astronomical result) */}
                {leadSaveWarning && (
                  <div
                    role="status"
                    className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5"
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong className="font-bold block">
                        {isHi ? "संपर्क सहेजने की सूचना" : "Contact Save Notice"}
                      </strong>
                      <span>{leadSaveWarning}</span>
                    </div>
                  </div>
                )}

                {/* Calculation Basis Summary Bar */}
                <div
                  id="rashi-result-heading"
                  tabIndex={-1}
                  className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-4 text-xs flex flex-wrap items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#7B2D26]/30"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#7B2D26] flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#6B8E5A]" aria-hidden="true" />
                      <span>
                        {isHi ? "गणना आधार विवरण" : "Calculated For"}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6E5545]">
                      <strong>{result.inputs.birthDate}</strong>
                      {" • "}
                      {result.inputs.timeUnknown
                        ? isHi
                          ? "समय अज्ञात (पूरा दिन जाँचा गया)"
                          : "Time unknown (full day checked)"
                        : result.inputs.birthTime}
                      {" • "}
                      {result.inputs.birthPlace}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-[#6E5545] bg-[#FBF3E7] px-2.5 py-1.5 rounded-lg border border-[#E8D8C3]">
                    <div>{result.inputs.timezoneId} ({result.inputs.historicalOffsetLabel})</div>
                    <div>Lahiri: {result.ayanamsa.formatted}</div>
                  </div>
                </div>

                {/* DST Ambiguity / Non-existent Time Note */}
                {result.inputs.dstTransitionNote && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-amber-400 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5"
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="leading-relaxed">
                      {isHi ? result.inputs.dstTransitionNote.hi : result.inputs.dstTransitionNote.en}
                    </p>
                  </div>
                )}

                {/* Boundary Proximity Warnings */}
                {result.boundaryWarnings.length > 0 && (
                  <div
                    role="alert"
                    data-testid="boundary-warning-card"
                    className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900">
                      <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
                      <span>
                        {isHi
                          ? "जन्म समय की पुष्टि करें — परिणाम राशि/नक्षत्र सीमा के निकट है"
                          : "Please Confirm Your Birth Time — Close to a Boundary"}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-5">
                      {result.boundaryWarnings.map((w, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {isHi ? w.messageHi : w.messageEn}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 1. PRIMARY HERO CARD: YOUR RASHI (VEDIC MOON SIGN) — FIRST & LARGEST */}
                <div
                  data-testid="rashi-primary-card"
                  className="rounded-3xl border-2 border-[#7B2D26] bg-gradient-to-br from-[#FFFDF9] via-[#FAF3EA] to-[#FBF3E7] p-6 sm:p-8 shadow-md space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7B2D26] text-[#FFE29A] px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider font-temple">
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isHi
                            ? "आपकी वैदिक राशि (चन्द्र राशि)"
                            : "Your Rashi (Vedic Moon Sign)"}
                        </span>
                      </span>
                      {result.rashi.uncertain && (
                        <p className="mt-2 text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isHi
                              ? "इस दिन चन्द्रमा ने राशि बदली — जन्म समय आवश्यक है"
                              : "Moon changed sign on this day — birth time needed"}
                          </span>
                        </p>
                      )}
                    </div>

                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FFFDF9] border border-[#E8D8C3] text-[#6E5545]">
                      {isHi ? "निरयण • लाहिड़ी" : "Sidereal • Lahiri"}
                    </span>
                  </div>

                  {/* Single vs Two Signs */}
                  {result.rashi.uncertain ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {result.rashi.signs.map((sign, idx) => (
                          <div
                            key={sign.number}
                            className="rounded-2xl border-2 border-[#E8A33D] bg-[#FFFDF9] p-4 sm:p-5 space-y-2"
                          >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C1662F]">
                              {idx === 0
                                ? isHi
                                  ? "परिवर्तन से पहले"
                                  : "Before Change"
                                : isHi
                                ? "परिवर्तन के बाद"
                                : "After Change"}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-3xl sm:text-4xl" aria-hidden="true">
                                {sign.symbol}
                              </span>
                              <div>
                                <div className="font-temple text-2xl sm:text-3xl font-extrabold text-[#7B2D26] leading-tight">
                                  {isHi ? sign.hindi : sign.english}
                                </div>
                                <div className="text-xs sm:text-sm font-semibold text-[#C1662F]">
                                  {isHi
                                    ? `${sign.sanskrit} • ${sign.english}`
                                    : `${sign.sanskrit} • ${sign.hindi}`}
                                </div>
                              </div>
                            </div>
                            <div className="text-[11px] text-[#6E5545] pt-1">
                              {isHi ? "तत्व" : "Element"}: <strong>{isHi ? sign.element.hi : sign.element.en}</strong>
                              {" • "}
                              {isHi ? "स्वामी" : "Lord"}: <strong>{isHi ? sign.lord.hi : sign.lord.en}</strong>
                            </div>
                            <p className="text-[11px] text-[#6E5545] leading-relaxed pt-1 border-t border-[#E8D8C3]/60">
                              {isHi ? sign.draftDescription.hi : sign.draftDescription.en}
                            </p>
                          </div>
                        ))}
                      </div>

                      {result.rashi.transitions.length > 0 && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-1">
                          {result.rashi.transitions.map((t, i) => (
                            <div key={i} className="font-semibold">
                              {isHi ? (
                                <>
                                  परिवर्तन समय: <strong>{t.localTimeLabelHi}</strong> ({t.from.hindi} से {t.to.hindi})
                                </>
                              ) : (
                                <>
                                  Change time: <strong>{t.localTimeLabel}</strong> ({t.from.english} → {t.to.english})
                                </>
                              )}
                            </div>
                          ))}
                          <p className="text-[11px] text-amber-900">
                            {isHi ? result.rashi.noteHi : result.rashi.noteEn}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    (() => {
                      const sign = result.rashi.signs[0];
                      return (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-4">
                            <span
                              className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[#7B2D26] text-[#FFE29A] text-3xl sm:text-4xl shadow-sm shrink-0"
                              aria-hidden="true"
                            >
                              {sign.symbol}
                            </span>
                            <div>
                              <h3 className="font-temple text-3xl sm:text-5xl font-extrabold text-[#7B2D26] tracking-tight leading-none">
                                {isHi ? sign.hindi : sign.english}
                              </h3>
                              <div className="mt-1.5 text-sm sm:text-lg font-bold text-[#C1662F]">
                                {isHi
                                  ? `${sign.sanskrit} • ${sign.english}`
                                  : `Sanskrit: ${sign.sanskrit} • हिन्दी: ${sign.hindi}`}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="rounded-lg border border-[#E8D8C3] bg-[#FFFDF9] px-3 py-1.5">
                              {isHi ? "स्वामी ग्रह" : "Ruling Planet"}:{" "}
                              <strong className="text-[#7B2D26]">{isHi ? sign.lord.hi : sign.lord.en}</strong>
                            </span>
                            <span className="rounded-lg border border-[#E8D8C3] bg-[#FFFDF9] px-3 py-1.5">
                              {isHi ? "तत्व" : "Element"}:{" "}
                              <strong className="text-[#7B2D26]">{isHi ? sign.element.hi : sign.element.en}</strong>
                            </span>
                            {sign.degreeFormatted && (
                              <span className="rounded-lg border border-[#E8D8C3] bg-[#FFFDF9] px-3 py-1.5 font-mono">
                                {isHi ? "चन्द्र अंश" : "Moon Degree"}: <strong>{sign.degreeFormatted}</strong>
                              </span>
                            )}
                          </div>

                          {result.rashi.noteEn && (
                            <p className="text-xs text-[#6E5545] bg-[#FFFDF9] border border-[#E8D8C3] rounded-xl p-3">
                              {isHi ? result.rashi.noteHi : result.rashi.noteEn}
                            </p>
                          )}

                          <div className="rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] p-3.5 text-xs text-[#5C4532] leading-relaxed">
                            <span
                              className={`inline-block mb-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                sign.isDraft
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-[#F5F7F2] text-[#2A4720] border border-[#6B8E5A]/40"
                              }`}
                            >
                              {sign.isDraft
                                ? isHi
                                  ? "प्रारूप विवरण — ग्राहक अनुमोदन लंबित"
                                  : "Draft — Pending Client Approval"
                                : isHi
                                ? "आचार्य नीरज कुमार द्वारा अनुमोदित"
                                : "Approved by Acharya Niraj Kumar"}
                            </span>
                            <p>{isHi ? sign.draftDescription.hi : sign.draftDescription.en}</p>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>

                {/* 2. NAKSHATRA & PADA + 3. LAGNA GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nakshatra & Pada */}
                  <div
                    data-testid="nakshatra-card"
                    className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C1662F]">
                        {isHi ? "नक्षत्र एवं चरण" : "Nakshatra & Pada"}
                      </span>
                      {result.nakshatra.uncertain && (
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          {isHi ? "दिन में बदला" : "Changed on day"}
                        </span>
                      )}
                    </div>

                    {result.nakshatra.items.map((n) => (
                      <div key={n.number} className="space-y-1 border-b border-[#E8D8C3]/50 last:border-b-0 pb-2 last:pb-0">
                        <div className="font-temple text-xl font-bold text-[#7B2D26]">
                          {isHi ? `${n.hindi} (${n.name})` : `${n.name} (${n.hindi})`}
                        </div>
                        <div className="text-xs text-[#6E5545]">
                          {n.pada !== undefined ? (
                            <>
                              {isHi ? "चरण" : "Pada"}: <strong>{n.pada}</strong>
                            </>
                          ) : n.padaRange ? (
                            <>
                              {isHi ? "चरण सीमा" : "Pada Range"}:{" "}
                              <strong>
                                {n.padaRange.start}–{n.padaRange.end}
                              </strong>
                            </>
                          ) : (
                            <span>{isHi ? "चरण हेतु जन्म समय आवश्यक" : "Birth time needed for pada"}</span>
                          )}
                          {" • "}
                          {isHi ? "स्वामी" : "Lord"}: <strong>{isHi ? n.lord.hi : n.lord.en}</strong>
                        </div>
                      </div>
                    ))}

                    {result.nakshatra.transitions.length > 0 && (
                      <div className="text-[11px] text-amber-950 bg-amber-50 border border-amber-200 rounded-lg p-2.5 space-y-1">
                        {result.nakshatra.transitions.map((t, i) => (
                          <div key={i} className="font-semibold">
                            {isHi
                              ? `परिवर्तन: ${t.localTimeLabelHi} (${t.from.hindi} → ${t.to.hindi})`
                              : `Change: ${t.localTimeLabel} (${t.from.name} → ${t.to.name})`}
                          </div>
                        ))}
                      </div>
                    )}

                    {result.nakshatra.noteEn && (
                      <p className="text-[11px] text-[#6E5545] leading-relaxed">
                        {isHi ? result.nakshatra.noteHi : result.nakshatra.noteEn}
                      </p>
                    )}
                  </div>

                  {/* Lagna (Ascendant) — ONLY shown when birth time is known */}
                  {!result.inputs.timeUnknown && result.lagna ? (
                    <div
                      data-testid="lagna-card"
                      className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-5 shadow-xs space-y-3"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C1662F] block">
                        {isHi ? "लग्न (Ascendant)" : "Lagna (Ascendant)"}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl text-[#7B2D26]" aria-hidden="true">
                          {result.lagna.symbol}
                        </span>
                        <div>
                          <div className="font-temple text-xl font-bold text-[#7B2D26]">
                            {isHi ? result.lagna.hindi : result.lagna.english}
                          </div>
                          <div className="text-xs font-semibold text-[#C1662F]">
                            {isHi
                              ? `${result.lagna.sanskrit} • ${result.lagna.english}`
                              : `${result.lagna.sanskrit} • ${result.lagna.hindi}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-[#6E5545] space-y-1">
                        <div>
                          {isHi ? "लग्न स्वामी" : "Lagna Lord"}:{" "}
                          <strong>{isHi ? result.lagna.lord.hi : result.lagna.lord.en}</strong>
                        </div>
                        {result.lagna.degreeFormatted && (
                          <div className="font-mono">
                            {isHi ? "लग्न अंश" : "Ascendant Degree"}:{" "}
                            <strong>{result.lagna.degreeFormatted}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      data-testid="lagna-unavailable-note"
                      className="rounded-2xl border border-dashed border-[#E8D8C3] bg-[#FAF5EE] p-5 flex flex-col justify-center space-y-2"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5545]">
                        {isHi ? "लग्न (Ascendant) — अनुपलब्ध" : "Lagna (Ascendant) — Not Shown"}
                      </span>
                      <p className="text-xs text-[#6E5545] leading-relaxed">
                        {isHi ? result.lagnaNoteHi : result.lagnaNoteEn}
                      </p>
                    </div>
                  )}
                </div>

                {/* 4. WESTERN SUN SIGN (CLEARLY LABELLED AS A DIFFERENT SYSTEM) */}
                <div
                  data-testid="western-sun-card"
                  className="rounded-2xl border border-slate-300 bg-slate-50/80 p-5 sm:p-6 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>
                        {isHi
                          ? "भिन्न पद्धति: पाश्चात्य सूर्य राशि (सायन / Tropical)"
                          : "Different System: Western Sun Sign (Tropical / Sayana)"}
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600">
                      {isHi ? "निश्चित तारीख़ों से नहीं" : "Computed from actual solar position"}
                    </span>
                  </div>

                  {result.westernSunSign.uncertain ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {result.westernSunSign.signs.map((s) => (
                          <div key={s.number} className="rounded-xl bg-white border border-slate-200 p-3.5">
                            <div className="font-temple text-xl font-bold text-slate-800">
                              {s.symbol} {isHi ? `${s.hindi} (${s.english})` : `${s.english} (${s.hindi})`}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-1">
                              {isHi ? s.draftDescription.hi : s.draftDescription.en}
                            </div>
                          </div>
                        ))}
                      </div>
                      {result.westernSunSign.transitions.map((t, i) => (
                        <div key={i} className="text-xs font-semibold text-slate-800">
                          {isHi
                            ? `सूर्य राशि परिवर्तन: ${t.localTimeLabelHi} (${t.from.hindi} → ${t.to.hindi})`
                            : `Solar sign change: ${t.localTimeLabel} (${t.from.english} → ${t.to.english})`}
                        </div>
                      ))}
                    </div>
                  ) : (
                    (() => {
                      const sun = result.westernSunSign.signs[0];
                      return (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-baseline gap-3">
                            <div className="font-temple text-2xl sm:text-3xl font-bold text-slate-800">
                              {sun.symbol} {isHi ? sun.hindi : sun.english}
                            </div>
                            <div className="text-xs sm:text-sm font-medium text-slate-600">
                              {isHi ? `${sun.sanskrit} • ${sun.english}` : `${sun.sanskrit} • ${sun.hindi}`}
                              {sun.degreeFormatted && (
                                <span className="ml-2 font-mono text-xs text-slate-500">
                                  ({sun.degreeFormatted})
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {isHi ? sun.draftDescription.hi : sun.draftDescription.en}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {isHi ? result.westernSunSign.noteHi : result.westernSunSign.noteEn}
                          </p>
                        </div>
                      );
                    })()
                  )}
                </div>

                {/* 5. PLAIN EXPLANATION OF WHY THESE DIFFER */}
                <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFFDF9] p-5 space-y-2.5">
                  <h3 className="font-temple text-sm sm:text-base font-bold text-[#7B2D26] flex items-center gap-2">
                    <Info className="h-4 w-4 text-[#C1662F] shrink-0" aria-hidden="true" />
                    <span>
                      {isHi
                        ? "वैदिक राशि और पाश्चात्य सूर्य राशि में अंतर क्यों होता है?"
                        : "Why Do Your Vedic Rashi and Western Sun Sign Differ?"}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C4532] leading-relaxed">
                    {isHi ? result.explanation.hi : result.explanation.en}
                  </p>
                </div>

                {/* 6. DRAFT NOTICE (No predictions / guaranteed accuracy claims) */}
                <div className="rounded-xl bg-[#FAF5EE] border border-[#E8D8C3] p-3.5 text-[11px] text-[#6E5545] leading-relaxed">
                  {isHi
                    ? result.descriptionsDraftNotice.hi
                    : result.descriptionsDraftNotice.en}
                </div>

                {/* 7. CONSULTATION CTA */}
                <div className="rounded-2xl border border-[#E8A33D]/70 bg-gradient-to-r from-[#7B2D26] via-[#64221C] to-[#3B2A1E] p-5 sm:p-6 text-[#FFFDF9] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-temple text-base sm:text-lg font-bold">
                      {isHi
                        ? "अपनी संपूर्ण जन्म कुंडली पर व्यक्तिगत चर्चा करें"
                        : "Want a Personal Reading of Your Full Birth Chart?"}
                    </h3>
                    <p className="text-xs text-[#FBF3E7]/85 leading-relaxed">
                      {isHi
                        ? "आचार्य नीरज कुमार से 1-on-1 परामर्श बुक करें।"
                        : "Book a private 1-on-1 consultation with Acharya Niraj Kumar."}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <Link
                      href="/consult"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E8A33D] hover:bg-[#D5912C] px-5 py-3 text-xs sm:text-sm font-bold text-[#3B2A1E] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                    >
                      <PhoneCall className="h-4 w-4" aria-hidden="true" />
                      <span>{isHi ? "परामर्श बुक करें" : "Book a Consultation"}</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Links to related tools */}
        <div className="pt-6 border-t border-[#E8D8C3] text-center space-y-3">
          <h2 className="font-temple text-sm font-bold uppercase tracking-wider text-[#7B2D26]">
            {isHi ? "अन्य निःशुल्क वैदिक साधन" : "More Free Vedic Tools"}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs">
            <Link
              href="/kundli-generator"
              className="px-4 py-2 rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] hover:border-[#7B2D26] font-semibold transition-colors"
            >
              {isHi ? "जन्म कुंडली निर्माण" : "Free Kundli Generator"}
            </Link>
            <Link
              href="/kundli-matching"
              className="px-4 py-2 rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] hover:border-[#7B2D26] font-semibold transition-colors"
            >
              {isHi ? "कुंडली मिलान" : "Kundli Matching"}
            </Link>
            <Link
              href="/horoscope"
              className="px-4 py-2 rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] hover:border-[#7B2D26] font-semibold transition-colors"
            >
              {isHi ? "दैनिक राशिफल" : "Daily Horoscope"}
            </Link>
            <Link
              href="/numerology-calculator"
              className="px-4 py-2 rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] hover:border-[#7B2D26] font-semibold transition-colors"
            >
              {isHi ? "अंक ज्योतिष" : "Numerology Calculator"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
