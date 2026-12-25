/**
 * ============================================================================
 * UNIFIED RASHI (VEDIC MOON SIGN), NAKSHATRA, LAGNA & WESTERN SUN SIGN ENGINE
 * ============================================================================
 * Uses the EXACT SAME astronomical engine (astronomy-engine), Lahiri Ayanamsa,
 * and sidereal formulas as the Janam Kundli generator (ephemeris.ts &
 * chartCalculations.ts), so the two tools can never disagree.
 *
 * - NO AI / LLM
 * - NO fixed calendar date ranges for Western Sun Sign (computed from actual
 *   tropical solar ecliptic longitude at birth)
 * - NO guessing when birth time is unknown or near a sign/nakshatra boundary
 * - NO predictions or guaranteed-accuracy claims
 * - Sign descriptions are marked as drafts pending client review & approval
 */

import {
  getAscendant,
  getLahiriAyanamsa,
  getMoonLongitude,
  getSunLongitude,
  NAKSHATRAS,
  normalize360,
  RASHI_NAMES,
} from "./ephemeris";
import {
  formatHHMMInTimeZone,
  formatOffsetLabel,
  formatTimeInTimeZone,
  getTodayInTimeZone,
  isValidCalendarDate,
  isValidIanaTimeZone,
  isValidTimeOfDay,
  localDateTimeToUtcMs,
  utcMsToJulianDay,
} from "./timezone";

export const BOUNDARY_WARNING_MINUTES = 10;
export const MIN_BIRTH_YEAR = 1900;

export interface BilingualText {
  en: string;
  hi: string;
}

export interface SignInfo {
  number: number; // 1..12
  english: string;
  sanskrit: string;
  hindi: string;
  symbol: string;
  element: BilingualText;
  lord: BilingualText;
  degreesInSign?: number;
  degreeFormatted?: string;
  /** Neutral draft description pending client approval; zero predictions. */
  draftDescription: BilingualText;
  isDraft: true;
}

export interface NakshatraInfo {
  number: number; // 1..27
  name: string;
  hindi: string;
  lord: BilingualText;
  pada?: number; // 1..4 when uniquely known
  padaRange?: { start: number; end: number }; // When birth time unknown and Moon moves across padas
  degreesInNakshatra?: number;
}

export interface TransitionEvent<T> {
  utcMs: number;
  localTime24: string; // e.g. "14:22"
  localTimeLabel: string; // e.g. "2:22 PM (UTC+5:30)"
  localTimeLabelHi: string; // e.g. "2:22 PM (UTC+5:30)"
  from: T;
  to: T;
}

export interface BoundaryWarning {
  field: "rashi" | "nakshatra" | "pada" | "lagna" | "westernSunSign";
  direction: "earlier" | "later";
  minutesToBoundary: number; // Rounded up to whole minute >= 1
  exactBoundaryUtcMs: number;
  exactBoundaryLocalTime: string;
  currentValueEn: string;
  currentValueHi: string;
  adjacentValueEn: string;
  adjacentValueHi: string;
  messageEn: string;
  messageHi: string;
}

export interface RashiCalculationInput {
  birthDate: string; // YYYY-MM-DD
  birthTime?: string | null; // HH:MM or HH:MM:SS (required unless timeUnknown=true)
  timeUnknown: boolean;
  birthPlace: string;
  latitude: number;
  longitude: number;
  timezoneId: string; // IANA timezone ID, e.g. "Asia/Kolkata"
  /** Optional clock override for deterministic tests */
  now?: Date;
}

export interface RashiCalculationResult {
  inputs: {
    birthDate: string;
    birthTime: string | null;
    timeUnknown: boolean;
    birthPlace: string;
    latitude: number;
    longitude: number;
    timezoneId: string;
    historicalOffsetHours: number;
    historicalOffsetLabel: string;
    dstTransitionNote: BilingualText | null;
    isAmbiguousLocalTime: boolean;
    isNonExistentLocalTime: boolean;
  };
  ayanamsa: {
    degrees: number;
    formatted: string;
    system: "Chitra Paksha Lahiri (True)";
  };
  /** Vedic Moon Sign (Chandra Rashi) — sidereal longitude via Lahiri ayanamsa */
  rashi: {
    uncertain: boolean; // True when Moon changes sign during the birth day (unknown time)
    signs: SignInfo[]; // 1 item normally; 2+ when uncertain across the day
    transitions: TransitionEvent<Pick<SignInfo, "number" | "english" | "sanskrit" | "hindi">>[];
    moonSiderealLongitude?: number;
    moonTropicalLongitude?: number;
    noteEn?: string;
    noteHi?: string;
  };
  /** Vedic Nakshatra & Pada — sidereal Moon division (13°20' per nakshatra, 3°20' per pada) */
  nakshatra: {
    uncertain: boolean;
    items: NakshatraInfo[];
    transitions: TransitionEvent<Pick<NakshatraInfo, "number" | "name" | "hindi">>[];
    noteEn?: string;
    noteHi?: string;
  };
  /** Lagna (Vedic Sidereal Ascendant) — null whenever birth time is unknown */
  lagna: SignInfo | null;
  lagnaNoteEn?: string;
  lagnaNoteHi?: string;
  /** Western Tropical Sun Sign — computed from actual tropical solar longitude, NOT fixed date ranges */
  westernSunSign: {
    uncertain: boolean;
    signs: SignInfo[];
    transitions: TransitionEvent<Pick<SignInfo, "number" | "english" | "sanskrit" | "hindi">>[];
    sunTropicalLongitude?: number;
    noteEn?: string;
    noteHi?: string;
  };
  /** Sidereal (Vedic) Sun Sign for explaining why Western & Vedic differ */
  vedicSunSign: {
    uncertain: boolean;
    signs: Pick<SignInfo, "number" | "english" | "sanskrit" | "hindi" | "degreeFormatted">[];
    sunSiderealLongitude?: number;
  };
  /** Warnings when entered time is within ±BOUNDARY_WARNING_MINUTES of a sign/nakshatra/pada/lagna change */
  boundaryWarnings: BoundaryWarning[];
  /** Compact summary strings for lead persistence & Admin table */
  summary: {
    rashiLabel: string;
    nakshatraLabel: string;
    lagnaLabel: string | null;
    westernSunSignLabel: string;
  };
  /** Plain explanation of why Vedic Rashi and Western Sun Sign differ */
  explanation: BilingualText;
  /** Explicit draft notice for sign descriptions pending client sign-off */
  descriptionsDraftNotice: BilingualText;
}

