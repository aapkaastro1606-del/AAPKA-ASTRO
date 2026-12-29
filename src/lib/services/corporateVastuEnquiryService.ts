import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { AuditLogService } from "./auditLogService";
import {
  CORPORATE_CONSENT_TEXT,
  CORPORATE_CONSENT_VERSION,
  CORPORATE_CONSULTATION_TYPES,
  CORPORATE_DESIGNATION_OPTIONS,
  CORPORATE_ENQUIRY_STATUSES,
  CORPORATE_PROPERTY_TYPES,
  CORPORATE_VASTU_INDUSTRIES,
  CorporateEnquiryStatus,
} from "@/config/corporateVastuDefaults";
export { CORPORATE_CONSENT_TEXT, CORPORATE_CONSENT_VERSION };
import {
  CorporateVastuEmailService,
  EmailSendResult,
} from "./corporateVastuEmailService";

export const MAX_PROJECT_DETAILS_LENGTH = 3000;

const INDUSTRY_CHOICES = [...CORPORATE_VASTU_INDUSTRIES, "Other"] as const;

export function isValidCorporatePhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^[+\d][\d\s\-()]{6,24}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  // Accept valid Indian 10-digit numbers (or +91...) and E.164 international numbers (7..15 digits)
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits) || /^\d{10}$/.test(digits);
  }
  return digits.length >= 7 && digits.length <= 15;
}

export const CorporateEnquirySchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required (at least 2 characters).").max(120),
    designation: z.enum(CORPORATE_DESIGNATION_OPTIONS, {
      message: "Please select a valid designation.",
    }),
    designationOther: z.string().trim().max(120).optional().nullable(),
    companyName: z.string().trim().min(2, "Company name is required.").max(160),
    industry: z.enum(INDUSTRY_CHOICES, {
      message: "Please select your industry.",
    }),
    industryOther: z.string().trim().max(120).optional().nullable(),
    cityState: z.string().trim().min(2, "City / State is required.").max(120),
    businessEmail: z.string().trim().email("Please enter a valid business email address.").max(160),
    contactNumber: z
      .string()
      .trim()
      .refine(isValidCorporatePhone, "Please enter a valid Indian or international contact number."),
    propertyType: z.enum(CORPORATE_PROPERTY_TYPES, {
      message: "Please select a property type.",
    }),
    propertyTypeOther: z.string().trim().max(120).optional().nullable(),
    approximateAreaSqFt: z
      .union([z.number(), z.string(), z.null(), z.undefined()])
      .transform((val) => {
        if (val === null || val === undefined || val === "") return null;
        const num = typeof val === "number" ? val : Number(String(val).replace(/,/g, "").trim());
        return num;
      })
      .refine(
        (val) => val === null || (Number.isFinite(val) && val > 0 && val <= 1_000_000_000),
        "Approximate area must be a positive number."
      ),
    consultationRequired: z.enum(CORPORATE_CONSULTATION_TYPES, {
      message: "Please select the consultation type required.",
    }),
    projectDetails: z
      .string()
      .trim()
      .min(10, "Please share brief project details (at least 10 characters).")
      .max(
        MAX_PROJECT_DETAILS_LENGTH,
        `Project details must not exceed ${MAX_PROJECT_DETAILS_LENGTH} characters.`
      ),
    consentGiven: z.boolean().refine((v) => v === true, {
      message: "Please tick the consent box after reviewing the Privacy Policy.",
    }),
    website_hp: z.string().optional().nullable(),
    formRenderedAt: z.number().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.designation === "Other" && (!data.designationOther || data.designationOther.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["designationOther"],
        message: "Please specify your designation.",
      });
    }
    if (data.industry === "Other" && (!data.industryOther || data.industryOther.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["industryOther"],
        message: "Please specify your industry.",
      });
    }
    if (
      data.propertyType === "Other" &&
      (!data.propertyTypeOther || data.propertyTypeOther.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["propertyTypeOther"],
        message: "Please specify the property type.",
      });
    }
  });

export type CorporateEnquiryValidated = z.infer<typeof CorporateEnquirySchema>;

