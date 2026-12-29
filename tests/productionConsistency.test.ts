import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  VASTU_SERVICES,
  CONSULTATION_PRODUCTS,
  FLAT_CONSULTATION_PRICING,
  FIRST_CONSULTATION_OFFER,
  CONSULTATION_DURATION_COPY,
} from "../src/config/placeholderContent";
import { ConsultationBookingService } from "../src/lib/services/consultationBilling";
import {
  computeRealtimePanchang,
  getCurrentCivilDateInZone,
  getTomorrowCivilDateInZone,
  sanitizePanchangTimeRange,
} from "../src/lib/astrology/realtimePanchang";
import { LocalBusinessJsonLd, ConsultationServicesJsonLd } from "../src/components/seo/JsonLd";
import sitemapHandler from "../src/app/sitemap";
import { queryKnowledgeBase, detectLanguage } from "../src/lib/assistant/queryEngine";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

describe("Production Consistency & Owner-Approved Business Requirements", () => {
  describe("1. Four Distinct Vastu Services & Pricing", () => {
    it("keeps all four Vastu services separate with exact owner-approved prices", () => {
      assert.equal(VASTU_SERVICES.length, 4);

      const byId = Object.fromEntries(VASTU_SERVICES.map((s) => [s.id, s]));
      assert.equal(byId.residential.name, "Residential Vastu Shastra");
      assert.equal(byId.residential.price, 2499);
      assert.equal(byId.residential.workflow, "enquiry");

      assert.equal(byId.commercial.name, "Corporate & Retail Vastu");
      assert.equal(byId.commercial.price, 4999);
      assert.equal(byId.commercial.workflow, "enquiry");

      assert.equal(byId.industrial.name, "Industrial & Factory Vastu");
      assert.equal(byId.industrial.price, 9999);
      assert.equal(byId.industrial.workflow, "enquiry");

      assert.equal(byId.comprehensive.name, "Comprehensive Vastu Consultation");
      assert.equal(byId.comprehensive.standardPrice, 25000);
      assert.equal(byId.comprehensive.price, 15000);
      assert.equal(byId.comprehensive.workflow, "checkout");
    });

    it("names Comprehensive Vastu Consultation distinctly across billing and product configs", () => {
      assert.equal(CONSULTATION_PRODUCTS.vaastu.name, "Comprehensive Vastu Consultation");
      assert.equal(CONSULTATION_PRODUCTS.vaastu.standardPrice, 25000);
      assert.equal(CONSULTATION_PRODUCTS.vaastu.promoPrice, 15000);

      const billing = ConsultationBookingService.calculateFee("vaastu");
      assert.equal(billing.productName, "Comprehensive Vastu Consultation");
      assert.equal(billing.standardFee, 25000);
      assert.equal(billing.amountToPay, 15000);
      assert.equal(billing.discountAmount, 10000);
    });

    it("preserves responsible wording without absolute outcome guarantees on /vastu", () => {
      const vastuCode = read("src/app/vastu/page.tsx");
      assert.ok(!vastuCode.includes("prevention of sudden breakdown"), "No machinery breakdown prevention claim");
      assert.ok(!vastuCode.includes("Client conversion acceleration"), "No guaranteed conversion acceleration claim");
      assert.ok(vastuCode.includes("Comprehensive Vastu"), "Displays separate 4th comprehensive card");
      assert.ok(!vastuCode.includes("Drag & drop floor plan"), "Does not render inert upload dropzone");
    });
  });

  describe("2. Astrology Pricing (₹2,100 / ₹1,051 / ₹1,049 saving) & No Fixed Duration", () => {
    it("preserves exact ₹2,100 regular, ₹1,051 first-time, and ₹1,049 savings", () => {
      assert.equal(FLAT_CONSULTATION_PRICING.standardFee, 2100);
      assert.equal(FLAT_CONSULTATION_PRICING.firstConsultationFee, 1051);
      assert.equal(FLAT_CONSULTATION_PRICING.discountAmount, 1049);
      assert.equal(FIRST_CONSULTATION_OFFER.standardFee, 2100);
      assert.equal(FIRST_CONSULTATION_OFFER.promotionalFee, 1051);
      assert.equal(FIRST_CONSULTATION_OFFER.discountAmount, 1049);

      const first = ConsultationBookingService.calculateFee("astro", true);
      assert.equal(first.amountToPay, 1051);
      assert.equal(first.discountAmount, 1049);

      const returning = ConsultationBookingService.calculateFee("astro", false);
      assert.equal(returning.amountToPay, 2100);
      assert.equal(returning.discountAmount, 0);
    });

    it("provides approved EN & HI no-fixed-duration copy without promising unlimited future sessions", () => {
      for (const locale of ["en", "hi"] as const) {
        const copy = CONSULTATION_DURATION_COPY[locale];
        assert.ok(copy.headline.length > 10);
        assert.ok(copy.faqQuestion.length > 10);
        assert.ok(copy.faqAnswer.length > 20);
        assert.ok(!/unlimited future|lifetime consultation|unlimited follow-up/i.test(copy.summary));
      }
      const faqCode = read("src/components/home/FAQSection.tsx");
      assert.ok(faqCode.includes('"@type": "FAQPage"'), "FAQSection emits synchronized FAQPage JSON-LD");
      assert.ok(faqCode.includes("CONSULTATION_DURATION_COPY.en.faqQuestion"));
      assert.ok(faqCode.includes("CONSULTATION_DURATION_COPY.hi.faqQuestion"));
    });
  });

  describe("3. Approved Public Policy Review Labels Removed", () => {
    const publicPolicies = [
      "src/app/pricing-policy/page.tsx",
      "src/app/refund-policy/page.tsx",
      "src/app/terms/page.tsx",
      "src/app/disclaimer/page.tsx",
      "src/app/cookie-policy/page.tsx",
      "src/app/privacy-policy/page.tsx",
    ];

    for (const file of publicPolicies) {
      it(`${file} contains no internal review labels or unapproved legal certification claims`, () => {
        const content = read(file);
        assert.ok(!/Pending Lawyer Review/i.test(content));
        assert.ok(!/Pending Legal Review/i.test(content));
        assert.ok(!/Draft Version Pending/i.test(content));
        assert.ok(!/Internal Review Required/i.test(content));
        assert.ok(!/Draft Policy/i.test(content));
        assert.ok(!/Government approved/i.test(content));
        assert.ok(!/Legally certified/i.test(content));
      });
    }

    it("pricing-policy and terms list all four separate Vastu services", () => {
      for (const file of ["src/app/pricing-policy/page.tsx", "src/app/terms/page.tsx"]) {
        const content = read(file);
        assert.ok(content.includes("₹2,499"), `${file} lists ₹2,499`);
        assert.ok(content.includes("₹4,999"), `${file} lists ₹4,999`);
        assert.ok(content.includes("₹9,999"), `${file} lists ₹9,999`);
        assert.ok(content.includes("₹15,000"), `${file} lists ₹15,000`);
        assert.ok(content.includes("₹25,000"), `${file} lists ₹25,000`);
        assert.ok(content.includes("₹1,049"), `${file} states ₹1,049 saving`);
        assert.ok(!/available to all clients \(residential, commercial, or industrial\)/i.test(content));
      }
    });
  });

  describe("4. Panchang Synchronization, Rahu Kaal & Timezone Guards", () => {
    it("renders full Rahu Kaal range on homepage widget instead of split(' ')[2]", () => {
      const widget = read("src/components/home/PanchangWidget.tsx");
      assert.ok(!widget.includes('.split(" ")[2]'), "Must never split Rahu Kaal string by space index 2");
      assert.ok(widget.includes("sanitizePanchangTimeRange"), "Uses sanitizePanchangTimeRange guard");
      assert.ok(widget.includes("visibilitychange"), "Refreshes when tab returns to visible");
      assert.ok(widget.includes("getMsUntilNextMidnight"), "Schedules midnight rollover refresh");
      assert.ok(widget.includes("panchang.yoga.auspicious"), "Respects actual yoga auspiciousness flag");
    });

    it("rejects malformed, empty, NaN, and incomplete half-range strings", () => {
      assert.equal(sanitizePanchangTimeRange("02:58 PM – 04:15 PM"), "02:58 PM – 04:15 PM");
      assert.equal(sanitizePanchangTimeRange("02:58 – –", "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange("undefined – PM", "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange("NaN:00 AM – 04:00 PM", "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange("Invalid Date", "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange("[object Object]", "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange(null, "Unavailable"), "Unavailable");
      assert.equal(sanitizePanchangTimeRange("", "Unavailable"), "Unavailable");
    });

    it("computes IST today & tomorrow accurately across midnight UTC, month, year, and leap-day boundaries", () => {
      // 2026-12-31 20:00 UTC = 2027-01-01 01:30 IST
      const yearEdge = new Date("2026-12-31T20:00:00Z");
      assert.equal(getCurrentCivilDateInZone("Asia/Kolkata", yearEdge), "2027-01-01");
      assert.equal(getTomorrowCivilDateInZone("Asia/Kolkata", yearEdge), "2027-01-02");
      assert.equal(getCurrentCivilDateInZone("America/New_York", yearEdge), "2026-12-31");
      assert.equal(getTomorrowCivilDateInZone("America/New_York", yearEdge), "2027-01-01");

      // Leap year 2024-02-28 -> 2024-02-29 -> 2024-03-01
      const leapEve = new Date("2024-02-28T10:00:00Z");
      assert.equal(getTomorrowCivilDateInZone("Asia/Kolkata", leapEve), "2024-02-29");
      const leapDay = new Date("2024-02-29T10:00:00Z");
      assert.equal(getTomorrowCivilDateInZone("Asia/Kolkata", leapDay), "2024-03-01");

      // Month boundary 2026-04-30 -> 2026-05-01
      const monthEnd = new Date("2026-04-30T10:00:00Z");
      assert.equal(getTomorrowCivilDateInZone("Asia/Kolkata", monthEnd), "2026-05-01");
    });

    it("returns identical Rahu Kaal and sunrise/sunset for identical city+date with complete AM/PM format", () => {
      for (const date of ["2026-01-01", "2026-06-21", "2026-12-29", "2026-12-31", "2024-02-29"]) {
        for (const city of ["delhi", "mumbai", "london", "new_york"]) {
          const p1 = computeRealtimePanchang(city, date);
          const p2 = computeRealtimePanchang(city, date);
          assert.equal(p1.inauspiciousTimings.rahuKaal, p2.inauspiciousTimings.rahuKaal);
          assert.match(
            p1.inauspiciousTimings.rahuKaal,
            /^\d{2}:\d{2}\s(AM|PM)\s–\s\d{2}:\d{2}\s(AM|PM)$/,
            `Incomplete Rahu Kaal for ${city} on ${date}: ${p1.inauspiciousTimings.rahuKaal}`
          );
          assert.match(p1.sunTimes.sunrise, /^\d{2}:\d{2}\s(AM|PM)$/);
          assert.match(p1.sunTimes.sunset, /^\d{2}:\d{2}\s(AM|PM)$/);
        }
      }
    });

    it("uses Asia/Kolkata tomorrow helper on both EN & HI tomorrow routes and passes city id to PanchangService", () => {
      assert.ok(read("src/app/panchang/tomorrow/page.tsx").includes("getTomorrowCivilDateInZone"));
      assert.ok(read("src/app/hi/panchang/tomorrow/page.tsx").includes("getTomorrowCivilDateInZone"));
      const apiCode = read("src/app/api/panchang/route.ts");
      assert.ok(apiCode.includes("realtimePanchang.location.id"), "Passes location.id rather than timeZone");
    });
  });

  describe("5. Technical SEO: Sitemap, Metadata & Structured Data", () => {
    it("fixes broken /services/gemstones & /services/consultation sitemap URLs and excludes auth pages", () => {
      const urls = sitemapHandler().map((e) => e.url);
      assert.ok(urls.some((u) => u.endsWith("/services/gemstone")));
      assert.ok(urls.some((u) => u.endsWith("/services/live-consultation")));
      assert.ok(urls.some((u) => u.endsWith("/vastu")));
      assert.ok(urls.some((u) => u.endsWith("/cookie-policy")));
      assert.ok(!urls.some((u) => u.endsWith("/services/gemstones")));
      assert.ok(!urls.some((u) => u.endsWith("/services/consultation")));
      assert.ok(!urls.some((u) => u.endsWith("/login")));
      assert.ok(!urls.some((u) => u.endsWith("/signup")));
    });

    it("includes all 4 distinct Vastu services and Astro ₹1,051/₹2,100 in JSON-LD without ratings", () => {
      const lb = JSON.parse(LocalBusinessJsonLd({}).props.dangerouslySetInnerHTML.__html);
      const lbPrices = lb.hasOfferCatalog.itemListElement.map((o: { price: string }) => o.price);
      for (const p of ["1051", "2100", "2499", "4999", "9999", "15000", "501"]) {
        assert.ok(lbPrices.includes(p), `LocalBusinessJsonLd must include price ${p}`);
      }
      assert.equal(lb.aggregateRating, undefined);

      const cs = JSON.parse(ConsultationServicesJsonLd().props.dangerouslySetInnerHTML.__html);
      const serialized = JSON.stringify(cs);
      for (const p of ["1051", "2100", "2499", "4999", "9999", "15000", "25000", "501"]) {
        assert.ok(serialized.includes(`"${p}"`), `ConsultationServicesJsonLd must include price ${p}`);
      }
      // Enquiry-only Vastu services must NOT claim immediate InStock checkout availability
      const enquiryNames = ["Residential Vastu Shastra", "Corporate & Retail Vastu", "Industrial & Factory Vastu"];
      for (const item of cs.itemListElement) {
        if (enquiryNames.includes(item.name)) {
          assert.equal(item.offers?.availability, undefined, `${item.name} must not declare InStock availability`);
          assert.equal(item["@type"], "Service", `${item.name} should use Service schema`);
        }
      }
      assert.equal(cs.aggregateRating, undefined);
    });

    it("removes competitor keyword from root layout metadata", () => {
      const layout = read("src/app/layout.tsx");
      assert.ok(!/astrotalk/i.test(layout), "Root layout must not reference competitor brand name");
    });

    it("adds page-specific metadata layouts for high-priority client routes", () => {
      for (const rel of [
        "src/app/vastu/layout.tsx",
        "src/app/consult/layout.tsx",
        "src/app/services/layout.tsx",
        "src/app/contact/layout.tsx",
        "src/app/kundli-generator/layout.tsx",
        "src/app/kundli-matching/layout.tsx",
      ]) {
        const content = read(rel);
        assert.ok(content.includes("export const metadata"), `${rel} exports metadata`);
        assert.ok(content.includes("canonical:"), `${rel} declares canonical URL`);
      }
    });
  });

  describe("6. AI Assistant Consistency, Refund Policy & Language Detection", () => {
    it("quotes all four distinct Vastu prices and flat-fee no-fixed-duration rule in EN & HI", () => {
      const priceRes = queryKnowledgeBase("What are your consultation fees?");
      assert.equal(priceRes.language, "en");
      assert.ok(priceRes.answer.includes("1,051"));
      assert.ok(priceRes.answer.includes("1,049"));
      assert.ok(priceRes.answer.includes("2,499"));
      assert.ok(priceRes.answer.includes("4,999"));
      assert.ok(priceRes.answer.includes("9,999"));
      assert.ok(priceRes.answer.includes("15,000"));
      assert.ok(priceRes.answer.includes("25,000"));
      assert.ok(priceRes.answer.includes("no fixed time limit"));

      const hiRes = queryKnowledgeBase("परामर्श शुल्क कितना है?");
      assert.equal(hiRes.language, "hi");
      assert.ok(hiRes.answer.includes("1,051"));
      assert.ok(hiRes.answer.includes("2,499"));
      assert.ok(hiRes.answer.includes("4,999"));
      assert.ok(hiRes.answer.includes("9,999"));
      assert.ok(hiRes.answer.includes("15,000"));
    });

    it("detects English, Hindi, and Hinglish accurately across all regression phrases", () => {
      for (const q of [
        "What are your consultation fees?",
        "Are you available today?",
        "What is the price of a consultation?",
        "How can I book an appointment?",
        "What are your Vastu charges?",
      ]) {
        assert.equal(detectLanguage(q), "en", `Expected EN for: ${q}`);
      }

      for (const q of [
        "आपकी परामर्श फीस कितनी है?",
        "क्या आप आज उपलब्ध हैं?",
        "वास्तु परामर्श का शुल्क कितना है?",
      ]) {
        assert.equal(detectLanguage(q), "hi", `Expected HI for: ${q}`);
      }

      for (const q of [
        "Aapki consultation fees kitni hai?",
        "Aaj appointment available hai kya?",
        "Vastu consultation ka charge kya hai?",
        "Refund kitne din mein milega?",
      ]) {
        assert.equal(detectLanguage(q), "hinglish", `Expected Hinglish for: ${q}`);
      }
    });

    it("returns approved 4-hour rescheduling and 1-2 business day UPI refund policy across EN, HI, and Hinglish", () => {
      const cases: Array<{ q: string; lang: "en" | "hi" | "hinglish"; mustMatch: RegExp[] }> = [
        { q: "What is your refund policy?", lang: "en", mustMatch: [/4 hours/, /1-2 business days/, /24-48/, /24 hours/, /\/refund-policy/] },
        { q: "How many hours before can I reschedule?", lang: "en", mustMatch: [/4 hours/, /1-2 business days/] },
        { q: "How long does a refund take?", lang: "en", mustMatch: [/1-2 business days/, /24-48/] },
        { q: "Can I change my appointment?", lang: "en", mustMatch: [/4 hours/, /reschedule/i] },
        { q: "मुझे रिफंड कितने दिन में मिलेगा?", lang: "hi", mustMatch: [/1-2 कार्यदिवस/, /4 घंटे/, /\/refund-policy/] },
        { q: "अपॉइंटमेंट कितने घंटे पहले बदल सकते हैं?", lang: "hi", mustMatch: [/4 घंटे/, /1-2 कार्यदिवस/] },
        { q: "Refund kitne din mein milega?", lang: "hinglish", mustMatch: [/1-2 business days/, /4 ghante/, /\/refund-policy/] },
        { q: "Appointment reschedule kaise kar sakte hain?", lang: "hinglish", mustMatch: [/4 ghante/, /1-2 business days/] },
      ];
      for (const c of cases) {
        const res = queryKnowledgeBase(c.q);
        assert.equal(res.intent, "refund_policy", `Intent mismatch for: ${c.q}`);
        assert.equal(res.language, c.lang, `Language mismatch for: ${c.q}`);
        assert.ok(!/(?<!\d)2 hours\b|(?<!\d)2 ghante\b|(?<!\d)2 घंटे|(?<!\d)2-3 business days|(?<!\d)2-3 कार्यदिवस/.test(res.answer), `Outdated policy leaked for: ${c.q}`);
        for (const rx of c.mustMatch) {
          assert.match(res.answer, rx, `Missing ${rx} for: ${c.q}`);
        }
      }
    });
  });
});