export class RashiValidationError extends Error {
  public readonly code: string;
  public readonly messageEn: string;
  public readonly messageHi: string;

  constructor(code: string, messageEn: string, messageHi: string) {
    super(messageEn);
    this.name = "RashiValidationError";
    this.code = code;
    this.messageEn = messageEn;
    this.messageHi = messageHi;
  }
}

const ELEMENT_LABELS: Record<"Fire" | "Earth" | "Air" | "Water", BilingualText> = {
  Fire: { en: "Fire", hi: "अग्नि" },
  Earth: { en: "Earth", hi: "पृथ्वी" },
  Air: { en: "Air", hi: "वायु" },
  Water: { en: "Water", hi: "जल" },
};

const PLANET_LABELS: Record<string, BilingualText> = {
  Sun: { en: "Sun (Surya)", hi: "सूर्य" },
  Moon: { en: "Moon (Chandra)", hi: "चन्द्र" },
  Mars: { en: "Mars (Mangal)", hi: "मंगल" },
  Mercury: { en: "Mercury (Budh)", hi: "बुध" },
  Jupiter: { en: "Jupiter (Guru)", hi: "बृहस्पति" },
  Venus: { en: "Venus (Shukra)", hi: "शुक्र" },
  Saturn: { en: "Saturn (Shani)", hi: "शनि" },
  Rahu: { en: "Rahu", hi: "राहु" },
  Ketu: { en: "Ketu", hi: "केतु" },
};

/**
 * Neutral, non-predictive DRAFT sign descriptions for client review & approval.
 * Strictly no predictions, no guarantees, no fate claims.
 */
const DRAFT_RASHI_DESCRIPTIONS: Record<number, BilingualText> = {
  1: {
    en: "Draft description (pending client approval): Mesha is traditionally associated with initiative, directness, and the Fire element. Ruled by Mars in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): मेष राशि पारंपरिक रूप से अग्नि तत्व, पहल और स्पष्टता से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी मंगल है।",
  },
  2: {
    en: "Draft description (pending client approval): Vrishabha is traditionally associated with steadiness, patience, and the Earth element. Ruled by Venus in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): वृषभ राशि पारंपरिक रूप से पृथ्वी तत्व, स्थिरता और धैर्य से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी शुक्र है।",
  },
  3: {
    en: "Draft description (pending client approval): Mithuna is traditionally associated with curiosity, communication, and the Air element. Ruled by Mercury in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): मिथुन राशि पारंपरिक रूप से वायु तत्व, संवाद और जिज्ञासा से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी बुध है।",
  },
  4: {
    en: "Draft description (pending client approval): Karka is traditionally associated with sensitivity, care, and the Water element. Ruled by the Moon in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): कर्क राशि पारंपरिक रूप से जल तत्व, संवेदनशीलता और देखभाल से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी चन्द्र है।",
  },
  5: {
    en: "Draft description (pending client approval): Simha is traditionally associated with warmth, self-expression, and the Fire element. Ruled by the Sun in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): सिंह राशि पारंपरिक रूप से अग्नि तत्व, आत्म-अभिव्यक्ति और नेतृत्व भावना से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी सूर्य है।",
  },
  6: {
    en: "Draft description (pending client approval): Kanya is traditionally associated with careful observation, order, and the Earth element. Ruled by Mercury in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): कन्या राशि पारंपरिक रूप से पृथ्वी तत्व, सूक्ष्म अवलोकन और व्यवस्था से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी बुध है।",
  },
  7: {
    en: "Draft description (pending client approval): Tula is traditionally associated with balance, fairness, and the Air element. Ruled by Venus in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): तुला राशि पारंपरिक रूप से वायु तत्व, संतुलन और सामंजस्य से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी शुक्र है।",
  },
  8: {
    en: "Draft description (pending client approval): Vrishchika is traditionally associated with depth, focus, and the Water element. Ruled by Mars in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): वृश्चिक राशि पारंपरिक रूप से जल तत्व, गहनता और एकाग्रता से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी मंगल है।",
  },
  9: {
    en: "Draft description (pending client approval): Dhanu is traditionally associated with learning, openness, and the Fire element. Ruled by Jupiter in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): धनु राशि पारंपरिक रूप से अग्नि तत्व, अध्ययनशीलता और व्यापक दृष्टिकोण से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी बृहस्पति है।",
  },
  10: {
    en: "Draft description (pending client approval): Makara is traditionally associated with structure, persistence, and the Earth element. Ruled by Saturn in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): मकर राशि पारंपरिक रूप से पृथ्वी तत्व, अनुशासन और निरंतरता से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी शनि है।",
  },
  11: {
    en: "Draft description (pending client approval): Kumbha is traditionally associated with reflection, community outlook, and the Air element. Ruled by Saturn in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): कुम्भ राशि पारंपरिक रूप से वायु तत्व, विचारशीलता और सामाजिक दृष्टिकोण से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी शनि है।",
  },
  12: {
    en: "Draft description (pending client approval): Meena is traditionally associated with imagination, empathy, and the Water element. Ruled by Jupiter in Vedic astrology.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): मीन राशि पारंपरिक रूप से जल तत्व, कल्पनाशीलता और सहानुभूति से जुड़ी है। वैदिक ज्योतिष में इसका स्वामी बृहस्पति है।",
  },
};

