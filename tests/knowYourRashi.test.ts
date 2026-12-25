import { test, describe, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import {
  calculateRashiProfile,
  RashiValidationError,
} from "../src/lib/astrology/rashiCalculator";
import { calculateKundli } from "../src/lib/astrology/chartCalculations";
import { localDateTimeToUtcMs } from "../src/lib/astrology/timezone";
import { POST as rashiCalculatePost } from "../src/app/api/rashi/calculate/route";
import {
  GET as adminLeadsGet,
  DELETE as adminLeadsDelete,
} from "../src/app/api/admin/leads/route";
import { GET as adminLeadsExportGet } from "../src/app/api/admin/leads/export/route";
import { KundliLeadService } from "../src/lib/services/kundliLeadService";
import { __setTestAuthUser } from "../src/lib/auth/serverAuth";
import {
  CONSENT_STORAGE_KEY,
  trackRashiGenerated,
} from "../src/lib/analytics/trackEvent";
import { prisma } from "../src/lib/db/prisma";

interface RefCase {
  id: string;
  category: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
  note: string;
  historicalOffsetHours: number;
  expected: {
    source: string;
    rashi: string;
    nakshatra: string;
    pada: number;
    lagna: string;
    westernSunSign: string;
    moonSidDeg: number;
    sunTropDeg: number;
    ascSidDeg: number;
    ayanamsaDeg: number;
  };
}

const fixturePath = path.join(
  process.cwd(),
  "tests/fixtures/rashiReferenceCases.json"
);
const referenceCases: RefCase[] = JSON.parse(
  fs.readFileSync(fixturePath, "utf-8")
);

function shortestAngleDiffDeg(a: number, b: number): number {
  let diff = a - b;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

describe("Know Your Rashi — Swiss Ephemeris Accuracy & Kundli Parity", () => {
  test("verifies at least 30 independent reference cases spanning 1940–present, foreign cities, DST, midnight, and boundaries", () => {
    assert.ok(
      referenceCases.length >= 30,
      `Expected >= 30 reference cases, got ${referenceCases.length}`
    );

    const foreignZones = new Set(
      referenceCases
        .map((c) => c.timezoneId)
        .filter((tz) => tz !== "Asia/Kolkata")
    );
    assert.ok(
      foreignZones.size >= 5,
      `Expected >= 5 foreign timezones, got ${foreignZones.size}`
    );

    const boundaryCases = referenceCases.filter((c) =>
      c.category.toLowerCase().includes("boundary")
    );
    assert.ok(
      boundaryCases.length >= 8,
      `Expected >= 8 near-boundary cases, got ${boundaryCases.length}`
    );
  });

  test("all 38 reference cases match Swiss Ephemeris AND agree 100% with calculateKundli()", () => {
    for (const ref of referenceCases) {
      const rashiResult = calculateRashiProfile({
        birthDate: ref.birthDate,
        birthTime: ref.birthTime,
        timeUnknown: false,
        birthPlace: ref.birthPlace,
        latitude: ref.latitude,
        longitude: ref.longitude,
        timezoneId: ref.timezoneId,
      });

      // 1. Historical IANA offset matches Swiss Ephemeris reference
      assert.equal(
        rashiResult.inputs.historicalOffsetHours,
        ref.historicalOffsetHours,
        `${ref.id}: historical offset mismatch`
      );

      // 2. Matches independent Swiss Ephemeris discrete outputs
      assert.equal(
        rashiResult.rashi.signs[0].english,
        ref.expected.rashi,
        `${ref.id}: Rashi mismatch`
      );
      assert.equal(
        rashiResult.nakshatra.items[0].name,
        ref.expected.nakshatra,
        `${ref.id}: Nakshatra mismatch`
      );
      assert.equal(
        rashiResult.nakshatra.items[0].pada,
        ref.expected.pada,
        `${ref.id}: Pada mismatch`
      );
      assert.equal(
        rashiResult.lagna?.english,
        ref.expected.lagna,
        `${ref.id}: Lagna mismatch`
      );
      assert.equal(
        rashiResult.westernSunSign.signs[0].english,
        ref.expected.westernSunSign,
        `${ref.id}: Western Sun Sign mismatch`
      );

      // 3. Sub-5-arcsecond agreement on raw ecliptic longitudes
      const moonDiffArcSec = Math.abs(
        shortestAngleDiffDeg(
          rashiResult.rashi.moonSiderealLongitude!,
          ref.expected.moonSidDeg
        ) * 3600
      );
      const sunDiffArcSec = Math.abs(
        shortestAngleDiffDeg(
          rashiResult.westernSunSign.sunTropicalLongitude!,
          ref.expected.sunTropDeg
        ) * 3600
      );
      const ascDiffArcSec = Math.abs(
        shortestAngleDiffDeg(
          (rashiResult.lagna!.number - 1) * 30 +
            rashiResult.lagna!.degreesInSign!,
          ref.expected.ascSidDeg
        ) * 3600
      );
      assert.ok(
        moonDiffArcSec < 5,
        `${ref.id}: Moon sidereal diff ${moonDiffArcSec.toFixed(2)}" >= 5"`
      );
      assert.ok(
        sunDiffArcSec < 3,
        `${ref.id}: Sun tropical diff ${sunDiffArcSec.toFixed(2)}" >= 3"`
      );
      assert.ok(
        ascDiffArcSec < 2,
        `${ref.id}: Ascendant sidereal diff ${ascDiffArcSec.toFixed(2)}" >= 2"`
      );

      // 4. 100% parity with Janam Kundli generator (calculateKundli)
      const kundli = calculateKundli({
        name: ref.id,
        gender: "other",
        birthDate: ref.birthDate,
        birthTime: ref.birthTime,
        birthPlace: ref.birthPlace,
        latitude: ref.latitude,
        longitude: ref.longitude,
        timezone: ref.historicalOffsetHours,
        timezoneId: ref.timezoneId,
      });

      assert.equal(
        kundli.moonSign,
        rashiResult.rashi.signs[0].english,
        `${ref.id}: Kundli vs Rashi Moon Sign disagreement`
      );
      assert.equal(
        kundli.nakshatra,
        rashiResult.nakshatra.items[0].name,
        `${ref.id}: Kundli vs Rashi Nakshatra disagreement`
      );
      assert.equal(
        kundli.charanPada,
        rashiResult.nakshatra.items[0].pada,
        `${ref.id}: Kundli vs Rashi Pada disagreement`
      );
      assert.equal(
        kundli.ascendant.rashiName,
        rashiResult.lagna?.english,
        `${ref.id}: Kundli vs Rashi Lagna disagreement`
      );
    }
  });

  test("all near-boundary cases (REF-29..REF-38) emit boundary proximity warnings", () => {
    const boundaryRefs = referenceCases.filter((c) =>
      c.category.toLowerCase().includes("boundary")
    );
    for (const ref of boundaryRefs) {
      const res = calculateRashiProfile({
        birthDate: ref.birthDate,
        birthTime: ref.birthTime,
        timeUnknown: false,
        birthPlace: ref.birthPlace,
        latitude: ref.latitude,
        longitude: ref.longitude,
        timezoneId: ref.timezoneId,
      });
      assert.ok(
        res.boundaryWarnings.length > 0,
        `${ref.id} (${ref.category}) must emit at least one boundary warning`
      );
      for (const w of res.boundaryWarnings) {
        assert.ok(w.messageEn.toLowerCase().includes("confirm"), "EN warning asks to confirm birth time");
        assert.ok(w.messageHi.includes("पुष्टि"), "HI warning asks to confirm birth time");
      }
    }
  });

  test("handles historical IANA DST rules including India wartime DST, UK 1969 BST, US fall-back/spring-forward, and Sydney AEDT/AEST", () => {
    // India wartime DST (+6:30) in 1943 vs standard (+5:30) on 1945-10-16
    assert.equal(localDateTimeToUtcMs(1943, 7, 1, 12, 0, 0, "Asia/Kolkata").offsetHours, 6.5);
    assert.equal(localDateTimeToUtcMs(1945, 10, 16, 12, 0, 0, "Asia/Kolkata").offsetHours, 5.5);

    // UK 1968-1971 British Standard Time (+1 in winter) vs normal GMT (0) and BST (+1)
    assert.equal(localDateTimeToUtcMs(1969, 12, 15, 23, 45, 0, "Europe/London").offsetHours, 1);
    assert.equal(localDateTimeToUtcMs(1995, 1, 15, 0, 25, 0, "Europe/London").offsetHours, 0);
    assert.equal(localDateTimeToUtcMs(1995, 7, 15, 16, 10, 0, "Europe/London").offsetHours, 1);

    // US DST fall-back ambiguous hour (2023-11-05 01:30 America/New_York)
    const ambiguous = calculateRashiProfile({
      birthDate: "2023-11-05",
      birthTime: "01:30",
      timeUnknown: false,
      birthPlace: "New York, USA",
      latitude: 40.7128,
      longitude: -74.006,
      timezoneId: "America/New_York",
    });
    assert.equal(ambiguous.inputs.isAmbiguousLocalTime, true);
    assert.ok(ambiguous.inputs.dstTransitionNote !== null);

    // US DST spring-forward non-existent hour (2024-03-10 02:30 America/New_York)
    const gap = calculateRashiProfile({
      birthDate: "2024-03-10",
      birthTime: "02:30",
      timeUnknown: false,
      birthPlace: "New York, USA",
      latitude: 40.7128,
      longitude: -74.006,
      timezoneId: "America/New_York",
    });
    assert.equal(gap.inputs.isNonExistentLocalTime, true);
    assert.ok(gap.inputs.dstTransitionNote !== null);

    // Southern hemisphere Sydney AEDT (+11) vs AEST (+10)
    assert.equal(localDateTimeToUtcMs(2005, 1, 15, 8, 30, 0, "Australia/Sydney").offsetHours, 11);
    assert.equal(localDateTimeToUtcMs(2005, 7, 15, 8, 30, 0, "Australia/Sydney").offsetHours, 10);
  });
});

describe("Know Your Rashi — Unknown Birth Time & Validation", () => {
  test("unknown time on a single-sign day shows ONE Rashi, omits Lagna, and never guesses Pada", () => {
    // 1950-09-17 Vadnagar: Moon is deep inside Scorpio (~213°-226° all day IST)
    const res = calculateRashiProfile({
      birthDate: "1950-09-17",
      birthTime: null,
      timeUnknown: true,
      birthPlace: "Vadnagar, Gujarat, India",
      latitude: 23.7833,
      longitude: 72.6333,
      timezoneId: "Asia/Kolkata",
    });

    assert.equal(res.rashi.uncertain, false);
    assert.equal(res.rashi.signs.length, 1);
    assert.equal(res.rashi.signs[0].english, "Scorpio");
    assert.equal(res.lagna, null);
    assert.ok(res.lagnaNoteEn && res.lagnaNoteHi);
    if (res.nakshatra.items.length === 1) {
      assert.ok(res.nakshatra.items[0].padaRange, "Must show Pada range rather than guessing single Pada");
    }
  });

  test("unknown time on a Moon transition day (2025-05-13 IST) shows BOTH Libra & Scorpio with exact transition time and NO Lagna", () => {
    const res = calculateRashiProfile({
      birthDate: "2025-05-13",
      birthTime: null,
      timeUnknown: true,
      birthPlace: "New Delhi, India",
      latitude: 28.6139,
      longitude: 77.209,
      timezoneId: "Asia/Kolkata",
    });

    assert.equal(res.rashi.uncertain, true);
    assert.equal(res.rashi.signs.length, 2);
    assert.equal(res.rashi.signs[0].english, "Libra");
    assert.equal(res.rashi.signs[1].english, "Scorpio");
    assert.equal(res.rashi.transitions.length, 1);
    assert.ok(
      res.rashi.transitions[0].localTime24 === "02:27" ||
        res.rashi.transitions[0].localTime24 === "02:28",
      `Expected Moon transition around 02:27 IST, got ${res.rashi.transitions[0].localTime24}`
    );
    assert.equal(res.lagna, null);
    assert.ok(res.rashi.noteEn?.toLowerCase().includes("birth time is needed"));
    assert.ok(res.rashi.noteHi?.includes("जन्म समय आवश्यक है"));
  });

  test("unknown time on a Nakshatra transition day (1986-06-23 IST) shows BOTH Nakshatras with transition time", () => {
    const res = calculateRashiProfile({
      birthDate: "1986-06-23",
      birthTime: null,
      timeUnknown: true,
      birthPlace: "Bengaluru, India",
      latitude: 12.9716,
      longitude: 77.5946,
      timezoneId: "Asia/Kolkata",
    });

    assert.equal(res.nakshatra.uncertain, true);
    assert.equal(res.nakshatra.items.length, 2);
    assert.equal(res.nakshatra.items[0].name, "Purva Ashadha");
    assert.equal(res.nakshatra.items[1].name, "Uttara Ashadha");
    assert.equal(res.nakshatra.transitions.length, 1);
    assert.equal(res.nakshatra.transitions[0].localTime24, "16:44");
    assert.equal(res.lagna, null);
  });

  test("unknown time on spring equinox (2026-03-20 Tokyo) shows Western Sun crossing Pisces -> Aries", () => {
    const res = calculateRashiProfile({
      birthDate: "2026-03-20",
      birthTime: null,
      timeUnknown: true,
      birthPlace: "Tokyo, Japan",
      latitude: 35.6762,
      longitude: 139.6503,
      timezoneId: "Asia/Tokyo",
    });

    assert.equal(res.westernSunSign.uncertain, true);
    assert.equal(res.westernSunSign.signs.length, 2);
    assert.equal(res.westernSunSign.signs[0].english, "Pisces");
    assert.equal(res.westernSunSign.signs[1].english, "Aries");
    assert.equal(res.westernSunSign.transitions.length, 1);
    assert.equal(res.lagna, null);
  });

  test("rejects future dates, year < 1900, invalid calendar dates, missing time, invalid coords & timezone", () => {
    const base = {
      birthDate: "1995-10-24",
      birthTime: "14:35",
      timeUnknown: false,
      birthPlace: "New Delhi, India",
      latitude: 28.6139,
      longitude: 77.209,
      timezoneId: "Asia/Kolkata",
      now: new Date("2026-12-25T10:00:00Z"),
    };

    assert.throws(
      () => calculateRashiProfile({ ...base, birthDate: "2027-01-01" }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "FUTURE_DATE"
    );
    assert.throws(
      () => calculateRashiProfile({ ...base, birthDate: "1899-12-31" }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "YEAR_OUT_OF_RANGE"
    );
    assert.throws(
      () => calculateRashiProfile({ ...base, birthDate: "2023-02-29" }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "INVALID_DATE"
    );
    assert.throws(
      () => calculateRashiProfile({ ...base, birthTime: "" }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "INVALID_TIME"
    );
    assert.throws(
      () => calculateRashiProfile({ ...base, latitude: 120 }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "INVALID_PLACE"
    );
    assert.throws(
      () => calculateRashiProfile({ ...base, timezoneId: "Mars/Olympus_Mons" }),
      (e: unknown) => e instanceof RashiValidationError && e.code === "INVALID_TIMEZONE"
    );
  });
});

describe("Know Your Rashi API, Unified Lead History, RBAC & Consent-Gated Analytics", () => {
  const rashiPhone = "+919800011223";
  const dedupPhone = "+919800044556";

  async function cleanupTestLeads() {
    __setTestAuthUser(null);
    if (prisma?.kundliLead) {
      await prisma.kundliLead.deleteMany({
        where: { phone: { in: [rashiPhone, dedupPhone] } },
      });
    }
    if (prisma?.auditLog) {
      await prisma.auditLog.deleteMany({
        where: {
          actorEmail: "owner-test-rashi@example.com",
        },
      });
    }
  }

  beforeEach(cleanupTestLeads);
  after(cleanupTestLeads);

  function buildReq(body: Record<string, unknown>, ip = "10.10.20.30") {
    return new NextRequest("http://localhost:3000/api/rashi/calculate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify(body),
    });
  }

  test("refuses unticked consent, honeypot spam, and suspiciously fast submissions with NO result", async () => {
    const validBase = {
      name: "Ananya Sharma",
      phone: rashiPhone,
      birthDate: "1995-10-24",
      birthTime: "14:35",
      timeUnknown: false,
      birthPlace: "New Delhi, India",
      latitude: 28.6139,
      longitude: 77.209,
      timezoneId: "Asia/Kolkata",
      consentGiven: true,
      formRenderedAt: Date.now() - 5000,
      language: "en",
    };

    // 1. Unticked consent
    const r1 = await rashiCalculatePost(buildReq({ ...validBase, consentGiven: false }, "10.0.1.1"));
    assert.equal(r1.status, 400);
    const j1 = await r1.json();
    assert.equal(j1.success, false);
    assert.equal(j1.code, "CONSENT_REQUIRED");
    assert.equal(j1.result, undefined);

    // 2. Honeypot
    const r2 = await rashiCalculatePost(buildReq({ ...validBase, website_hp: "http://spam.invalid" }, "10.0.1.2"));
    assert.equal(r2.status, 400);
    const j2 = await r2.json();
    assert.equal(j2.success, false);
    assert.equal(j2.result, undefined);

    // 3. Fast bot velocity
    const r3 = await rashiCalculatePost(buildReq({ ...validBase, formRenderedAt: Date.now() - 100 }, "10.0.1.3"));
    assert.equal(r3.status, 400);
    const j3 = await r3.json();
    assert.equal(j3.success, false);
    assert.equal(j3.result, undefined);
  });

  test("valid submission saves RASHI lead once, records consent version, and merges Kundli + Rashi under ONE phone row", async () => {
    // 1. First submit via Kundli Lead
    await KundliLeadService.captureLead({
      name: "Rohan Mehta",
      phone: dedupPhone,
      birthDate: "1995-01-15",
      birthTime: "00:25",
      birthPlace: "London, United Kingdom",
      latitude: 51.5074,
      longitude: -0.1278,
      timezone: 0,
      timezoneId: "Europe/London",
      source: "KUNDLI",
      sourcePage: "/kundli-generator",
      rashi: "Gemini",
      nakshatra: "Ardra (Pada 1)",
      lagna: "Virgo",
      consentGiven: true,
      consentText: KundliLeadService.DEFAULT_CONSENT_TEXT,
    });

    // 2. Same phone uses /api/rashi/calculate with unknown birth time
    const res = await rashiCalculatePost(
      buildReq(
        {
          name: "Rohan Mehta",
          phone: dedupPhone,
          birthDate: "2025-05-13",
          birthTime: null,
          timeUnknown: true,
          birthPlace: "New Delhi, India",
          latitude: 28.6139,
          longitude: 77.209,
          timezoneId: "Asia/Kolkata",
          consentGiven: true,
          consentVersion: KundliLeadService.RASHI_CONSENT_VERSION,
          formRenderedAt: Date.now() - 5000,
          language: "en",
        },
        "10.0.2.5"
      )
    );

    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.leadSaved, true);
    assert.equal(json.leadIsUpdate, true);
    assert.equal(json.result.rashi.uncertain, true);
    assert.equal(json.result.lagna, null);

    // 3. Assert strictly ONE DB row for dedupPhone with merged sources & history
    const rows = await prisma.kundliLead.findMany({
      where: { phone: dedupPhone },
    });
    assert.equal(rows.length, 1, "Same phone must produce ONE unified lead row");
    const row = rows[0];
    assert.equal(row.source, "RASHI");
    assert.deepEqual([...row.sources].sort(), ["KUNDLI", "RASHI"]);
    assert.equal(row.timeUnknown, true);
    assert.equal(row.lagna, null);
    assert.equal(row.consentVersion, KundliLeadService.RASHI_CONSENT_VERSION);
    assert.ok(row.rashi?.includes("Libra") && row.rashi?.includes("Scorpio"));

    const history = Array.isArray(row.toolHistory) ? row.toolHistory : [];
    assert.equal(history.length, 2, "toolHistory must contain both KUNDLI and RASHI uses");
  });

  test("refuses non-owners on Admin Leads API & export, and allows Owner to filter RASHI + export audit-logged CSV", async () => {
    // Seed one RASHI lead
    const r = await rashiCalculatePost(
      buildReq(
        {
          name: "Priya Kapoor",
          phone: rashiPhone,
          birthDate: "1950-09-17",
          birthTime: "11:00",
          timeUnknown: false,
          birthPlace: "Vadnagar, Gujarat, India",
          latitude: 23.7833,
          longitude: 72.6333,
          timezoneId: "Asia/Kolkata",
          consentGiven: true,
          formRenderedAt: Date.now() - 4000,
          language: "hi",
        },
        "10.0.3.9"
      )
    );
    assert.equal(r.status, 200);
    const { leadId } = await r.json();
    assert.ok(leadId);

    // 1. Unauthenticated -> 403
    __setTestAuthUser({ isAuthenticated: false });
    assert.equal(
      (await adminLeadsGet(new NextRequest("http://localhost:3000/api/admin/leads?source=RASHI"))).status,
      403
    );
    assert.equal(
      (await adminLeadsExportGet(new NextRequest("http://localhost:3000/api/admin/leads/export?source=RASHI"))).status,
      403
    );

    // 2. Staff (non-owner) -> 403
    __setTestAuthUser({
      isAuthenticated: true,
      email: "staff-helper@example.com",
      role: "STAFF",
      isAdmin: true,
      isOwner: false,
      permissions: ["blogs", "testimonials"],
    });
    assert.equal(
      (await adminLeadsGet(new NextRequest("http://localhost:3000/api/admin/leads?source=RASHI"))).status,
      403
    );
    assert.equal(
      (await adminLeadsExportGet(new NextRequest("http://localhost:3000/api/admin/leads/export?source=RASHI"))).status,
      403
    );
    assert.equal(
      (await adminLeadsDelete(new NextRequest(`http://localhost:3000/api/admin/leads?id=${leadId}`, { method: "DELETE" }))).status,
      403
    );

    // 3. Owner -> 200, filter source=RASHI, export CSV, audit log created
    __setTestAuthUser({
      isAuthenticated: true,
      email: "aapkaastro1606@gmail.com",
      role: "OWNER",
      isAdmin: true,
      isOwner: true,
    });

    const listRes = await adminLeadsGet(
      new NextRequest("http://localhost:3000/api/admin/leads?source=RASHI&search=Scorpio")
    );
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.success, true);
    assert.ok(listData.leads.some((l: { id: string }) => l.id === leadId));
    assert.ok(listData.stats.rashiCount >= 1);

    const exportRes = await adminLeadsExportGet(
      new NextRequest("http://localhost:3000/api/admin/leads/export?source=RASHI")
    );
    assert.equal(exportRes.status, 200);
    const csv = await exportRes.text();
    assert.ok(csv.includes("Lead ID,Name,Phone"), "Must preserve leading CSV headers");
    assert.ok(csv.includes("Rashi"), "CSV must include Rashi column");
    assert.ok(csv.includes("Nakshatra"), "CSV must include Nakshatra column");
    assert.ok(csv.includes("Priya Kapoor"), "CSV must contain the RASHI lead");
    assert.ok(csv.includes("Scorpio"), "CSV must include calculated Rashi");
  });

  test("trackRashiGenerated fires only with analytics consent and contains zero personal data", () => {
    const events: Array<{ name: string; params: Record<string, unknown> }> = [];
    const store = new Map<string, string>();
    const prevWindow = (globalThis as Record<string, unknown>).window;
    const prevLocalStorage = (globalThis as Record<string, unknown>).localStorage;

    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };
    (globalThis as Record<string, unknown>).window = {
      location: {
        href: "https://aapkaastro.com/know-your-rashi?name=SecretUser&phone=9999999999",
        pathname: "/know-your-rashi",
      },
      gtag: (_cmd: string, name: string, params: Record<string, unknown>) => {
        events.push({ name, params });
      },
    };

    try {
      // Without consent -> must NOT fire
      assert.equal(
        trackRashiGenerated({
          timeUnknown: false,
          hasLagna: true,
          rashiUncertain: false,
          hasBoundaryWarning: false,
          language: "en",
        }),
        false
      );
      assert.equal(events.length, 0);

      // With denied consent -> must NOT fire
      store.set(CONSENT_STORAGE_KEY, "denied");
      assert.equal(
        trackRashiGenerated({
          timeUnknown: false,
          hasLagna: true,
          rashiUncertain: false,
          hasBoundaryWarning: false,
          language: "en",
        }),
        false
      );
      assert.equal(events.length, 0);

      // With granted consent -> fires "rashi_generated" with zero PII
      store.set(CONSENT_STORAGE_KEY, "granted");
      assert.equal(
        trackRashiGenerated({
          timeUnknown: true,
          hasLagna: false,
          rashiUncertain: true,
          hasBoundaryWarning: true,
          language: "hi",
        }),
        true
      );
      assert.equal(events.length, 1);
      assert.equal(events[0].name, "rashi_generated");
      const serialized = JSON.stringify(events[0].params);
      assert.ok(!serialized.includes("SecretUser"), "Must strip name from analytics payload/URL");
      assert.ok(!serialized.includes("9999999999"), "Must strip phone from analytics payload/URL");
    } finally {
      (globalThis as Record<string, unknown>).window = prevWindow;
      (globalThis as Record<string, unknown>).localStorage = prevLocalStorage;
    }
  });
});