export interface ListCorporateEnquiriesParams {
  search?: string;
  status?: string;
  industry?: string;
  consultationRequired?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Neutralizes spreadsheet formula injection characters (=, +, -, @, tab, CR).
 */
export function csvSafeCell(value: unknown): string {
  const str = String(value ?? "");
  const trimmedLeading = str.replace(/\r?\n/g, " ");
  const dangerous = /^[=+\-@\t\r]/.test(trimmedLeading);
  const safe = dangerous ? `'${trimmedLeading}` : trimmedLeading;
  return `"${safe.replace(/"/g, '""')}"`;
}

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CV-${year}-${suffix}`;
}

export class CorporateVastuEnquiryService {
  /**
   * Validates anti-spam honeypot & velocity check before database insertion.
   */
  public static checkAntiSpam(input: { website_hp?: string | null; formRenderedAt?: number | null }) {
    if (input.website_hp && input.website_hp.trim().length > 0) {
      throw new Error("SPAM_DETECTED");
    }
    if (input.formRenderedAt && Number(input.formRenderedAt) > 0) {
      const elapsed = Date.now() - Number(input.formRenderedAt);
      if (elapsed < 800) {
        throw new Error("TOO_FAST");
      }
    }
  }

  /**
   * Creates exactly ONE enquiry record in PostgreSQL, then dispatches emails best-effort.
   * Failed email delivery NEVER rolls back or fails the saved enquiry.
   */
  public static async createEnquiry(
    rawInput: unknown,
    meta: { ipAddress?: string | null; userAgent?: string | null },
    emailDispatcher?: (payload: Parameters<typeof CorporateVastuEmailService.dispatchEnquiryEmails>[0]) => Promise<{
      ownerResult: EmailSendResult;
      clientResult: EmailSendResult;
    }>
  ) {
    const parsed = CorporateEnquirySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        code: "VALIDATION_ERROR" as const,
        errors: parsed.error.flatten().fieldErrors,
        message: parsed.error.issues[0]?.message || "Please check all required fields.",
      };
    }

    const data = parsed.data;
    try {
      this.checkAntiSpam(data);
    } catch (spamErr: unknown) {
      const code = spamErr instanceof Error ? spamErr.message : "SPAM_DETECTED";
      return {
        ok: false as const,
        code: code === "TOO_FAST" ? ("TOO_FAST" as const) : ("SPAM_DETECTED" as const),
        message:
          code === "TOO_FAST"
            ? "Submission was completed too quickly. Please review your details and submit again."
            : "Submission could not be accepted.",
      };
    }

    const referenceCode = generateReferenceCode();
    const consentTimestamp = new Date();

    const created = await prisma.corporateVastuEnquiry.create({
      data: {
        referenceCode,
        fullName: data.fullName,
        designation: data.designation,
        designationOther: data.designation === "Other" ? data.designationOther?.trim() || null : null,
        companyName: data.companyName,
        industry: data.industry,
        industryOther: data.industry === "Other" ? data.industryOther?.trim() || null : null,
        cityState: data.cityState,
        businessEmail: data.businessEmail.toLowerCase(),
        contactNumber: data.contactNumber,
        propertyType: data.propertyType,
        propertyTypeOther: data.propertyType === "Other" ? data.propertyTypeOther?.trim() || null : null,
        approximateAreaSqFt: data.approximateAreaSqFt,
        consultationRequired: data.consultationRequired,
        projectDetails: data.projectDetails,
        consentGiven: true,
        consentText: CORPORATE_CONSENT_TEXT,
        consentVersion: CORPORATE_CONSENT_VERSION,
        consentTimestamp,
        status: "NEW",
        ipAddress: meta.ipAddress || null,
        userAgent: meta.userAgent || null,
      },
    });

    const designationDisplay =
      created.designation === "Other" && created.designationOther
        ? `Other (${created.designationOther})`
        : created.designation;
    const industryDisplay =
      created.industry === "Other" && created.industryOther
        ? `Other (${created.industryOther})`
        : created.industry;
    const propertyTypeDisplay =
      created.propertyType === "Other" && created.propertyTypeOther
        ? `Other (${created.propertyTypeOther})`
        : created.propertyType;

    // Best-effort email notifications — NEVER throws or rolls back the saved row
    const dispatch = emailDispatcher || CorporateVastuEmailService.dispatchEnquiryEmails;
    let ownerResult: EmailSendResult = { status: "FAILED", error: "Dispatch not attempted" };
    let clientResult: EmailSendResult = { status: "FAILED", error: "Dispatch not attempted" };

    try {
      const results = await dispatch({
        enquiryId: created.id,
        referenceCode: created.referenceCode,
        fullName: created.fullName,
        designationDisplay,
        companyName: created.companyName,
        industryDisplay,
        cityState: created.cityState,
        businessEmail: created.businessEmail,
        contactNumber: created.contactNumber,
        propertyTypeDisplay,
        approximateAreaSqFt: created.approximateAreaSqFt,
        consultationRequired: created.consultationRequired,
        projectDetails: created.projectDetails,
      });
      ownerResult = results.ownerResult;
      clientResult = results.clientResult;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Email dispatch threw unexpected error";
      ownerResult = { status: "FAILED", error: msg };
      clientResult = { status: "FAILED", error: msg };
    }

    try {
      await prisma.corporateVastuEnquiry.update({
        where: { id: created.id },
        data: {
          ownerEmailStatus: ownerResult.status,
          ownerEmailError: ownerResult.error || null,
          clientEmailStatus: clientResult.status,
          clientEmailError: clientResult.error || null,
        },
      });
    } catch (updateErr) {
      console.warn("[CorporateVastuEnquiryService] Could not record email status:", updateErr);
    }

    return {
      ok: true as const,
      enquiry: created,
      referenceCode: created.referenceCode,
      emailStatus: {
        owner: ownerResult.status,
        client: clientResult.status,
      },
    };
  }

  private static buildWhere(params: ListCorporateEnquiriesParams) {
    const where: Record<string, unknown> = {};

    if (params.status && params.status !== "ALL") {
      where.status = params.status;
    }
    if (params.industry && params.industry !== "ALL") {
      where.industry = params.industry;
    }
    if (params.consultationRequired && params.consultationRequired !== "ALL") {
      where.consultationRequired = params.consultationRequired;
    }
    if (params.startDate || params.endDate) {
      const createdAt: Record<string, Date> = {};
      if (params.startDate) {
        const start = new Date(`${params.startDate}T00:00:00.000Z`);
        if (!Number.isNaN(start.getTime())) createdAt.gte = start;
      }
      if (params.endDate) {
        const end = new Date(`${params.endDate}T23:59:59.999Z`);
        if (!Number.isNaN(end.getTime())) createdAt.lte = end;
      }
      if (Object.keys(createdAt).length > 0) {
        where.createdAt = createdAt;
      }
    }
    if (params.search && params.search.trim().length > 0) {
      const q = params.search.trim();
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { companyName: { contains: q, mode: "insensitive" } },
        { businessEmail: { contains: q, mode: "insensitive" } },
        { contactNumber: { contains: q, mode: "insensitive" } },
        { cityState: { contains: q, mode: "insensitive" } },
        { referenceCode: { contains: q, mode: "insensitive" } },
        { projectDetails: { contains: q, mode: "insensitive" } },
      ];
    }

    return where;
  }

  public static async listEnquiries(params: ListCorporateEnquiriesParams = {}) {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize || 25));
    const where = this.buildWhere(params);

    const [enquiries, filteredTotal, totalCount, newCount] = await Promise.all([
      prisma.corporateVastuEnquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.corporateVastuEnquiry.count({ where }),
      prisma.corporateVastuEnquiry.count(),
      prisma.corporateVastuEnquiry.count({ where: { status: "NEW" } }),
    ]);

    return {
      enquiries,
      pagination: {
        page,
        pageSize,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / pageSize)),
      },
      stats: {
        totalCount,
        newCount,
      },
    };
  }

  public static async getEnquiryById(id: string) {
    return prisma.corporateVastuEnquiry.findUnique({ where: { id } });
  }

  public static async updateEnquiry(
    id: string,
    patch: { status?: CorporateEnquiryStatus; privateNotes?: string | null },
    actorEmail: string
  ) {
    const existing = await prisma.corporateVastuEnquiry.findUnique({ where: { id } });
    if (!existing) return null;

    if (patch.status && !CORPORATE_ENQUIRY_STATUSES.includes(patch.status)) {
      throw new Error("Invalid enquiry status.");
    }

    const updated = await prisma.corporateVastuEnquiry.update({
      where: { id },
      data: {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.privateNotes !== undefined ? { privateNotes: patch.privateNotes } : {}),
      },
    });

    await AuditLogService.log({
      action: "UPDATE_CORPORATE_VASTU_ENQUIRY",
      actorEmail,
      targetId: updated.id,
      targetType: "CorporateVastuEnquiry",
      previousState: { status: existing.status, privateNotes: existing.privateNotes },
      newState: { status: updated.status, privateNotes: updated.privateNotes },
      notes: `Updated ${updated.referenceCode} (${updated.companyName})`,
    });

    return updated;
  }

  public static async deleteEnquiry(id: string, actorEmail: string, reason?: string) {
    const existing = await prisma.corporateVastuEnquiry.findUnique({ where: { id } });
    if (!existing) return false;

    await prisma.corporateVastuEnquiry.delete({ where: { id } });

    await AuditLogService.log({
      action: "DELETE_CORPORATE_VASTU_ENQUIRY",
      actorEmail,
      targetId: id,
      targetType: "CorporateVastuEnquiry",
      notes: `Deleted ${existing.referenceCode} (${existing.companyName})${reason ? ` — ${reason}` : ""}`,
    });

    return true;
  }

  public static async exportEnquiriesCsv(
    actorEmail: string,
    params: ListCorporateEnquiriesParams = {}
  ): Promise<string> {
    const where = this.buildWhere(params);
    const rows = await prisma.corporateVastuEnquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "Reference Code",
      "Status",
      "Full Name",
      "Designation",
      "Company Name",
      "Industry",
      "City / State",
      "Business Email",
      "Contact Number",
      "Property Type",
      "Approx Area (sq ft)",
      "Consultation Required",
      "Project Details",
      "Private Notes",
      "Consent Given",
      "Consent Version",
      "Consent Timestamp",
      "Owner Email Status",
      "Client Email Status",
      "Created At",
    ];

    const lines = [headers.join(",")];
    for (const r of rows) {
      const designation =
        r.designation === "Other" && r.designationOther
          ? `Other (${r.designationOther})`
          : r.designation;
      const industry =
        r.industry === "Other" && r.industryOther ? `Other (${r.industryOther})` : r.industry;
      const propertyType =
        r.propertyType === "Other" && r.propertyTypeOther
          ? `Other (${r.propertyTypeOther})`
          : r.propertyType;

      lines.push(
        [
          csvSafeCell(r.referenceCode),
          csvSafeCell(r.status),
          csvSafeCell(r.fullName),
          csvSafeCell(designation),
          csvSafeCell(r.companyName),
          csvSafeCell(industry),
          csvSafeCell(r.cityState),
          csvSafeCell(r.businessEmail),
          csvSafeCell(r.contactNumber),
          csvSafeCell(propertyType),
          csvSafeCell(r.approximateAreaSqFt ?? ""),
          csvSafeCell(r.consultationRequired),
          csvSafeCell(r.projectDetails),
          csvSafeCell(r.privateNotes ?? ""),
          csvSafeCell(r.consentGiven ? "YES" : "NO"),
          csvSafeCell(r.consentVersion),
          csvSafeCell(r.consentTimestamp.toISOString()),
          csvSafeCell(r.ownerEmailStatus ?? ""),
          csvSafeCell(r.clientEmailStatus ?? ""),
          csvSafeCell(r.createdAt.toISOString()),
        ].join(",")
      );
    }

    await AuditLogService.log({
      action: "EXPORT_CORPORATE_VASTU_ENQUIRIES",
      actorEmail,
      targetType: "CorporateVastuEnquiry",
      notes: `Exported ${rows.length} corporate Vastu enquiries (status=${params.status || "ALL"}, industry=${params.industry || "ALL"}, search=${params.search || ""})`,
    });

    return lines.join("\r\n");
  }
}