const DRAFT_WESTERN_SUN_DESCRIPTIONS: Record<number, BilingualText> = {
  1: {
    en: "Draft description (pending client approval): In Western tropical astrology, Aries represents the start of the spring equinox cycle (0°–30° tropical ecliptic).",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में मेष (Aries) वसंत विषुव चक्र की प्रथम राशि है (0°–30° सायन सूर्य)।",
  },
  2: {
    en: "Draft description (pending client approval): In Western tropical astrology, Taurus corresponds to 30°–60° of the tropical ecliptic, traditionally linked with the Earth element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में वृषभ (Taurus) सायन क्रांतिवृत्त के 30°–60° अंश तक है, जिसे पृथ्वी तत्व से जोड़ा जाता है।",
  },
  3: {
    en: "Draft description (pending client approval): In Western tropical astrology, Gemini corresponds to 60°–90° of the tropical ecliptic, traditionally linked with the Air element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में मिथुन (Gemini) सायन क्रांतिवृत्त के 60°–90° अंश तक है, जिसे वायु तत्व से जोड़ा जाता है।",
  },
  4: {
    en: "Draft description (pending client approval): In Western tropical astrology, Cancer begins at the summer solstice (90°–120° tropical ecliptic), linked with the Water element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में कर्क (Cancer) ग्रीष्म संक्रांति से प्रारंभ होकर 90°–120° तक है, जिसे जल तत्व से जोड़ा जाता है।",
  },
  5: {
    en: "Draft description (pending client approval): In Western tropical astrology, Leo corresponds to 120°–150° of the tropical ecliptic, traditionally linked with the Fire element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में सिंह (Leo) सायन क्रांतिवृत्त के 120°–150° अंश तक है, जिसे अग्नि तत्व से जोड़ा जाता है।",
  },
  6: {
    en: "Draft description (pending client approval): In Western tropical astrology, Virgo corresponds to 150°–180° of the tropical ecliptic, traditionally linked with the Earth element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में कन्या (Virgo) सायन क्रांतिवृत्त के 150°–180° अंश तक है, जिसे पृथ्वी तत्व से जोड़ा जाता है।",
  },
  7: {
    en: "Draft description (pending client approval): In Western tropical astrology, Libra begins at the autumn equinox (180°–210° tropical ecliptic), linked with the Air element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में तुला (Libra) शरद विषुव से प्रारंभ होकर 180°–210° तक है, जिसे वायु तत्व से जोड़ा जाता है।",
  },
  8: {
    en: "Draft description (pending client approval): In Western tropical astrology, Scorpio corresponds to 210°–240° of the tropical ecliptic, traditionally linked with the Water element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में वृश्चिक (Scorpio) सायन क्रांतिवृत्त के 210°–240° अंश तक है, जिसे जल तत्व से जोड़ा जाता है।",
  },
  9: {
    en: "Draft description (pending client approval): In Western tropical astrology, Sagittarius corresponds to 240°–270° of the tropical ecliptic, traditionally linked with the Fire element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में धनु (Sagittarius) सायन क्रांतिवृत्त के 240°–270° अंश तक है, जिसे अग्नि तत्व से जोड़ा जाता है।",
  },
  10: {
    en: "Draft description (pending client approval): In Western tropical astrology, Capricorn begins at the winter solstice (270°–300° tropical ecliptic), linked with the Earth element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में मकर (Capricorn) शीत संक्रांति से प्रारंभ होकर 270°–300° तक है, जिसे पृथ्वी तत्व से जोड़ा जाता है।",
  },
  11: {
    en: "Draft description (pending client approval): In Western tropical astrology, Aquarius corresponds to 300°–330° of the tropical ecliptic, traditionally linked with the Air element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में कुम्भ (Aquarius) सायन क्रांतिवृत्त के 300°–330° अंश तक है, जिसे वायु तत्व से जोड़ा जाता है।",
  },
  12: {
    en: "Draft description (pending client approval): In Western tropical astrology, Pisces corresponds to 330°–360° of the tropical ecliptic, traditionally linked with the Water element.",
    hi: "प्रारूप विवरण (ग्राहक अनुमोदन लंबित): पाश्चात्य सायन ज्योतिष में मीन (Pisces) सायन क्रांतिवृत्त के 330°–360° अंश तक है, जिसे जल तत्व से जोड़ा जाता है।",
  },
};

