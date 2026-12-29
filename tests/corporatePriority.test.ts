import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  PLACEHOLDER_ASTROLOGER,
  IRIW_SILVER_MEDAL,
  OFFICIAL_GALLERY_IMAGES,
} from "../src/config/placeholderContent";
import {
  DEFAULT_HERO_SLIDES,
  HERO_SLIDE_AUTO_INTERVAL_MS,
} from "../src/config/heroSliderDefaults";
import { HeroSlideSchema } from "../src/lib/content/contentSchemas";
import { HeroSliderService } from "../src/lib/services/heroSliderService";
import { ContentModelService } from "../src/lib/services/contentModelService";
import { ASSISTANT_KNOWLEDGE } from "../src/lib/assistant/knowledgeBase";

const rootDir = process.cwd();

describe("Corporate Priority Release — Tagline, Slider, Content Fallback & Silver Medal", () => {
  it("updates global tagline to 'Aligning Business Spaces with Vision, Growth & Harmony'", () => {
    const expected = "Aligning Business Spaces with Vision, Growth & Harmony";
    assert.equal(PLACEHOLDER_ASTROLOGER.tagline, expected);
    assert.equal(ASSISTANT_KNOWLEDGE.brand.tagline, expected);
    assert.equal(DEFAULT_HERO_SLIDES[0].headline, expected);
    assert.equal(DEFAULT_HERO_SLIDES[1].eyebrow, expected);
    assert.ok(PLACEHOLDER_ASTROLOGER.taglineHi.length > 5, "Hindi tagline must be provided for review");
  });

  it("ensures old tagline appears ONLY in the allowed About section heading across src/", () => {
    const oldPhrase = "Where Spiritual Science Meets Corporate Insight";
    const allowedRelative = new Set([
      path.normalize("src/app/about/page.tsx"),
    ]);
    const hits: string[] = [];

    function walk(dir: string) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
          const text = fs.readFileSync(full, "utf-8");
          if (text.includes(oldPhrase)) {
            hits.push(path.normalize(path.relative(rootDir, full)));
          }
        }
      }
    }

    walk(path.join(rootDir, "src"));
    for (const rel of hits) {
      assert.ok(
        allowedRelative.has(rel),
        `Disallowed old tagline occurrence found in: ${rel}`
      );
    }
  });

  it("validates HeroSlideSchema and enforces Corporate Vastu as default Slide 1", () => {
    assert.equal(DEFAULT_HERO_SLIDES.length, 2);
    assert.equal(DEFAULT_HERO_SLIDES[0].kind, "corporate");
    assert.equal(DEFAULT_HERO_SLIDES[1].kind, "astrology");
    assert.equal(HERO_SLIDE_AUTO_INTERVAL_MS, 7000);
    assert.equal(DEFAULT_HERO_SLIDES[0].eyebrow, "Strategic Vastu Advisory");
    assert.equal(DEFAULT_HERO_SLIDES[0].subline, "Corporate • Industrial • Commercial • Real Estate");
    assert.equal(DEFAULT_HERO_SLIDES[0].primaryCtaLabel, "Schedule a Corporate Consultation");
    assert.equal(DEFAULT_HERO_SLIDES[0].secondaryCtaLabel, "Explore Retainership Programmes");
    assert.ok(!JSON.stringify(DEFAULT_HERO_SLIDES[0]).includes("₹"), "Corporate slide must show zero consultation price");

    for (const s of DEFAULT_HERO_SLIDES) {
      const parsed = HeroSlideSchema.safeParse(s);
      assert.equal(parsed.success, true, `Slide ${s.id} must pass HeroSlideSchema validation`);
    }
  });

  it("falls back cleanly to built-in defaults when DB is unavailable or empty", async () => {
    const origGetAll = ContentModelService.getAllEntries;
    try {
      ContentModelService.getAllEntries = async () => {
        throw new Error("Simulated DB outage");
      };
      const resErr = await HeroSliderService.getPublicSlides();
      assert.equal(resErr.source, "default");
      assert.equal(resErr.slides.length, 2);
      assert.equal(resErr.slides[0].kind, "corporate");

      ContentModelService.getAllEntries = async () => [];
      const resEmpty = await HeroSliderService.getPublicSlides();
      assert.equal(resEmpty.source, "default");
      assert.equal(resEmpty.slides.length, 2);
    } finally {
      ContentModelService.getAllEntries = origGetAll;
    }
  });

  it("verifies slider controls, keyboard, swipe, reduced motion, and single h1 contract", () => {
    const sliderCode = fs.readFileSync(
      path.join(rootDir, "src/components/home/HeroBannerSlider.tsx"),
      "utf-8"
    );
    assert.ok(sliderCode.includes("HERO_SLIDE_AUTO_INTERVAL_MS"), "Must use 7s interval constant");
    assert.ok(sliderCode.includes("prefers-reduced-motion: reduce"), "Must respect reduced motion");
    assert.ok(sliderCode.includes("ArrowLeft") && sliderCode.includes("ArrowRight"), "Must support keyboard arrows");
    assert.ok(sliderCode.includes("onTouchStart") && sliderCode.includes("onTouchEnd"), "Must support swipe gestures");
    assert.ok(sliderCode.includes("onMouseEnter") && sliderCode.includes("onFocusCapture"), "Must pause on hover & focus");
    assert.ok(sliderCode.includes('const HeadingTag = isFirst ? "h1" : "h2"'), "Must render strictly one h1 on the page");
  });

  it("verifies Corporate Vastu is first in desktop/mobile menus, footer Col 1, and right after hero with no price", () => {
    const nav = fs.readFileSync(path.join(rootDir, "src/components/layout/Navbar.tsx"), "utf-8");
    const desktopCorpPos = nav.indexOf('data-testid="desktop-nav-corporate-vastu"');
    const desktopHoroscopePos = nav.indexOf("Group 1: Horoscope (Dropdown)");
    assert.ok(desktopCorpPos > 0 && desktopCorpPos < desktopHoroscopePos, "Corporate Vastu must precede Horoscope in desktop nav");

    const mobileCorpPos = nav.indexOf('data-testid="mobile-nav-corporate-vastu"');
    const mobileHoroscopeGroupPos = nav.indexOf('title: isHi ? "राशिफल" : "Horoscope"');
    assert.ok(mobileCorpPos > 0 && mobileCorpPos < mobileHoroscopeGroupPos, "Corporate Vastu must appear first in mobile menu");

    const footer = fs.readFileSync(path.join(rootDir, "src/components/layout/Footer.tsx"), "utf-8");
    const col1Pos = footer.indexOf("Col 1: Brand Info & Social Row");
    const col2Pos = footer.indexOf("Col 2: Free Calculators & Tools");
    const footerCorpCol1Pos = footer.indexOf('data-testid="footer-col1-corporate-vastu"');
    assert.ok(footerCorpCol1Pos > col1Pos && footerCorpCol1Pos < col2Pos, "Corporate Vastu must appear in footer Column 1");

    const home = fs.readFileSync(path.join(rootDir, "src/components/home/HomePageClient.tsx"), "utf-8");
    const sliderPos = home.indexOf("<HeroBannerSlider");
    const corpPriorityPos = home.indexOf('data-testid="home-corporate-vastu-priority"');
    const kundliPos = home.indexOf("Generate Your Complete Janam Kundli");
    assert.ok(sliderPos > 0 && corpPriorityPos > sliderPos && corpPriorityPos < kundliPos, "Corporate Vastu block must sit directly after hero and before Janam Kundli");

    const corpBlockSlice = home.slice(corpPriorityPos, kundliPos);
    assert.ok(!corpBlockSlice.includes("₹"), "Priority Corporate Vastu block must show zero consultation prices");
  });

  it("verifies Silver Medal facts and ensures research paper title appears ONLY on About page", () => {
    assert.equal(IRIW_SILVER_MEDAL.award, "Silver Medal");
    assert.equal(IRIW_SILVER_MEDAL.course, "Diploma in Astrology – Praveen (3rd Level)");
    assert.equal(IRIW_SILVER_MEDAL.session, "2022–2023");
    assert.equal(IRIW_SILVER_MEDAL.marks, "89% marks");
    assert.equal(IRIW_SILVER_MEDAL.institute, "Institute for Research in Indian Wisdom (IRIW)");
    assert.ok(IRIW_SILVER_MEDAL.signatories.includes("Dr. Kavita Asthana"));
    assert.ok(IRIW_SILVER_MEDAL.signatories.includes("Dr. Pawan Sinha 'Guruji'"));
    assert.equal(IRIW_SILVER_MEDAL.researchPaperTitle, "Cardiovascular disease and Medical Astrology");

    const paperTitle = "Cardiovascular disease and Medical Astrology";
    const heroCode = fs.readFileSync(path.join(rootDir, "src/components/home/Hero.tsx"), "utf-8");
    const trustCode = fs.readFileSync(path.join(rootDir, "src/components/home/TrustCredentialsSection.tsx"), "utf-8");
    const kbCode = fs.readFileSync(path.join(rootDir, "src/lib/assistant/knowledgeBase.ts"), "utf-8");
    const aboutCode = fs.readFileSync(path.join(rootDir, "src/app/about/page.tsx"), "utf-8");

    assert.ok(aboutCode.includes("IRIW_SILVER_MEDAL.researchPaperTitle"), "About page must show research paper academic title");
    assert.ok(!heroCode.includes(paperTitle) && !heroCode.includes("researchPaperTitle"), "Hero must NOT show research paper title");
    assert.ok(!trustCode.includes(paperTitle) && !trustCode.includes("researchPaperTitle"), "Home credentials must NOT show research paper title");
    assert.ok(!kbCode.includes(paperTitle) && !kbCode.toLowerCase().includes("cardiovascular"), "Chatbot knowledge must NOT contain health/paper claim");

    // Existing Jyotish Prabhakar left untouched pending client confirmation
    assert.ok(aboutCode.includes("Jyotish Prabhakar"), "Existing Jyotish Prabhakar entry must remain untouched pending client confirmation");

    // Gallery assets exist on disk
    for (const img of OFFICIAL_GALLERY_IMAGES) {
      const fullPath = path.join(rootDir, "public", img.src);
      assert.ok(fs.existsSync(fullPath), `Missing gallery image: ${img.src}`);
    }
    assert.ok(fs.existsSync(path.join(rootDir, "public/gallery/iriw_silver_medal_certificate.jpg")));
    assert.ok(fs.existsSync(path.join(rootDir, "public/gallery/convocation_2026_silver_medal.jpg")));
    assert.ok(fs.existsSync(path.join(rootDir, "public/gallery/acharya_niraj_portrait_2026.jpg")));
  });
});
