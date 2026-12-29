import { NextRequest, NextResponse } from "next/server";
import { corporateVastuRateLimiter } from "@/lib/security/rateLimiter";
import { CorporateVastuEnquiryService } from "@/lib/services/corporateVastuEnquiryService";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  const rateLimit = corporateVastuRateLimiter.check(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        code: "RATE_LIMITED",
        message: "Too many enquiries received from this connection. Please wait a few minutes and try again, or reach us on WhatsApp.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        code: "INVALID_JSON",
        message: "Invalid request payload.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await CorporateVastuEnquiryService.createEnquiry(body, {
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || null,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          code: result.code,
          message: result.message,
          errors: "errors" in result ? result.errors : undefined,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        referenceCode: result.referenceCode,
        enquiryId: result.enquiry.id,
        emailStatus: result.emailStatus,
        message: "Your confidential enquiry has been recorded.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API /api/corporate-vastu/enquiry] Database save error:", err);
    return NextResponse.json(
      {
        success: false,
        code: "SAVE_FAILED",
        message:
          "We could not save your enquiry right now. Your details have been kept on screen — please try again or contact us directly on WhatsApp.",
      },
      { status: 500 }
    );
  }
}