function formatDegMinSec(deg: number): string {
  const norm = normalize360(deg);
  const d = Math.floor(norm);
  const mFloat = (norm - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  if (s === 60) {
    return `${d}° ${(m + 1).toString().padStart(2, "0")}' 00"`;
  }
  return `${d}° ${m.toString().padStart(2, "0")}' ${s.toString().padStart(2, "0")}"`;
}

function buildSignInfo(
  rashiNumber: number,
  degreesInSign?: number,
  system: "vedic" | "western" = "vedic"
): SignInfo {
  const meta = RASHI_NAMES[rashiNumber];
  return {
    number: rashiNumber,
    english: meta.en,
    sanskrit: meta.sanskrit,
    hindi: meta.hi,
    symbol: meta.symbol,
    element: ELEMENT_LABELS[meta.element],
    lord: PLANET_LABELS[meta.lord] || { en: meta.lord, hi: meta.lord },
    degreesInSign: degreesInSign !== undefined ? Number(degreesInSign.toFixed(4)) : undefined,
    degreeFormatted: degreesInSign !== undefined ? formatDegMinSec(degreesInSign) : undefined,
    draftDescription:
      system === "western"
        ? DRAFT_WESTERN_SUN_DESCRIPTIONS[rashiNumber]
        : DRAFT_RASHI_DESCRIPTIONS[rashiNumber],
    isDraft: true,
  };
}

function computeSnapshotAtUtc(
  utcMs: number,
  latitude: number,
  longitude: number
): {
  jd: number;
  ayanamsa: number;
  moonTrop: number;
  moonSid: number;
  sunTrop: number;
  sunSid: number;
  ascSid: number;
  rashiNum: number;
  nakshatraIdx: number; // 0..26
  pada: number; // 1..4
  lagnaNum: number;
  westernSunNum: number;
  vedicSunNum: number;
} {
  const jd = utcMsToJulianDay(utcMs);
  const ayanamsa = getLahiriAyanamsa(jd);
  const moonTrop = getMoonLongitude(jd);
  const moonSid = normalize360(moonTrop - ayanamsa);
  const sunTrop = getSunLongitude(jd);
  const sunSid = normalize360(sunTrop - ayanamsa);
  const ascSid = getAscendant(jd, latitude, longitude, ayanamsa);

  const nakshatraSpan = 360 / 27; // 13°20'
  const padaSpan = nakshatraSpan / 4; // 3°20'

  const rashiNum = Math.floor(moonSid / 30) + 1;
  const nakshatraIdx = Math.floor(moonSid / nakshatraSpan) % 27;
  const pada = Math.min(4, Math.floor((moonSid % nakshatraSpan) / padaSpan) + 1);
  const lagnaNum = Math.floor(ascSid / 30) + 1;
  const westernSunNum = Math.floor(sunTrop / 30) + 1;
  const vedicSunNum = Math.floor(sunSid / 30) + 1;

  return {
    jd,
    ayanamsa,
    moonTrop,
    moonSid,
    sunTrop,
    sunSid,
    ascSid,
    rashiNum,
    nakshatraIdx,
    pada,
    lagnaNum,
    westernSunNum,
    vedicSunNum,
  };
}

/**
 * Binary-searches the exact UTC timestamp where discrete classifier `fn` transitions
 * between `startMs` and `endMs` (assumes `fn(startMs) !== fn(endMs)`).
 */
function findExactTransition(
  startMs: number,
  endMs: number,
  fn: (utcMs: number) => number
): number {
  const startVal = fn(startMs);
  let lo = startMs;
  let hi = endMs;
  for (let i = 0; i < 28; i++) {
    if (hi - lo <= 1000) break; // 1-second resolution
    const mid = Math.floor((lo + hi) / 2);
    if (fn(mid) === startVal) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return hi;
}

/**
 * Scans [startMs, endMs] in uniform steps and returns all unique discrete segments
 * plus exact transition timestamps. Handles DST 23h/25h days and rare multi-crossings.
 */
function scanDayTransitions(
  startMs: number,
  endMs: number,
  stepMs: number,
  fn: (utcMs: number) => number
): { values: number[]; transitions: Array<{ utcMs: number; from: number; to: number }> } {
  const values: number[] = [];
  const transitions: Array<{ utcMs: number; from: number; to: number }> = [];

  let prevMs = startMs;
  let prevVal = fn(startMs);
  values.push(prevVal);

  let curMs = startMs + stepMs;
  while (curMs < endMs) {
    const curVal = fn(curMs);
    if (curVal !== prevVal) {
      const exactMs = findExactTransition(prevMs, curMs, fn);
      transitions.push({ utcMs: exactMs, from: prevVal, to: curVal });
      if (!values.includes(curVal)) {
        values.push(curVal);
      }
      prevVal = curVal;
    }
    prevMs = curMs;
    curMs += stepMs;
  }

  // Always check final instant (23:59:59)
  const endVal = fn(endMs);
  if (endVal !== prevVal) {
    const exactMs = findExactTransition(prevMs, endMs, fn);
    transitions.push({ utcMs: exactMs, from: prevVal, to: endVal });
    if (!values.includes(endVal)) {
      values.push(endVal);
    }
  }

  return { values, transitions };
}

/**
 * Validates input date/time/location thoroughly.
 */
export function validateRashiInput(input: RashiCalculationInput): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  if (!input.birthDate || !isValidCalendarDate(input.birthDate)) {
    throw new RashiValidationError(
      "INVALID_DATE",
      "Please enter a valid date of birth (YYYY-MM-DD).",
      "कृपया एक मान्य जन्म तिथि दर्ज करें (YYYY-MM-DD)।"
    );
  }

  if (
    typeof input.latitude !== "number" ||
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90 ||
    typeof input.longitude !== "number" ||
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    throw new RashiValidationError(
      "INVALID_PLACE",
      "Please select a valid birth place from the search results.",
      "कृपया खोज परिणामों में से अपना मान्य जन्म स्थान चुनें।"
    );
  }

  if (!input.birthPlace || input.birthPlace.trim().length < 2) {
    throw new RashiValidationError(
      "MISSING_PLACE",
      "Please search and select your birth place from the list.",
      "कृपया अपना जन्म स्थान खोजें और सूची में से चुनें।"
    );
  }

  if (!input.timezoneId || !isValidIanaTimeZone(input.timezoneId)) {
    throw new RashiValidationError(
      "INVALID_TIMEZONE",
      "Could not resolve a valid timezone for the selected birth place.",
      "चयनित जन्म स्थान के लिए मान्य समय-क्षेत्र (Timezone) नहीं मिल सका।"
    );
  }

  const now = input.now || new Date();
  const todayInBirthTz = getTodayInTimeZone(input.timezoneId, now);
  const [year, month, day] = input.birthDate.split("-").map(Number);

  if (year < MIN_BIRTH_YEAR) {
    throw new RashiValidationError(
      "YEAR_OUT_OF_RANGE",
      `Birth year must be ${MIN_BIRTH_YEAR} or later.`,
      `जन्म वर्ष ${MIN_BIRTH_YEAR} या उसके बाद का होना चाहिए।`
    );
  }

  if (input.birthDate > todayInBirthTz) {
    throw new RashiValidationError(
      "FUTURE_DATE",
      "Date of birth cannot be in the future.",
      "जन्म तिथि भविष्य की नहीं हो सकती।"
    );
  }

  if (input.timeUnknown) {
    return { year, month, day, hour: 12, minute: 0, second: 0 };
  }

  if (!input.birthTime || !isValidTimeOfDay(input.birthTime.trim())) {
    throw new RashiValidationError(
      "INVALID_TIME",
      "Please enter a valid birth time (HH:MM), or tick \"I don't know my birth time\".",
      "कृपया एक मान्य जन्म समय (HH:MM) दर्ज करें, या \"मुझे अपना जन्म समय नहीं पता\" विकल्प चुनें।"
    );
  }

  const parts = input.birthTime.trim().split(":").map(Number);
  const hour = parts[0];
  const minute = parts[1];
  const second = parts[2] || 0;

  if (input.birthDate === todayInBirthTz) {
    const resolved = localDateTimeToUtcMs(
      year,
      month,
      day,
      hour,
      minute,
      second,
      input.timezoneId
    );
    if (resolved.utcMs > now.getTime() + 60_000) {
      throw new RashiValidationError(
        "FUTURE_TIME",
        "Birth time cannot be in the future.",
        "जन्म समय भविष्य का नहीं हो सकता।"
      );
    }
  }

  return { year, month, day, hour, minute, second };
}

function buildSharedExplanation(
  vedicRashi?: SignInfo,
  westernSun?: SignInfo,
  ayanamsaDeg?: number
): BilingualText {
  const ayaText = ayanamsaDeg !== undefined ? `${ayanamsaDeg.toFixed(2)}°` : "~24°";
  const comparisonEn =
    vedicRashi && westernSun
      ? ` In your calculation, your Vedic Moon Sign is ${vedicRashi.english} (${vedicRashi.sanskrit}) while your Western Sun Sign is ${westernSun.english}.`
      : "";
  const comparisonHi =
    vedicRashi && westernSun
      ? ` आपकी गणना में वैदिक चन्द्र राशि ${vedicRashi.hindi} (${vedicRashi.english}) है जबकि पाश्चात्य सूर्य राशि ${westernSun.hindi} (${westernSun.english}) है।`
      : "";

  return {
    en: `These two systems measure different things using different reference points. Your Vedic Rashi tracks the Moon's position against the fixed background stars (Sidereal / Nirayana zodiac using Lahiri ayanamsa, ${ayaText} at your birth). Your Western Sun Sign tracks the Sun's position relative to the seasonal equinoxes (Tropical / Sayana zodiac). Because the Moon changes sign about every 2.25 days while the Sun stays for about 30 days, and the two zodiacs sit roughly 24° apart today, they often give different signs.${comparisonEn}`,
    hi: `ये दोनों पद्धतियाँ अलग-अलग खगोलीय पिंड और संदर्भ बिंदु मापती हैं। आपकी वैदिक राशि स्थिर नक्षत्र-मंडल के सापेक्ष चन्द्रमा की स्थिति बताती है (निरयण राशिचक्र, लाहिड़ी अयनांश ${ayaText})। पाश्चात्य सूर्य राशि ऋतु विषुव के सापेक्ष सूर्य की स्थिति बताती है (सायन राशिचक्र)। चन्द्रमा लगभग सवा दो दिन में राशि बदलता है जबकि सूर्य लगभग 30 दिन में, और दोनों राशिचक्रों के बीच लगभग 24° का अंतर है — इसलिए दोनों में अलग-अलग राशियाँ आ सकती हैं।${comparisonHi}`,
  };
}

const DRAFT_NOTICE: BilingualText = {
  en: "Sign descriptions shown below are neutral drafts pending review and approval by Acharya Niraj Kumar. Astrological calculations reflect real planetary longitudes; no predictions or guaranteed outcomes are made.",
  hi: "नीचे दिखाए गए राशि विवरण प्रारूप (Draft) हैं और आचार्य नीरज कुमार द्वारा अनुमोदन के लिए लंबित हैं। गणनाएँ वास्तविक ग्रह स्थितियों पर आधारित हैं; यहाँ कोई भविष्यवाणी या निश्चित परिणाम का दावा नहीं किया जाता।",
};

/**
 * Primary Rashi, Nakshatra, Lagna & Western Sun Sign Calculator.
 * Guaranteed 100% consistent with calculateKundli().
 */
export function calculateRashiProfile(
  input: RashiCalculationInput
): RashiCalculationResult {
  const { year, month, day, hour, minute, second } = validateRashiInput(input);
  const { latitude, longitude, timezoneId } = input;

  // ============================================================================
  // CASE 1: BIRTH TIME UNKNOWN
  // ============================================================================
  if (input.timeUnknown) {
    const startRes = localDateTimeToUtcMs(year, month, day, 0, 0, 0, timezoneId);
    const noonRes = localDateTimeToUtcMs(year, month, day, 12, 0, 0, timezoneId);
    const endRes = localDateTimeToUtcMs(year, month, day, 23, 59, 59, timezoneId);

    const stepMs = 15 * 60 * 1000; // 15-minute scan across the full local birth day

    // Scan Moon Sign (Rashi)
    const moonScan = scanDayTransitions(
      startRes.utcMs,
      endRes.utcMs,
      stepMs,
      (ms) => computeSnapshotAtUtc(ms, latitude, longitude).rashiNum
    );
    const rashiSigns = moonScan.values.map((num) => buildSignInfo(num, undefined, "vedic"));
    const rashiTransitions = moonScan.transitions.map((t) => {
      const fromMeta = RASHI_NAMES[t.from];
      const toMeta = RASHI_NAMES[t.to];
      return {
        utcMs: t.utcMs,
        localTime24: formatHHMMInTimeZone(t.utcMs, timezoneId),
        localTimeLabel: formatTimeInTimeZone(t.utcMs, timezoneId, "en"),
        localTimeLabelHi: formatTimeInTimeZone(t.utcMs, timezoneId, "hi"),
        from: { number: t.from, english: fromMeta.en, sanskrit: fromMeta.sanskrit, hindi: fromMeta.hi },
        to: { number: t.to, english: toMeta.en, sanskrit: toMeta.sanskrit, hindi: toMeta.hi },
      };
    });

    // Scan Nakshatra
    const nakScan = scanDayTransitions(
      startRes.utcMs,
      endRes.utcMs,
      stepMs,
      (ms) => computeSnapshotAtUtc(ms, latitude, longitude).nakshatraIdx
    );
    const startSnap = computeSnapshotAtUtc(startRes.utcMs, latitude, longitude);
    const endSnap = computeSnapshotAtUtc(endRes.utcMs, latitude, longitude);

    const nakItems: NakshatraInfo[] = nakScan.values.map((idx) => {
      const meta = NAKSHATRAS[idx % 27];
      // If only one Nakshatra persists all day, compute exact Pada range (never guess single pada)
      let padaRange: { start: number; end: number } | undefined;
      if (nakScan.values.length === 1) {
        const startPada = startSnap.pada;
        const endPada = endSnap.pada;
        padaRange = { start: startPada, end: endPada };
      }
      return {
        number: idx + 1,
        name: meta.name,
        hindi: meta.hi,
        lord: PLANET_LABELS[meta.lord] || { en: meta.lord, hi: meta.lord },
        pada: padaRange && padaRange.start === padaRange.end ? padaRange.start : undefined,
        padaRange: padaRange && padaRange.start !== padaRange.end ? padaRange : undefined,
      };
    });
    const nakTransitions = nakScan.transitions.map((t) => {
      const fromMeta = NAKSHATRAS[t.from % 27];
      const toMeta = NAKSHATRAS[t.to % 27];
      return {
        utcMs: t.utcMs,
        localTime24: formatHHMMInTimeZone(t.utcMs, timezoneId),
        localTimeLabel: formatTimeInTimeZone(t.utcMs, timezoneId, "en"),
        localTimeLabelHi: formatTimeInTimeZone(t.utcMs, timezoneId, "hi"),
        from: { number: t.from + 1, name: fromMeta.name, hindi: fromMeta.hi },
        to: { number: t.to + 1, name: toMeta.name, hindi: toMeta.hi },
      };
    });

    // Scan Western Tropical Sun Sign
    const westSunScan = scanDayTransitions(
      startRes.utcMs,
      endRes.utcMs,
      stepMs,
      (ms) => computeSnapshotAtUtc(ms, latitude, longitude).westernSunNum
    );
    const westSunSigns = westSunScan.values.map((num) => buildSignInfo(num, undefined, "western"));
    const westSunTransitions = westSunScan.transitions.map((t) => {
      const fromMeta = RASHI_NAMES[t.from];
      const toMeta = RASHI_NAMES[t.to];
      return {
        utcMs: t.utcMs,
        localTime24: formatHHMMInTimeZone(t.utcMs, timezoneId),
        localTimeLabel: formatTimeInTimeZone(t.utcMs, timezoneId, "en"),
        localTimeLabelHi: formatTimeInTimeZone(t.utcMs, timezoneId, "hi"),
        from: { number: t.from, english: fromMeta.en, sanskrit: fromMeta.sanskrit, hindi: fromMeta.hi },
        to: { number: t.to, english: toMeta.en, sanskrit: toMeta.sanskrit, hindi: toMeta.hi },
      };
    });

    // Scan Vedic Sidereal Sun Sign
    const vedicSunScan = scanDayTransitions(
      startRes.utcMs,
      endRes.utcMs,
      stepMs,
      (ms) => computeSnapshotAtUtc(ms, latitude, longitude).vedicSunNum
    );

    const noonSnap = computeSnapshotAtUtc(noonRes.utcMs, latitude, longitude);

    const dstChangedDuringDay = startRes.offsetHours !== endRes.offsetHours;
    const dstTransitionNote: BilingualText | null = dstChangedDuringDay
      ? {
          en: `Daylight saving time changed on this date in ${timezoneId} (from ${formatOffsetLabel(startRes.offsetHours)} to ${formatOffsetLabel(endRes.offsetHours)}). Transition times reflect the exact offset at each moment.`,
          hi: `${timezoneId} में इस तिथि को डेलाइट सेविंग समय बदला था (${formatOffsetLabel(startRes.offsetHours)} से ${formatOffsetLabel(endRes.offsetHours)})। परिवर्तन का समय उसी क्षण के सटीक समय-अंतर से निकाला गया है।`,
        }
      : null;

    const rashiUncertain = rashiSigns.length > 1;
    const nakUncertain = nakItems.length > 1;
    const westUncertain = westSunSigns.length > 1;

    const rashiLabel = rashiUncertain
      ? `${rashiSigns.map((s) => s.english).join(" / ")} (changes ${rashiTransitions[0]?.localTime24 || ""})`
      : rashiSigns[0].english;
    const nakshatraLabel = nakUncertain
      ? `${nakItems.map((n) => n.name).join(" / ")} (changes ${nakTransitions[0]?.localTime24 || ""})`
      : nakItems[0].pada
      ? `${nakItems[0].name} (Pada ${nakItems[0].pada})`
      : nakItems[0].padaRange
      ? `${nakItems[0].name} (Pada ${nakItems[0].padaRange.start}–${nakItems[0].padaRange.end})`
      : nakItems[0].name;
    const westernSunSignLabel = westUncertain
      ? `${westSunSigns.map((s) => s.english).join(" / ")} (changes ${westSunTransitions[0]?.localTime24 || ""})`
      : westSunSigns[0].english;

    return {
      inputs: {
        birthDate: input.birthDate,
        birthTime: null,
        timeUnknown: true,
        birthPlace: input.birthPlace.trim(),
        latitude,
        longitude,
        timezoneId,
        historicalOffsetHours: noonRes.offsetHours,
        historicalOffsetLabel: dstChangedDuringDay
          ? `${formatOffsetLabel(startRes.offsetHours)} → ${formatOffsetLabel(endRes.offsetHours)}`
          : noonRes.timezoneLabel,
        dstTransitionNote,
        isAmbiguousLocalTime: false,
        isNonExistentLocalTime: false,
      },
      ayanamsa: {
        degrees: Number(noonSnap.ayanamsa.toFixed(6)),
        formatted: formatDegMinSec(noonSnap.ayanamsa),
        system: "Chitra Paksha Lahiri (True)",
      },
      rashi: {
        uncertain: rashiUncertain,
        signs: rashiSigns,
        transitions: rashiTransitions,
        noteEn: rashiUncertain
          ? `The Moon changed sign on this date at ${rashiTransitions.map((t) => t.localTimeLabel).join(", ")}. Your exact birth time is needed to know which Rashi is yours — we never guess.`
          : "Birth time was not provided, so we checked the entire day (00:00 to 23:59 local time). The Moon stayed in this single sign throughout the day.",
        noteHi: rashiUncertain
          ? `इस तिथि को चन्द्रमा ने ${rashiTransitions.map((t) => t.localTimeLabelHi).join(", ")} बजे राशि बदली थी। आपकी सटीक राशि जानने के लिए जन्म समय आवश्यक है — हम अनुमान नहीं लगाते।`
          : "जन्म समय उपलब्ध न होने के कारण हमने पूरे दिन (00:00 से 23:59 स्थानीय समय) की जाँच की। चन्द्रमा पूरे दिन इसी एक राशि में रहा।",
      },
      nakshatra: {
        uncertain: nakUncertain,
        items: nakItems,
        transitions: nakTransitions,
        noteEn: nakUncertain
          ? `The Moon changed Nakshatra on this date at ${nakTransitions.map((t) => t.localTimeLabel).join(", ")}. Your exact birth time is needed to confirm your birth Nakshatra and pada.`
          : nakItems[0].padaRange
          ? `The Moon stayed in ${nakItems[0].name} all day, moving from Pada ${nakItems[0].padaRange.start} to Pada ${nakItems[0].padaRange.end}. Exact birth time is needed for the exact pada.`
          : `The Moon stayed in ${nakItems[0].name} throughout the day.`,
        noteHi: nakUncertain
          ? `इस तिथि को चन्द्रमा ने ${nakTransitions.map((t) => t.localTimeLabelHi).join(", ")} बजे नक्षत्र बदला था। सटीक जन्म नक्षत्र और चरण जानने के लिए जन्म समय आवश्यक है।`
          : nakItems[0].padaRange
          ? `चन्द्रमा पूरे दिन ${nakItems[0].hindi} नक्षत्र में रहा और चरण ${nakItems[0].padaRange.start} से चरण ${nakItems[0].padaRange.end} तक गया। सटीक चरण हेतु जन्म समय आवश्यक है।`
          : `चन्द्रमा पूरे दिन ${nakItems[0].hindi} नक्षत्र में रहा।`,
      },
      lagna: null,
      lagnaNoteEn:
        "Lagna (Ascendant) is not shown because birth time is unknown. The rising sign changes roughly every 2 hours and requires an accurate birth time.",
      lagnaNoteHi:
        "जन्म समय ज्ञात न होने के कारण लग्न (Ascendant) नहीं दिखाया गया है। लग्न लगभग हर 2 घंटे में बदलता है और इसके लिए सटीक जन्म समय आवश्यक है।",
      westernSunSign: {
        uncertain: westUncertain,
        signs: westSunSigns,
        transitions: westSunTransitions,
        noteEn: westUncertain
          ? `The Sun crossed into a new Western tropical sign on this date at ${westSunTransitions.map((t) => t.localTimeLabel).join(", ")}. Your birth time is needed to know which sign applies.`
          : "Computed from the Sun's actual tropical position on your birth date (not fixed calendar date ranges).",
        noteHi: westUncertain
          ? `इस तिथि को सूर्य ने ${westSunTransitions.map((t) => t.localTimeLabelHi).join(", ")} बजे नई पाश्चात्य सायन राशि में प्रवेश किया। सटीक राशि जानने के लिए जन्म समय आवश्यक है।`
          : "निश्चित तारीख़ों के बजाय जन्म तिथि पर सूर्य की वास्तविक सायन (Tropical) स्थिति से गणना की गई है।",
      },
      vedicSunSign: {
        uncertain: vedicSunScan.values.length > 1,
        signs: vedicSunScan.values.map((num) => {
          const m = RASHI_NAMES[num];
          return { number: num, english: m.en, sanskrit: m.sanskrit, hindi: m.hi };
        }),
      },
      boundaryWarnings: [],
      summary: {
        rashiLabel,
        nakshatraLabel,
        lagnaLabel: null,
        westernSunSignLabel,
      },
      explanation: buildSharedExplanation(
        rashiUncertain ? undefined : rashiSigns[0],
        westUncertain ? undefined : westSunSigns[0],
        noonSnap.ayanamsa
      ),
      descriptionsDraftNotice: DRAFT_NOTICE,
    };
  }

  // ============================================================================
  // CASE 2: BIRTH TIME KNOWN
  // ============================================================================
  const resolved = localDateTimeToUtcMs(
    year,
    month,
    day,
    hour,
    minute,
    second,
    timezoneId
  );
  const snap = computeSnapshotAtUtc(resolved.utcMs, latitude, longitude);

  const rashiInfo = buildSignInfo(snap.rashiNum, snap.moonSid % 30, "vedic");
  const nakMeta = NAKSHATRAS[snap.nakshatraIdx % 27];
  const nakSpan = 360 / 27;
  const nakInfo: NakshatraInfo = {
    number: snap.nakshatraIdx + 1,
    name: nakMeta.name,
    hindi: nakMeta.hi,
    lord: PLANET_LABELS[nakMeta.lord] || { en: nakMeta.lord, hi: nakMeta.lord },
    pada: snap.pada,
    degreesInNakshatra: Number((snap.moonSid % nakSpan).toFixed(4)),
  };
  const lagnaInfo = buildSignInfo(snap.lagnaNum, snap.ascSid % 30, "vedic");
  const westSunInfo = buildSignInfo(snap.westernSunNum, snap.sunTrop % 30, "western");
  const vedicSunMeta = RASHI_NAMES[snap.vedicSunNum];

  // Boundary proximity checks (±BOUNDARY_WARNING_MINUTES)
  const windowMs = BOUNDARY_WARNING_MINUTES * 60 * 1000;
  const boundaryWarnings: BoundaryWarning[] = [];

  const checkBoundary = (
    field: BoundaryWarning["field"],
    labelEn: string,
    labelHi: string,
    classifier: (ms: number) => number,
    formatVal: (val: number) => { en: string; hi: string }
  ) => {
    const curVal = classifier(resolved.utcMs);
    const earlierMs = resolved.utcMs - windowMs;
    const laterMs = resolved.utcMs + windowMs;
    const earlierVal = classifier(earlierMs);
    const laterVal = classifier(laterMs);

    if (earlierVal !== curVal) {
      const exactMs = findExactTransition(earlierMs, resolved.utcMs, classifier);
      const mins = Math.max(1, Math.round((resolved.utcMs - exactMs) / 60000));
      const curFmt = formatVal(curVal);
      const adjFmt = formatVal(earlierVal);
      const localTime = formatTimeInTimeZone(exactMs, timezoneId, "en");
      boundaryWarnings.push({
        field,
        direction: "earlier",
        minutesToBoundary: mins,
        exactBoundaryUtcMs: exactMs,
        exactBoundaryLocalTime: localTime,
        currentValueEn: curFmt.en,
        currentValueHi: curFmt.hi,
        adjacentValueEn: adjFmt.en,
        adjacentValueHi: adjFmt.hi,
        messageEn: `Close to a boundary: Your ${labelEn} changed from ${adjFmt.en} to ${curFmt.en} about ${mins} min earlier (${localTime}). Please confirm your exact birth time.`,
        messageHi: `सीमा के निकट: आपकी ${labelHi} लगभग ${mins} मिनट पहले (${localTime}) ${adjFmt.hi} से ${curFmt.hi} में बदली थी। कृपया अपना सटीक जन्म समय पुष्टि करें।`,
      });
    } else if (laterVal !== curVal) {
      const exactMs = findExactTransition(resolved.utcMs, laterMs, classifier);
      const mins = Math.max(1, Math.round((exactMs - resolved.utcMs) / 60000));
      const curFmt = formatVal(curVal);
      const adjFmt = formatVal(laterVal);
      const localTime = formatTimeInTimeZone(exactMs, timezoneId, "en");
      boundaryWarnings.push({
        field,
        direction: "later",
        minutesToBoundary: mins,
        exactBoundaryUtcMs: exactMs,
        exactBoundaryLocalTime: localTime,
        currentValueEn: curFmt.en,
        currentValueHi: curFmt.hi,
        adjacentValueEn: adjFmt.en,
        adjacentValueHi: adjFmt.hi,
        messageEn: `Close to a boundary: Your ${labelEn} changes from ${curFmt.en} to ${adjFmt.en} about ${mins} min later (${localTime}). Please confirm your exact birth time.`,
        messageHi: `सीमा के निकट: आपकी ${labelHi} लगभग ${mins} मिनट बाद (${localTime}) ${curFmt.hi} से ${adjFmt.hi} में बदल जाती है। कृपया अपना सटीक जन्म समय पुष्टि करें।`,
      });
    }
  };

  checkBoundary(
    "rashi",
    "Rashi (Moon Sign)",
    "राशि (चन्द्र राशि)",
    (ms) => computeSnapshotAtUtc(ms, latitude, longitude).rashiNum,
    (num) => ({ en: `${RASHI_NAMES[num].en} (${RASHI_NAMES[num].sanskrit})`, hi: `${RASHI_NAMES[num].hi} (${RASHI_NAMES[num].en})` })
  );

  checkBoundary(
    "nakshatra",
    "Nakshatra",
    "नक्षत्र",
    (ms) => computeSnapshotAtUtc(ms, latitude, longitude).nakshatraIdx,
    (idx) => ({ en: NAKSHATRAS[idx % 27].name, hi: NAKSHATRAS[idx % 27].hi })
  );

  // Only emit separate Pada warning if Nakshatra didn't already warn at the same boundary
  if (!boundaryWarnings.some((w) => w.field === "nakshatra")) {
    checkBoundary(
      "pada",
      "Nakshatra Pada",
      "नक्षत्र चरण",
      (ms) => {
        const s = computeSnapshotAtUtc(ms, latitude, longitude);
        return s.nakshatraIdx * 4 + (s.pada - 1);
      },
      (code) => {
        const n = NAKSHATRAS[Math.floor(code / 4) % 27];
        const p = (code % 4) + 1;
        return { en: `${n.name} Pada ${p}`, hi: `${n.hi} चरण ${p}` };
      }
    );
  }

  checkBoundary(
    "lagna",
    "Lagna (Ascendant)",
    "लग्न (Ascendant)",
    (ms) => computeSnapshotAtUtc(ms, latitude, longitude).lagnaNum,
    (num) => ({ en: `${RASHI_NAMES[num].en} (${RASHI_NAMES[num].sanskrit})`, hi: `${RASHI_NAMES[num].hi} (${RASHI_NAMES[num].en})` })
  );

  checkBoundary(
    "westernSunSign",
    "Western Sun Sign",
    "पाश्चात्य सूर्य राशि",
    (ms) => computeSnapshotAtUtc(ms, latitude, longitude).westernSunNum,
    (num) => ({ en: RASHI_NAMES[num].en, hi: `${RASHI_NAMES[num].hi} (${RASHI_NAMES[num].en})` })
  );

  let dstTransitionNote: BilingualText | null = null;
  if (resolved.isAmbiguous) {
    dstTransitionNote = {
      en: `Note: ${input.birthTime} occurred twice on ${input.birthDate} in ${timezoneId} because clocks moved back for daylight saving time. We used the first occurrence (${resolved.timezoneLabel}). Please confirm whether the birth occurred before or after the clock change.`,
      hi: `ध्यान दें: ${input.birthDate} को ${timezoneId} में डेलाइट सेविंग समय पीछे हटने के कारण ${input.birthTime} दो बार आया था। हमने पहली बार (${resolved.timezoneLabel}) के आधार पर गणना की है। कृपया पुष्टि करें कि जन्म घड़ी बदलने से पहले हुआ या बाद में।`,
    };
  } else if (resolved.isNonExistent) {
    dstTransitionNote = {
      en: `Note: ${input.birthTime} did not exist on ${input.birthDate} in ${timezoneId} because clocks sprang forward for daylight saving time. Please double-check the recorded birth time.`,
      hi: `ध्यान दें: ${input.birthDate} को ${timezoneId} में डेलाइट सेविंग समय आगे बढ़ने के कारण ${input.birthTime} समय अस्तित्व में नहीं था। कृपया दर्ज जन्म समय दोबारा जाँचें।`,
    };
  }

  return {
    inputs: {
      birthDate: input.birthDate,
      birthTime: input.birthTime!.trim().slice(0, 5),
      timeUnknown: false,
      birthPlace: input.birthPlace.trim(),
      latitude,
      longitude,
      timezoneId,
      historicalOffsetHours: resolved.offsetHours,
      historicalOffsetLabel: resolved.timezoneLabel,
      dstTransitionNote,
      isAmbiguousLocalTime: resolved.isAmbiguous,
      isNonExistentLocalTime: resolved.isNonExistent,
    },
    ayanamsa: {
      degrees: Number(snap.ayanamsa.toFixed(6)),
      formatted: formatDegMinSec(snap.ayanamsa),
      system: "Chitra Paksha Lahiri (True)",
    },
    rashi: {
      uncertain: false,
      signs: [rashiInfo],
      transitions: [],
      moonSiderealLongitude: Number(snap.moonSid.toFixed(6)),
      moonTropicalLongitude: Number(snap.moonTrop.toFixed(6)),
    },
    nakshatra: {
      uncertain: false,
      items: [nakInfo],
      transitions: [],
    },
    lagna: lagnaInfo,
    westernSunSign: {
      uncertain: false,
      signs: [westSunInfo],
      transitions: [],
      sunTropicalLongitude: Number(snap.sunTrop.toFixed(6)),
      noteEn: "Computed from the Sun's actual tropical position at birth (not fixed calendar date ranges).",
      noteHi: "निश्चित तारीख़ों के बजाय जन्म के क्षण में सूर्य की वास्तविक सायन (Tropical) स्थिति से गणना की गई है।",
    },
    vedicSunSign: {
      uncertain: false,
      signs: [
        {
          number: snap.vedicSunNum,
          english: vedicSunMeta.en,
          sanskrit: vedicSunMeta.sanskrit,
          hindi: vedicSunMeta.hi,
          degreeFormatted: formatDegMinSec(snap.sunSid % 30),
        },
      ],
      sunSiderealLongitude: Number(snap.sunSid.toFixed(6)),
    },
    boundaryWarnings,
    summary: {
      rashiLabel: rashiInfo.english,
      nakshatraLabel: `${nakInfo.name} (Pada ${nakInfo.pada})`,
      lagnaLabel: lagnaInfo.english,
      westernSunSignLabel: westSunInfo.english,
    },
    explanation: buildSharedExplanation(rashiInfo, westSunInfo, snap.ayanamsa),
    descriptionsDraftNotice: DRAFT_NOTICE,
  };
}
