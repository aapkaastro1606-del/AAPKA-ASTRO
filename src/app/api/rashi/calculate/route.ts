import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  calculateRashiProfile,
  RashiValidationError,
} from "@/lib/astrology/rashiCalculator";
import { KundliLeadService } from "@/lib/services/kundliLeadService";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { rashiCalcRateLimiter } from "@/lib/security/rateLimiter";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const RashiRequestSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name too long"),
  phone: z.string().trim().min(8, "Valid phone or WhatsApp number is required").max(25),
  email: z.string().trim().email("Invalid email format").optional().nullable().or(z.literal("")),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Birth date must be YYYY-MM-DD"),
  birthTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Birth time must be HH:MM")
    .optional()
    .nullable()
    .or(z.literal("")),
  timeUnknown: z.boolean().default(false),
  birthPlace: z.string().trim().min(2, "Please select a birth place from search results").max(250),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  timezoneId: z.string().trim().min(1, "Valid IANA timezone is required").max(100),
  consentGiven: z.boolean(),
  consentText: z.string().optional(),
  consentVersion: z.string().optional(),
  language: z.enum(["en", "hi"]).optional().default("en"),
  honeypot: z.string().optional().nullable(),
  website_hp: z.string().optional().nullable(),
  formRenderedAt: z.number().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. IP Rate Limiting: 20 requests/minute
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateLimit = rashiCalcRateLimiter.check(ip);
    if (!rateLimit.allowed) {
      console.warn(`[API /api/rashi/calculate] Rate limit exceeded for IP: ${ip}`);
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          message: "Too many requests. Please wait a minute and try again.",
          messageHi: "बहुत अधिक अनुरोध भेजे गए हैं। कृपया एक मिनट प्रतीक्षा करें और पुनः प्रयास करें।",
        },
        { status: 429 }
      );
    }

    // 2. Strict Schema Validation
    const body = await req.json();
    const parsed = RashiRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_INPUT",
          message: "Please check your details and select a valid birth place from the search results.",
          messageHi: "कृपया अपने विवरण जाँचें और खोज परिणामों में से मान्य जन्म स्थान चुनें।",
          errors: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isHi = data.language === "hi";

    // 3. Explicit unticked-by-default consent check (mandatory)
    if (data.consentGiven !== true) {
      return NextResponse.json(
        {
          success: false,
          code: "CONSENT_REQUIRED",
          message:
            "Please tick the consent box (confirming you are 18+ and agree to be contacted about consultations) to view your result.",
          messageHi:
            "अपना परिणाम देखने के लिए कृपया सहमति बॉक्स चुनें (18+ आयु की पुष्टि और परामर्श हेतु संपर्क की सहमति)।",
        },
        { status: 400 }
      );
    }

    // 4. Anti-spam (honeypot + velocity) & phone validation before calculating
    try {
      KundliLeadService.validateSubmission({
        name: data.name,
        phone: data.phone,
        consentGiven: data.consentGiven,
        honeypot: data.honeypot || data.website_hp || undefined,
        formRenderedAt: data.formRenderedAt || undefined,
        ipAddress: ip,
        skipRateLimit: true, // Already rate-limited by rashiCalcRateLimiter above
      });
    } catch (validationErr: any) {
      return NextResponse.json(
        {
          success: false,
          code: "SUBMISSION_REJECTED",
          message: validationErr.message || "Submission rejected.",
          messageHi: "प्रस्तुति अस्वीकृत: कृपया मान्य नाम, कम से कम 10 अंकों का फ़ोन नंबर और सहमति दर्ज करें।",
        },
        { status: 400 }
      );
    }

    // 5. Real Astronomical Calculation (same engine & Lahiri ayanamsa as Kundli generator)
    let result;
    try {
      result = calculateRashiProfile({
        birthDate: data.birthDate,
        birthTime: data.timeUnknown ? null : data.birthTime || null,
        timeUnknown: data.timeUnknown,
        birthPlace: data.birthPlace,
        latitude: data.latitude,
        longitude: data.longitude,
        timezoneId: data.timezoneId,
      });
    } catch (calcErr: any) {
      if (calcErr instanceof RashiValidationError) {
        return NextResponse.json(
          {
            success: false,
            code: calcErr.code,
            message: calcErr.messageEn,
            messageHi: calcErr.messageHi,
          },
          { status: 400 }
        );
      }
      console.error("[API /api/rashi/calculate] Calculation engine error:", calcErr);
      return NextResponse.json(
        {
          success: false,
          code: "CALCULATION_FAILED",
          message:
            "We could not complete the astronomical calculation for these inputs. Please verify your birth date, time, and place and try again.",
          messageHi:
            "इन विवरणों के लिए खगोलीय गणना पूरी नहीं हो सकी। कृपया अपनी जन्म तिथि, समय और स्थान जाँचकर पुनः प्रयास करें।",
        },
        { status: 500 }
      );
    }

    // 6. Save Lead into the single existing `kundli_leads` table with source="RASHI"
    // A failure to save MUST be logged and MUST NOT return a wrong astronomical result.
    let leadSaved = false;
    let leadId: string | null = null;
    let leadIsUpdate = false;
    let leadError: string | null = null;
    let leadErrorHi: string | null = null;

    try {
      const auth = await getServerAuthUser();
      const userAgent = req.headers.get("user-agent") || null;

      const consentText =
        data.consentText?.trim() ||
        (isHi
          ? KundliLeadService.RASHI_CONSENT_TEXT_HI
          : KundliLeadService.RASHI_CONSENT_TEXT_EN);
      const consentVersion =
        data.consentVersion?.trim() || KundliLeadService.RASHI_CONSENT_VERSION;

      const saved = await KundliLeadService.captureLead({
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        gender: "unspecified",
        birthDate: data.birthDate,
        birthTime: data.timeUnknown ? "UNKNOWN" : result.inputs.birthTime || "00:00",
        timeUnknown: data.timeUnknown,
        birthPlace: result.inputs.birthPlace,
        latitude: result.inputs.latitude,
        longitude: result.inputs.longitude,
        timezone: result.inputs.historicalOffsetHours,
        timezoneId: result.inputs.timezoneId,
        source: "RASHI",
        sourcePage: "/know-your-rashi",
        rashi: result.summary.rashiLabel,
        nakshatra: result.summary.nakshatraLabel,
        lagna: result.summary.lagnaLabel,
        westernSunSign: result.summary.westernSunSignLabel,
        userId: auth.userId || null,
        consentGiven: true,
        consentText,
        consentVersion,
        ipAddress: ip,
        userAgent,
      });

      leadSaved = saved.success;
      leadId = saved.leadId;
      leadIsUpdate = saved.isUpdate;
    } catch (saveErr: any) {
      console.error("[API /api/rashi/calculate] Failed to save RASHI lead to DB:", saveErr);
      leadSaved = false;
      leadError =
        "Your calculation below is accurate, but we could not save your contact details right now.";
      leadErrorHi =
        "नीचे दी गई गणना सटीक है, परंतु हम अभी आपका संपर्क विवरण सुरक्षित नहीं कर सके।";
    }

    return NextResponse.json({
      success: true,
      result,
      leadSaved,
      leadId,
      leadIsUpdate,
      leadError,
      leadErrorHi,
    });
  } catch (err: any) {
    console.error("[API /api/rashi/calculate] Unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        code: "SERVER_ERROR",
        message: "Something went wrong while processing your request. Please try again.",
        messageHi: "आपका अनुरोध संसाधित करते समय समस्या आई। कृपया पुनः प्रयास करें।",
      },
      { status: 500 }
    );
  }
}
