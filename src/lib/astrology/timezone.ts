/**
 * ============================================================================
 * HISTORICAL IANA TIMEZONE & JULIAN DAY CONVERSION UTILITY
 * ============================================================================
 * Converts local wall-clock birth date/time in an IANA timezone (e.g.
 * "Asia/Kolkata", "America/New_York", "Europe/London", "Australia/Sydney")
 * into exact UTC epoch milliseconds using the historical timezone & DST rules
 * that actually applied ON THE BIRTH DATE (via ECMAScript/ICU IANA tzdata),
 * never today's offset.
 *
 * Also avoids all manual month-end/leap-year arithmetic bugs by computing
 * Julian Day directly from UTC epoch milliseconds.
 */

export interface ResolvedBirthInstant {
  utcMs: number;
  offsetHours: number;
  timezoneId: string;
  timezoneLabel: string;
  /** True when local wall time occurs twice (DST fall-back overlap) */
  isAmbiguous: boolean;
  /** True when local wall time does not exist (DST spring-forward gap) */
  isNonExistent: boolean;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  const key = `parts:${timeZone}`;
  let fmt = formatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatterCache.set(key, fmt);
  }
  return fmt;
}

function getOffsetNameFormatter(timeZone: string): Intl.DateTimeFormat {
  const key = `offset:${timeZone}`;
  let fmt = formatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(key, fmt);
  }
  return fmt;
}

/**
 * Validates whether a string is a recognized IANA timezone identifier.
 */
export function isValidIanaTimeZone(timeZone: string): boolean {
  if (!timeZone || typeof timeZone !== "string") return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates a YYYY-MM-DD calendar date string (rejects invalid dates like 2023-02-29).
 */
export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Validates HH:MM or HH:MM:SS 24-hour time string.
 */
export function isValidTimeOfDay(timeStr: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(timeStr);
}

/**
 * Extracts wall-clock date/time components for a UTC instant in a given IANA timezone.
 */
function getLocalComponents(
  utcMs: number,
  timeZone: string
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const parts = getPartsFormatter(timeZone).formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = parseInt(p.value, 10);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
  };
}

/**
 * Computes exact UTC offset (in milliseconds) for a specific UTC instant in an IANA timezone.
 * Positive for east of Greenwich (e.g. Asia/Kolkata = +5.5 * 3600_000).
 */
export function getOffsetMsAtUtcInstant(utcMs: number, timeZone: string): number {
  const c = getLocalComponents(utcMs, timeZone);
  const localAsUtc = Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute, c.second);
  const roundedUtc = Math.floor(utcMs / 1000) * 1000;
  return localAsUtc - roundedUtc;
}

/**
 * Formats an offset in hours as e.g. "UTC+5:30", "UTC-4:00", "UTC+5:45", "UTC+0:00".
 */
export function formatOffsetLabel(offsetHours: number): string {
  const sign = offsetHours >= 0 ? "+" : "-";
  const totalMinutes = Math.round(Math.abs(offsetHours) * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `UTC${sign}${hh}:${mm.toString().padStart(2, "0")}`;
}

/**
 * Returns the short timezone offset string (e.g. "GMT+5:30", "GMT-4") from Intl.
 */
export function getShortOffsetLabel(utcMs: number, timeZone: string): string {
  try {
    const parts = getOffsetNameFormatter(timeZone).formatToParts(new Date(utcMs));
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;
    if (tzPart) return tzPart;
  } catch {
    // Fallback below
  }
  return formatOffsetLabel(getOffsetMsAtUtcInstant(utcMs, timeZone) / 3600000);
}

/**
 * Converts a local birth date & time in an IANA timezone into exact UTC epoch ms,
 * using the timezone offset and DST rules that applied ON THAT BIRTH DATE.
 *
 * Also detects DST fall-back ambiguity (wall time occurred twice) and DST
 * spring-forward gaps (wall time skipped).
 */
export function localDateTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): ResolvedBirthInstant {
  if (!isValidIanaTimeZone(timeZone)) {
    throw new Error(`Invalid IANA timezone: ${timeZone}`);
  }

  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  // Sample offsets on the previous day and next day around wallAsUtc to detect DST transitions accurately
  const offsetBefore = getOffsetMsAtUtcInstant(wallAsUtc - 18 * 3600000, timeZone);
  const offsetAfter = getOffsetMsAtUtcInstant(wallAsUtc + 18 * 3600000, timeZone);

  const candidateOffsets =
    offsetBefore === offsetAfter ? [offsetBefore] : [offsetBefore, offsetAfter];

  const matchingUtcCandidates: Array<{ utcMs: number; offsetMs: number }> = [];

  for (const guessOffset of candidateOffsets) {
    const candidateUtc = wallAsUtc - guessOffset;
    const actualOffset = getOffsetMsAtUtcInstant(candidateUtc, timeZone);
    if (actualOffset === guessOffset) {
      if (!matchingUtcCandidates.some((m) => m.utcMs === candidateUtc)) {
        matchingUtcCandidates.push({ utcMs: candidateUtc, offsetMs: actualOffset });
      }
    }
  }

  // Fallback fixed-point pass in case of multi-step offset shifts
  if (matchingUtcCandidates.length === 0) {
    let est = wallAsUtc - getOffsetMsAtUtcInstant(wallAsUtc, timeZone);
    for (let i = 0; i < 3; i++) {
      const off = getOffsetMsAtUtcInstant(est, timeZone);
      est = wallAsUtc - off;
    }
    const finalOff = getOffsetMsAtUtcInstant(est, timeZone);
    const check = getLocalComponents(est, timeZone);
    const matchesWall =
      check.year === year &&
      check.month === month &&
      check.day === day &&
      check.hour === hour &&
      check.minute === minute &&
      check.second === second;

    if (matchesWall) {
      return {
        utcMs: est,
        offsetHours: finalOff / 3600000,
        timezoneId: timeZone,
        timezoneLabel: formatOffsetLabel(finalOff / 3600000),
        isAmbiguous: false,
        isNonExistent: false,
      };
    }

    // Spring-forward DST gap (local time did not exist on this date)
    return {
      utcMs: est,
      offsetHours: finalOff / 3600000,
      timezoneId: timeZone,
      timezoneLabel: formatOffsetLabel(finalOff / 3600000),
      isAmbiguous: false,
      isNonExistent: true,
    };
  }

  // Sort earliest occurrence first (standard convention for DST fall-back overlap)
  matchingUtcCandidates.sort((a, b) => a.utcMs - b.utcMs);
  const chosen = matchingUtcCandidates[0];

  return {
    utcMs: chosen.utcMs,
    offsetHours: chosen.offsetMs / 3600000,
    timezoneId: timeZone,
    timezoneLabel: formatOffsetLabel(chosen.offsetMs / 3600000),
    isAmbiguous: matchingUtcCandidates.length > 1,
    isNonExistent: false,
  };
}

