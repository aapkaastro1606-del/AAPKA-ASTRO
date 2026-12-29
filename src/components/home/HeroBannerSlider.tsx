"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  DEFAULT_HERO_SLIDES,
  HERO_SLIDE_AUTO_INTERVAL_MS,
  HeroSlideData,
} from "@/config/heroSliderDefaults";
import { useLanguage } from "@/context/LanguageContext";
import { Hero } from "@/components/home/Hero";

interface Props {
  slides?: HeroSlideData[];
}

export const HeroBannerSlider: React.FC<Props> = ({ slides }) => {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const activeSlides =
    slides && slides.filter((s) => s.visible).length > 0
      ? [...slides].filter((s) => s.visible).sort((a, b) => a.order - b.order)
      : DEFAULT_HERO_SLIDES;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const slideCount = activeSlides.length;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (currentIndex >= slideCount) setCurrentIndex(0);
  }, [currentIndex, slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slideCount);
    }, HERO_SLIDE_AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slideCount, isPaused, prefersReducedMotion]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (slideCount <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setIsPaused(true);
    const t = e.touches[0];
    if (t) {
      touchStartX.current = t.clientX;
      touchStartY.current = t.clientY;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.changedTouches[0];
    if (t && touchStartX.current !== null && touchStartY.current !== null) {
      const dx = t.clientX - touchStartX.current;
      const dy = t.clientY - touchStartY.current;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    setIsPaused(false);
  };

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];
  const isCorpCurrent = currentSlide?.kind === "corporate";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Services Banner"
      tabIndex={0}
      data-testid="hero-banner-slider"
      data-active-slide={currentSlide?.id}
      data-active-index={currentIndex}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:ring-inset"
    >
      {/* Active slide sits in normal flow (zero empty vertical gap on mobile & zero CLS on SSR initial Slide 1);
          inactive slide sits absolutely overlaid with opacity-0 for smooth crossfade without stretching the viewport */}
      <div className="relative overflow-hidden">
        {activeSlides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          const isFirst = idx === 0;
          const HeadingTag = isFirst ? "h1" : "h2";

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              data-testid={`hero-slide-${slide.kind}`}
              style={!isActive ? { contentVisibility: "hidden" } : undefined}
              className={`w-full transition-opacity duration-500 ${
                prefersReducedMotion ? "transition-none" : ""
              } ${
                isActive
                  ? "relative opacity-100 z-10 pointer-events-auto"
                  : "absolute inset-0 opacity-0 z-0 pointer-events-none overflow-hidden"
              }`}
            >
              {slide.kind === "corporate" ? (
                <div className="h-full min-h-[480px] sm:min-h-[520px] lg:min-h-[580px] bg-[#0B1B32] text-[#FAF8F4] flex items-start lg:items-center border-b-2 border-[#C5A059]/60">
                  <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-9 pb-11 lg:py-14">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                      <div className="lg:col-span-7 space-y-6">
                        <div className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/70 bg-[#102542] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#E5D3A8]">
                          <span>{isHi ? slide.eyebrowHi : slide.eyebrow}</span>
                        </div>

                        <HeadingTag className="font-temple text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#FAF8F4] leading-[1.14]">
                          {isHi ? slide.headlineHi : slide.headline}
                        </HeadingTag>

                        <p className="text-sm sm:text-base font-semibold uppercase tracking-[0.16em] text-[#E5D3A8] border-l-2 border-[#C5A059] pl-4 py-1">
                          {isHi ? slide.sublineHi : slide.subline}
                        </p>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                          <Link
                            href={slide.primaryCtaHref}
                            tabIndex={isActive ? 0 : -1}
                            className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#C5A059] hover:bg-[#D4B473] text-[#0B1B32] font-bold text-sm px-7 py-3.5 transition-colors shadow-md"
                          >
                            <span>{isHi ? slide.primaryCtaLabelHi : slide.primaryCtaLabel}</span>
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </Link>

                          {slide.secondaryCtaLabel && (
                            <Link
                              href={slide.secondaryCtaHref}
                              tabIndex={isActive ? 0 : -1}
                              className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#C5A059]/70 bg-transparent hover:bg-[#102542] text-[#FAF8F4] font-semibold text-sm px-6 py-3.5 transition-colors"
                            >
                              <span>{isHi ? slide.secondaryCtaLabelHi : slide.secondaryCtaLabel}</span>
                            </Link>
                          )}
                        </div>
                      </div>

                      <div className="lg:col-span-5">
                        <div className="rounded-sm border border-[#C5A059]/50 bg-[#081426] p-3 shadow-xl max-w-lg mx-auto">
                          <img
                            src={slide.imageUrl}
                            alt={slide.imageAlt}
                            width={680}
                            height={440}
                            loading={isFirst ? "eager" : "lazy"}
                            fetchPriority={isFirst ? "high" : "auto"}
                            className="w-full h-auto block"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Hero
                  slide={slide}
                  headingTag={HeadingTag}
                  isSlideActive={isActive}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Controls bar: arrows, dots, and pause indicator */}
      {slideCount > 1 && (
        <div
          className={`flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2.5 border-t ${
            isCorpCurrent
              ? "bg-[#081426] border-[#C5A059]/30 text-[#E5D3A8]"
              : "bg-[#F5E8D5] border-[#E8D8C3] text-[#7B2D26]"
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero slide"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                isCorpCurrent
                  ? "border-[#C5A059]/50 hover:bg-[#C5A059] hover:text-[#0B1B32]"
                  : "border-[#7B2D26]/30 hover:bg-[#7B2D26] hover:text-[#FFFDF9]"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero slide"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                isCorpCurrent
                  ? "border-[#C5A059]/50 hover:bg-[#C5A059] hover:text-[#0B1B32]"
                  : "border-[#7B2D26]/30 hover:bg-[#7B2D26] hover:text-[#FFFDF9]"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div
            className="flex items-center gap-1"
            role="tablist"
            aria-label="Hero banner slide selector"
          >
            {activeSlides.map((s, idx) => {
              const selected = idx === currentIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Show slide ${idx + 1}: ${s.kind === "corporate" ? "Corporate Vastu" : "Vedic Astrology"}`}
                  onClick={() => setCurrentIndex(idx)}
                  className="inline-flex h-7 min-w-[28px] items-center justify-center px-1 cursor-pointer"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      selected
                        ? isCorpCurrent
                          ? "w-7 bg-[#C5A059]"
                          : "w-7 bg-[#7B2D26]"
                        : isCorpCurrent
                          ? "w-2 bg-[#FAF8F4]/35 hover:bg-[#FAF8F4]/60"
                          : "w-2 bg-[#7B2D26]/30 hover:bg-[#7B2D26]/60"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? "Resume slide auto-rotation" : "Pause slide auto-rotation"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              isCorpCurrent
                ? "border-[#C5A059]/40 text-[#E5D3A8] hover:bg-[#102542]"
                : "border-[#7B2D26]/30 text-[#7B2D26] hover:bg-[#FFFDF9]"
            }`}
          >
            {prefersReducedMotion || isPaused ? (
              <>
                <Play className="h-3 w-3" />
                <span className="hidden sm:inline">{prefersReducedMotion ? "Static" : "Paused"}</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" />
                <span className="hidden sm:inline">Auto 7s</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
