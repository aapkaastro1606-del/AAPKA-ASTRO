"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { getPanchangForCity, CITIES_LIST, DailyPanchang } from "@/lib/store/panchangStore";
import {
  getCurrentCivilDateInZone,
  sanitizePanchangTimeRange,
} from "@/lib/astrology/realtimePanchang";
import { useLanguage } from "@/context/LanguageContext";
import { Sun, Sparkles, Clock, ArrowRight } from "lucide-react";

/**
 * Computes milliseconds until the next local midnight (+2s buffer) in the given IANA timezone.
 */
function getMsUntilNextMidnight(timeZone: string): number {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(now);
    const hh = Number(parts.find((p) => p.type === "hour")?.value || 0) % 24;
    const mm = Number(parts.find((p) => p.type === "minute")?.value || 0);
    const ss = Number(parts.find((p) => p.type === "second")?.value || 0);
    const elapsedMs = ((hh * 60 + mm) * 60 + ss) * 1000 + now.getMilliseconds();
    return Math.max(5000, 86400000 - elapsedMs + 2000);
  } catch {
    return 60 * 60 * 1000;
  }
}

export const PanchangWidget: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const [selectedCity, setSelectedCity] = useState("delhi");

  const activeTimeZone = useMemo(() => {
    return CITIES_LIST.find((c) => c.id === selectedCity)?.timeZone || "Asia/Kolkata";
  }, [selectedCity]);

  const [activeDate, setActiveDate] = useState<string>(() =>
    getCurrentCivilDateInZone("Asia/Kolkata")
  );
  const [isHydrated, setIsHydrated] = useState(false);

  const syncDate = useCallback(() => {
    const tzDate = getCurrentCivilDateInZone(activeTimeZone);
    setActiveDate((prev) => (prev === tzDate ? prev : tzDate));
  }, [activeTimeZone]);

  // Immediately align with live timezone date on client mount (prevents stale ISR cache date drift)
  useEffect(() => {
    setIsHydrated(true);
    syncDate();
  }, [syncDate]);

  // Auto-refresh at local midnight and when returning to a background tab / window focus
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncDate();
      }
    };
    const handleFocus = () => syncDate();

    const midnightTimer = setTimeout(syncDate, getMsUntilNextMidnight(activeTimeZone));
    const safetyInterval = setInterval(syncDate, 5 * 60 * 1000);

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);

    return () => {
      clearTimeout(midnightTimer);
      clearInterval(safetyInterval);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeTimeZone, activeDate, syncDate]);

  const panchangResult = useMemo<{ data: DailyPanchang | null; error: boolean }>(() => {
    try {
      const data = getPanchangForCity(selectedCity, activeDate);
      return { data, error: false };
    } catch {
      return { data: null, error: true };
    }
  }, [selectedCity, activeDate]);

  const panchang = panchangResult.data;
  const fallbackLabel = isHi ? "उपलब्ध नहीं" : "Unavailable";

  const sunrise = panchang
    ? sanitizePanchangTimeRange(isHi ? panchang.sunTimes.sunriseHindi : panchang.sunTimes.sunrise, fallbackLabel)
    : fallbackLabel;
  const sunset = panchang
    ? sanitizePanchangTimeRange(isHi ? panchang.sunTimes.sunsetHindi : panchang.sunTimes.sunset, fallbackLabel)
    : fallbackLabel;
  const abhijit = panchang
    ? sanitizePanchangTimeRange(
        isHi ? panchang.auspiciousTimings.abhijitMuhuratHindi : panchang.auspiciousTimings.abhijitMuhurat,
        fallbackLabel
      )
    : fallbackLabel;
  const rahuKaal = panchang
    ? sanitizePanchangTimeRange(
        isHi ? panchang.inauspiciousTimings.rahuKaalHindi : panchang.inauspiciousTimings.rahuKaal,
        fallbackLabel
      )
    : fallbackLabel;
  const tithiEnd = panchang
    ? sanitizePanchangTimeRange(isHi ? panchang.tithi.endsAtHindi : panchang.tithi.endsAt, fallbackLabel)
    : fallbackLabel;
  const nakshatraEnd = panchang
    ? sanitizePanchangTimeRange(isHi ? panchang.nakshatra.endsAtHindi : panchang.nakshatra.endsAt, fallbackLabel)
    : fallbackLabel;
  const yogaEnd = panchang
    ? sanitizePanchangTimeRange(isHi ? panchang.yoga.endsAtHindi : panchang.yoga.endsAt, fallbackLabel)
    : fallbackLabel;

  return (
    <section
      id="dainik-panchang-section"
      data-testid="home-panchang-widget"
      className="relative bg-[#FFFDF9] py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E8D8C3]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C1662F]/30 bg-[#FBF3E7] px-3.5 py-1 text-xs font-bold text-[#7B2D26]">
              <Sparkles className="h-3.5 w-3.5 text-[#E8A33D]" />
              <span>{isHi ? "दैनिक वैदिक पंचांग" : "DAINIK VEDIC PANCHANG"}</span>
            </div>
            <h2 className="mt-2 font-temple text-2xl sm:text-3xl font-bold text-[#7B2D26]">
              {isHi
                ? "आज का पंचांग एवं शुभ मुहूर्त"
                : "Today's Cosmic Alignment & Auspicious Muhurats"}
            </h2>
            <p className="mt-1 text-sm text-[#6E5545]" suppressHydrationWarning>
              {panchang
                ? `${isHi ? panchang.dateHindi : panchang.date} • ${isHi ? panchang.samvatHindi : panchang.samvat}`
                : isHi
                ? "पंचांग डेटा उपलब्ध नहीं है। कृपया पुनः प्रयास करें।"
                : "Panchang data is temporarily unavailable. Please refresh."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="panchang-city" className="text-xs font-bold text-[#3B2A1E]">
              {isHi ? "स्थान:" : "Location:"}
            </label>
            <select
              id="panchang-city"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="rounded-lg border border-[#E8D8C3] bg-[#FBF3E7] px-3 py-1.5 text-xs font-bold text-[#7B2D26] focus:outline-none focus:ring-2 focus:ring-[#7B2D26]"
            >
              {CITIES_LIST.map((city) => (
                <option key={city.id} value={city.id}>
                  {isHi ? city.nameHindi : city.name}
                </option>
              ))}
            </select>

            <Link
              href={isHi ? "/hi/panchang" : "/panchang"}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C1662F] hover:text-[#7B2D26] hover:underline whitespace-nowrap"
            >
              <span>{isHi ? "संपूर्ण पंचांग" : "Full Panchang"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {panchang ? (
          <>
            {/* Panchang Grid Cards */}
            <div
              className="grid grid-cols-1 min-[390px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
              data-date={panchang.civilDateStr}
              data-hydrated={isHydrated ? "true" : "false"}
            >
              {/* Tithi */}
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C1662F]">
                  {isHi ? "तिथि" : "Tithi"}
                </span>
                <div className="mt-1 font-temple text-base font-bold text-[#7B2D26] break-words" suppressHydrationWarning>
                  {isHi ? panchang.tithi.nameHindi : panchang.tithi.name}
                </div>
                <p className="text-[11px] text-[#6E5545]" suppressHydrationWarning>
                  {isHi ? panchang.tithi.pakshaHindi : panchang.tithi.paksha}
                </p>
                <span className="mt-2 block text-[10px] text-[#3B2A1E]/80 break-words" suppressHydrationWarning>
                  {isHi ? `समाप्ति: ${tithiEnd}` : `Till ${tithiEnd}`}
                </span>
              </div>

              {/* Nakshatra */}
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C1662F]">
                  {isHi ? "नक्षत्र" : "Nakshatra"}
                </span>
                <div className="mt-1 font-temple text-base font-bold text-[#7B2D26] break-words" suppressHydrationWarning>
                  {isHi ? panchang.nakshatra.nameHindi : panchang.nakshatra.name}
                </div>
                <p className="text-[11px] text-[#6E5545] break-words" suppressHydrationWarning>
                  {isHi ? `स्वामी: ${panchang.nakshatra.lordHindi}` : `Lord: ${panchang.nakshatra.lord}`}
                </p>
                <span className="mt-2 block text-[10px] text-[#3B2A1E]/80 break-words" suppressHydrationWarning>
                  {isHi ? `समाप्ति: ${nakshatraEnd}` : `Till ${nakshatraEnd}`}
                </span>
              </div>

              {/* Yoga */}
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C1662F]">
                  {isHi ? "योग" : "Yoga"}
                </span>
                <div className="mt-1 font-temple text-base font-bold text-[#7B2D26] break-words" suppressHydrationWarning>
                  {isHi ? panchang.yoga.nameHindi : panchang.yoga.name}
                </div>
                <p className="text-[11px] text-[#6E5545]" suppressHydrationWarning>
                  {panchang.yoga.auspicious
                    ? isHi
                      ? "शुभ योग"
                      : "Auspicious Union"
                    : isHi
                    ? "अशुभ योग"
                    : "Inauspicious Union"}
                </p>
                <span className="mt-2 block text-[10px] text-[#3B2A1E]/80 break-words" suppressHydrationWarning>
                  {isHi ? `समाप्ति: ${yogaEnd}` : `Till ${yogaEnd}`}
                </span>
              </div>

              {/* Sun Times */}
              <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C1662F] flex items-center gap-1">
                  <Sun className="h-3 w-3 text-[#E8A33D] shrink-0" />
                  <span>{isHi ? "सूर्योदय / सूर्यास्त" : "Surya Uday / Ast"}</span>
                </span>
                <div className="mt-1 text-xs font-bold text-[#7B2D26] leading-snug" suppressHydrationWarning>
                  {sunrise}
                </div>
                <p className="text-[11px] text-[#6E5545] mt-0.5 leading-snug" suppressHydrationWarning>
                  {isHi ? `अस्त: ${sunset}` : `Sunset: ${sunset}`}
                </p>
              </div>

              {/* Abhijit Muhurat */}
              <div className="rounded-xl border border-[#6B8E5A]/40 bg-[#F4F9F2] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2A4720] flex items-center gap-1">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>{isHi ? "अभिजित मुहूर्त" : "Abhijit Muhurat"}</span>
                </span>
                <div
                  className="mt-1 text-xs font-bold text-[#2A4720] leading-snug break-words"
                  data-testid="home-abhijit-muhurat"
                  suppressHydrationWarning
                >
                  {abhijit}
                </div>
                <p className="text-[10px] text-[#4F6D40] mt-0.5">
                  {isHi ? "सर्वाधिक शुभ समय" : "Most Shubh Window"}
                </p>
              </div>

              {/* Rahu Kaal (Full Start & End Time Range) */}
              <div className="rounded-xl border border-[#B33927]/30 bg-[#FDF2F0] p-3.5 shadow-sm min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B33927]">
                  {isHi ? "राहुकाल (त्याज्य)" : "Rahu Kaal (Avoid)"}
                </span>
                <div
                  className="mt-1 text-xs font-bold text-[#8C2010] leading-snug break-words"
                  data-testid="home-rahu-kaal"
                  suppressHydrationWarning
                >
                  {rahuKaal}
                </div>
                <p className="text-[10px] text-[#A63828] mt-0.5">
                  {isHi ? "नये शुभ कार्य वर्जित" : "Avoid New Starts"}
                </p>
              </div>
            </div>

            {/* Significance banner */}
            <div className="mt-4 rounded-xl border border-[#E8A33D]/40 bg-[#FBF3E7] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#3B2A1E]">
              <div className="flex items-start sm:items-center gap-2 min-w-0">
                <Sparkles className="h-4 w-4 text-[#E8A33D] shrink-0 mt-0.5 sm:mt-0" />
                <span suppressHydrationWarning>
                  <strong>{isHi ? "वैदिक मार्गदर्शन:" : "Vedic Guidance:"}</strong>{" "}
                  {isHi ? panchang.specialSignificanceHindi : panchang.specialSignificance}
                </span>
              </div>
              <Link
                href="/consult"
                className="shrink-0 font-bold text-[#7B2D26] hover:underline whitespace-nowrap"
              >
                {isHi ? "आचार्य जी से पूछें →" : "Ask Acharya Ji →"}
              </Link>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-[#E8D8C3] bg-[#FBF3E7] p-6 text-center text-sm text-[#6E5545]">
            {isHi
              ? "इस समय पंचांग गणना उपलब्ध नहीं है। कृपया संपूर्ण पंचांग पृष्ठ देखें।"
              : "Panchang calculations are temporarily unavailable. Please visit the full Panchang page."}
          </div>
        )}
      </div>
    </section>
  );
};
