import { prisma } from "@/lib/db/prisma";
import { AuditLogService } from "./auditLogService";

export type LeadSource = "KUNDLI" | "RASHI";

export interface ToolHistoryEntry {
  tool: LeadSource;
  sourcePage: string;
  usedAt: string;
  birthDate: string;
  birthTime: string;
  timeUnknown?: boolean;
  birthPlace: string;
  timezoneId?: string | null;
  rashi?: string | null;
  nakshatra?: string | null;
  lagna?: string | null;
  westernSunSign?: string | null;
}

export interface CaptureLeadInput {
  name: string;
  phone: string;
  email?: string | null;
  gender?: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM (or "UNKNOWN" when timeUnknown=true)
  timeUnknown?: boolean;
  birthPlace: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: number | null;
  timezoneId?: string | null;
  source?: LeadSource;
  sourcePage?: string;
  rashi?: string | null;
  nakshatra?: string | null;
  lagna?: string | null;
  westernSunSign?: string | null;
  userId?: string | null;
  consentGiven: boolean;
  consentText: string;
  consentVersion?: string;
  honeypot?: string; // website_hp
  formRenderedAt?: number; // millisecond timestamp
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface GetLeadsParams {
  search?: string;
  source?: "ALL" | LeadSource;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

// In-memory rate limiting map for basic spam protection (cleans up automatically)
const ipRateLimitMap = new Map<string, number[]>();

function checkRateLimit(ip: string, maxRequests = 10, windowMs = 60000): boolean {
  if (!ip || ip === "unknown" || ip === "127.0.0.1") return true;
  const now = Date.now();
  const timestamps = (ipRateLimitMap.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    return false;
  }
  timestamps.push(now);
  ipRateLimitMap.set(ip, timestamps);
  return true;
}

const MAX_TOOL_HISTORY = 25;

export class KundliLeadService {
  public static readonly DEFAULT_CONSENT_TEXT =
    "I agree to be contacted about consultations and services, and I can withdraw consent any time.";
  public static readonly CURRENT_CONSENT_VERSION = "v1.0";

  public static readonly RASHI_CONSENT_TEXT_EN =
    "I agree to be contacted about consultations and services, I can withdraw consent at any time, and I confirm that I am 18 years or older.";
  public static readonly RASHI_CONSENT_TEXT_HI =
    "मैं परामर्श और सेवाओं के लिए संपर्क किए जाने की सहमति देता/देती हूँ, मैं कभी भी अपनी सहमति वापस ले सकता/सकती हूँ, और मैं पुष्टि करता/करती हूँ कि मेरी आयु 18 वर्ष या उससे अधिक है।";
  public static readonly RASHI_CONSENT_VERSION = "rashi-v1.0";

  /**
   * Normalizes phone number: strips formatting, keeps leading '+' and digits.
   */
  public static normalizePhone(rawPhone: string): string {
    const cleaned = rawPhone.replace(/[^\d+]/g, "").trim();
    return cleaned;
  }

  /**
   * Pre-validates spam protection, phone, name, and consent without touching the database.
   * Useful so callers can fail-fast before performing calculations.
   */
  public static validateSubmission(input: {
    name: string;
    phone: string;
    consentGiven: boolean;
    honeypot?: string;
    formRenderedAt?: number;
    ipAddress?: string | null;
    skipRateLimit?: boolean;
  }): { name: string; normalizedPhone: string } {
    // 1. Anti-spam: Honeypot check
    if (input.honeypot && input.honeypot.trim().length > 0) {
      console.warn("[KundliLead] Bot detected via honeypot field:", input.honeypot);
      throw new Error("Spam submission rejected.");
    }

    // 2. Anti-spam: Velocity check (human takes > 1.2s to fill the form)
    if (input.formRenderedAt && Number(input.formRenderedAt) > 0) {
      const elapsed = Date.now() - Number(input.formRenderedAt);
      if (elapsed < 1200) {
        console.warn("[KundliLead] Velocity check failed. Form filled in:", elapsed, "ms");
        throw new Error("Form submission rejected: completed suspiciously fast.");
      }
    }

    // 3. Rate limiting check by IP
    if (!input.skipRateLimit) {
      const clientIp = input.ipAddress || "unknown";
      if (!checkRateLimit(clientIp)) {
        throw new Error("Too many chart requests. Please wait a minute before trying again.");
      }
    }

    // 4. Input validation
    const name = input.name?.trim();
    if (!name || name.length < 2) {
      throw new Error("A valid full name is required.");
    }

    const rawPhone = input.phone?.trim();
    if (!rawPhone) {
      throw new Error("A valid WhatsApp/mobile phone number is required.");
    }

    const normalizedPhone = this.normalizePhone(rawPhone);
    const digitsOnly = normalizedPhone.replace(/[^\d]/g, "");
    if (digitsOnly.length < 10) {
      throw new Error("Please enter a valid phone number with at least 10 digits.");
    }

    // 5. Consent mandate
    if (!input.consentGiven) {
      throw new Error(
        "Consent is required to generate your free Kundli chart and receive astrological updates."
      );
    }

    return { name, normalizedPhone };
  }

  /**
   * Captures a free Kundli or Rashi lead inside the single unified `kundli_leads` table.
   * Enforces spam protection, rate limiting, explicit consent, deduplication by phone,
   * and appends to `toolHistory` so one phone number = one lead with a history of tools used.
   */
  public static async captureLead(input: CaptureLeadInput) {
    const { name, normalizedPhone } = this.validateSubmission({
      name: input.name,
      phone: input.phone,
      consentGiven: input.consentGiven,
      honeypot: input.honeypot,
      formRenderedAt: input.formRenderedAt,
      ipAddress: input.ipAddress,
    });

    const source: LeadSource = input.source === "RASHI" ? "RASHI" : "KUNDLI";
    const defaultPage = source === "RASHI" ? "/know-your-rashi" : "/kundli-generator";
    const consentText =
      input.consentText?.trim() ||
      (source === "RASHI" ? this.RASHI_CONSENT_TEXT_EN : this.DEFAULT_CONSENT_TEXT);
    const consentVersion =
      input.consentVersion?.trim() ||
      (source === "RASHI" ? this.RASHI_CONSENT_VERSION : this.CURRENT_CONSENT_VERSION);
    const consentTimestamp = new Date();

    const dob = input.birthDate ? new Date(input.birthDate) : new Date("1995-01-01");
    const timeUnknown = Boolean(input.timeUnknown);
    const timeOfBirth = timeUnknown ? "UNKNOWN" : input.birthTime || "12:00";
    const placeOfBirth = input.birthPlace || "New Delhi, India";
    const gender = input.gender || "male";
    const sourcePage = input.sourcePage || defaultPage;
    const email = input.email?.trim() || null;

    const historyEntry: ToolHistoryEntry = {
      tool: source,
      sourcePage,
      usedAt: consentTimestamp.toISOString(),
      birthDate: input.birthDate,
      birthTime: timeOfBirth,
      timeUnknown,
      birthPlace: placeOfBirth,
      timezoneId: input.timezoneId || null,
      rashi: input.rashi || null,
      nakshatra: input.nakshatra || null,
      lagna: timeUnknown ? null : input.lagna || null,
      westernSunSign: input.westernSunSign || null,
    };

    if (!prisma || !prisma.kundliLead) {
      throw new Error("Database service is unavailable. Please try again later.");
    }

    // Deduplication by phone number: ONE lead row with toolHistory
    const existingLead = await prisma.kundliLead.findFirst({
      where: { phone: normalizedPhone },
    });

    if (existingLead) {
      const existingHistory = Array.isArray(existingLead.toolHistory)
        ? (existingLead.toolHistory as unknown as ToolHistoryEntry[])
        : [];
      const updatedHistory = [...existingHistory, historyEntry].slice(-MAX_TOOL_HISTORY);

      const existingSources = Array.isArray(existingLead.sources) && existingLead.sources.length > 0
        ? existingLead.sources
        : [existingLead.source || "KUNDLI"];
      const mergedSources = Array.from(new Set([...existingSources, source]));

      const updated = await prisma.kundliLead.update({
        where: { id: existingLead.id },
        data: {
          name,
          email: email || existingLead.email,
          gender,
          dob,
          timeOfBirth,
          timeUnknown,
          placeOfBirth,
          latitude: input.latitude ?? existingLead.latitude,
          longitude: input.longitude ?? existingLead.longitude,
          timezone: input.timezone ?? existingLead.timezone,
          timezoneId: input.timezoneId ?? existingLead.timezoneId,
          source,
          sources: mergedSources,
          sourcePage,
          rashi: input.rashi !== undefined ? input.rashi : existingLead.rashi,
          nakshatra: input.nakshatra !== undefined ? input.nakshatra : existingLead.nakshatra,
          lagna: timeUnknown
            ? null
            : input.lagna !== undefined
            ? input.lagna
            : existingLead.lagna,
          westernSunSign:
            input.westernSunSign !== undefined
              ? input.westernSunSign
              : existingLead.westernSunSign,
          toolHistory: updatedHistory as any,
          userId: input.userId || existingLead.userId,
          consentGiven: true,
          consentText,
          consentVersion,
          consentTimestamp,
          ipAddress: input.ipAddress || existingLead.ipAddress,
          userAgent: input.userAgent || existingLead.userAgent,
          updatedAt: new Date(),
        },
      });

      return {
        success: true,
        leadId: updated.id,
        isUpdate: true,
        lead: updated,
      };
    }

    const created = await prisma.kundliLead.create({
      data: {
        name,
        phone: normalizedPhone,
        email,
        gender,
        dob,
        timeOfBirth,
        timeUnknown,
        placeOfBirth,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        timezone: input.timezone ?? null,
        timezoneId: input.timezoneId || null,
        source,
        sources: [source],
        sourcePage,
        rashi: input.rashi || null,
        nakshatra: input.nakshatra || null,
        lagna: timeUnknown ? null : input.lagna || null,
        westernSunSign: input.westernSunSign || null,
        toolHistory: [historyEntry] as any,
        userId: input.userId || null,
        consentGiven: true,
        consentText,
        consentVersion,
        consentTimestamp,
        ipAddress: input.ipAddress || null,
        userAgent: input.userAgent || null,
      },
    });

    return {
      success: true,
      leadId: created.id,
      isUpdate: false,
      lead: created,
    };
  }

  private static buildWhereClause(params: Omit<GetLeadsParams, "page" | "pageSize">): any {
    const where: any = {};
    const andClauses: any[] = [];

    if (params.source && params.source !== "ALL") {
      andClauses.push({
        OR: [
          { source: params.source },
          { sources: { has: params.source } },
        ],
      });
    }

    if (params.search && params.search.trim().length > 0) {
      const q = params.search.trim();
      andClauses.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { phone: { contains: q } },
          { email: { contains: q, mode: "insensitive" } },
          { placeOfBirth: { contains: q, mode: "insensitive" } },
          { rashi: { contains: q, mode: "insensitive" } },
          { nakshatra: { contains: q, mode: "insensitive" } },
          { lagna: { contains: q, mode: "insensitive" } },
        ],
      });
    }