/**
 * Returns UTC offset in hours for a given YYYY-MM-DD (and optional HH:MM) in an IANA timezone.
 */
export function getHistoricalOffsetHours(
  dateStr: string,
  timeZone: string,
  timeStr: string = "12:00"
): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm, ss = 0] = timeStr.split(":").map(Number);
  return localDateTimeToUtcMs(y, m, d, hh, mm, ss, timeZone).offsetHours;
}

/**
 * Exact Julian Day (UT) from UTC epoch milliseconds.
 * Immune to month-boundary, leap-year, and negative UTC hour bugs.
 */
export function utcMsToJulianDay(utcMs: number): number {
  return utcMs / 86400000 + 2440587.5;
}

/**
 * Returns today's calendar date string (YYYY-MM-DD) in a specific IANA timezone.
 */
export function getTodayInTimeZone(timeZone: string = "Asia/Kolkata", now: Date = new Date()): string {
  const tz = isValidIanaTimeZone(timeZone) ? timeZone : "UTC";
  const c = getLocalComponents(now.getTime(), tz);
  return `${c.year.toString().padStart(4, "0")}-${c.month.toString().padStart(2, "0")}-${c.day.toString().padStart(2, "0")}`;
}

/**
 * Formats a UTC instant as local time string in the target IANA timezone (e.g. "14:22 (UTC+5:30)").
 */
export function formatTimeInTimeZone(
  utcMs: number,
  timeZone: string,
  locale: "en" | "hi" = "en",
  include24h: boolean = false
): string {
  const c = getLocalComponents(utcMs, timeZone);
  const offsetHours = getOffsetMsAtUtcInstant(utcMs, timeZone) / 3600000;
  const offsetLabel = formatOffsetLabel(offsetHours);
  if (include24h) {
    return `${c.hour.toString().padStart(2, "0")}:${c.minute.toString().padStart(2, "0")} (${offsetLabel})`;
  }
  const period = c.hour >= 12 ? (locale === "hi" ? "PM" : "PM") : locale === "hi" ? "AM" : "AM";
  const h12 = c.hour % 12 === 0 ? 12 : c.hour % 12;
  return `${h12}:${c.minute.toString().padStart(2, "0")} ${period} (${offsetLabel})`;
}

/**
 * Formats a UTC instant as 24-hour HH:MM local time in the target IANA timezone.
 */
export function formatHHMMInTimeZone(utcMs: number, timeZone: string): string {
  const c = getLocalComponents(utcMs, timeZone);
  return `${c.hour.toString().padStart(2, "0")}:${c.minute.toString().padStart(2, "0")}`;
}

/**
 * Formats a UTC instant as local YYYY-MM-DD in the target IANA timezone.
 */
export function formatDateInTimeZone(utcMs: number, timeZone: string): string {
  const c = getLocalComponents(utcMs, timeZone);
  return `${c.year.toString().padStart(4, "0")}-${c.month.toString().padStart(2, "0")}-${c.day.toString().padStart(2, "0")}`;
}