    if (params.startDate || params.endDate) {
      const createdAt: any = {};
      if (params.startDate) {
        createdAt.gte = new Date(params.startDate);
      }
      if (params.endDate) {
        const end = new Date(params.endDate);
        end.setHours(23, 59, 59, 999);
        createdAt.lte = end;
      }
      andClauses.push({ createdAt });
    }

    if (andClauses.length === 1) {
      return andClauses[0];
    }
    if (andClauses.length > 1) {
      where.AND = andClauses;
    }
    return where;
  }

  /**
   * Retrieves leads with source filter, search, date filtering, and pagination (Owner Only).
   */
  public static async getLeads(params: GetLeadsParams = {}) {
    if (!prisma || !prisma.kundliLead) {
      return {
        leads: [],
        total: 0,
        totalPages: 0,
        page: 1,
        pageSize: 25,
        stats: { total: 0, todayCount: 0, kundliCount: 0, rashiCount: 0 },
      };
    }

    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 25));
    const skip = (page - 1) * pageSize;

    const where = this.buildWhereClause(params);

    const [leads, total] = await Promise.all([
      prisma.kundliLead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
      }),
      prisma.kundliLead.count({ where }),
    ]);

    // Aggregate stats for owner dashboard
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [allTotal, todayCount, kundliCount, rashiCount] = await Promise.all([
      prisma.kundliLead.count(),
      prisma.kundliLead.count({
        where: { createdAt: { gte: startOfToday } },
      }),
      prisma.kundliLead.count({
        where: { OR: [{ source: "KUNDLI" }, { sources: { has: "KUNDLI" } }] },
      }),
      prisma.kundliLead.count({
        where: { OR: [{ source: "RASHI" }, { sources: { has: "RASHI" } }] },
      }),
    ]);

    return {
      leads,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      stats: {
        total: allTotal,
        todayCount,
        kundliCount,
        rashiCount,
      },
    };
  }

  /**
   * Generates RFC 4180 compliant CSV and writes an AuditLog entry (Owner Only).
   * Preserves leading "Lead ID,Name,Phone" header prefix for backward compatibility.
   */
  public static async exportLeadsCsv(
    actorEmail: string,
    filters: Omit<GetLeadsParams, "page" | "pageSize"> = {}
  ): Promise<string> {
    if (!prisma || !prisma.kundliLead) {
      throw new Error("Database unavailable for CSV export.");
    }

    const where = this.buildWhereClause(filters);

    const leads = await prisma.kundliLead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    const headers = [
      "Lead ID",
      "Name",
      "Phone",
      "Email",
      "Gender",
      "Date of Birth",
      "Time of Birth",
      "Place of Birth",
      "Source Page",
      "User ID",
      "Consent Given",
      "Consent Version",
      "Consent Timestamp",
      "Created At",
      "Updated At",
      "Source",
      "Tools Used",
      "Time Unknown",
      "Timezone ID",
      "Rashi (Moon Sign)",
      "Nakshatra",
      "Lagna",
      "Western Sun Sign",
      "Tool History",
    ];

    const escapeCsv = (str: any) => {
      if (str === null || str === undefined) return '""';
      // Neutralize spreadsheet formula injection (=, +, -, @) on user text fields
      const raw = String(str);
      const safe = /^[=+\-@\t\r]/.test(raw) && !/^\+\d/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const rows = leads.map((l) => [
      escapeCsv(l.id),
      escapeCsv(l.name),
      escapeCsv(l.phone),
      escapeCsv(l.email || ""),
      escapeCsv(l.gender),
      escapeCsv(l.dob ? l.dob.toISOString().split("T")[0] : ""),
      escapeCsv(l.timeOfBirth),
      escapeCsv(l.placeOfBirth),
      escapeCsv(l.sourcePage),
      escapeCsv(l.userId || ""),
      escapeCsv(l.consentGiven ? "YES" : "NO"),
      escapeCsv(l.consentVersion),
      escapeCsv(l.consentTimestamp ? l.consentTimestamp.toISOString() : ""),
      escapeCsv(l.createdAt ? l.createdAt.toISOString() : ""),
      escapeCsv(l.updatedAt ? l.updatedAt.toISOString() : ""),
      escapeCsv(l.source || "KUNDLI"),
      escapeCsv(Array.isArray(l.sources) ? l.sources.join(" | ") : l.source || "KUNDLI"),
      escapeCsv(l.timeUnknown ? "YES" : "NO"),
      escapeCsv(l.timezoneId || ""),
      escapeCsv(l.rashi || ""),
      escapeCsv(l.nakshatra || ""),
      escapeCsv(l.lagna || ""),
      escapeCsv(l.westernSunSign || ""),
      escapeCsv(
        Array.isArray(l.toolHistory)
          ? (l.toolHistory as unknown as ToolHistoryEntry[])
              .map((h) => `${h.tool}@${h.usedAt}${h.rashi ? `(${h.rashi})` : ""}`)
              .join("; ")
          : ""
      ),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    const filterNote =
      filters.source && filters.source !== "ALL" ? ` [source=${filters.source}]` : "";

    // Write audit log entry
    await AuditLogService.log({
      action: "EXPORT_KUNDLI_LEADS",
      actorEmail,
      targetType: "KundliLead",
      notes: `Exported ${leads.length} leads${filterNote} to CSV download.`,
    });

    return csvContent;
  }

  /**
   * Deletes a lead on seeker request and logs the action (Owner Only).
   */
  public static async deleteLead(leadId: string, actorEmail: string, reason?: string) {
    if (!prisma || !prisma.kundliLead) {
      throw new Error("Database unavailable.");
    }

    const lead = await prisma.kundliLead.findUnique({
      where: { id: leadId },
    });

    if (!lead) {
      throw new Error("Lead record not found.");
    }

    await prisma.kundliLead.delete({
      where: { id: leadId },
    });

    await AuditLogService.log({
      action: "DELETE_KUNDLI_LEAD",
      actorEmail,
      targetId: leadId,
      targetType: "KundliLead",
      previousState: {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        source: lead.source,
        sources: lead.sources,
        consentTimestamp: lead.consentTimestamp,
      },
      notes: reason || "Seeker requested data erasure under DPDP/GDPR rights.",
    });

    return { success: true, deletedId: leadId };
  }
}
