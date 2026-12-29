/**
 * ============================================================================
 * CORPORATE VASTU ENQUIRY EMAIL SERVICE (RESEND)
 * ============================================================================
 * Sends:
 * 1. Owner notification email with full corporate enquiry brief.
 * 2. Short acknowledgement email to the enquirer (no fees quoted, no guarantees).
 *
 * RESILIENCE CONTRACT:
 * - Never throws. A failed email NEVER loses or rolls back a saved enquiry.
 * - Delivery outcomes are persisted on CorporateVastuEnquiry row.
 */

import { AuditLogService } from "./auditLogService";
import { getOwnerEmails } from "@/lib/auth/staffPermissions";
import { isEmailEnabled } from "@/lib/utils/resilience";

export interface CorporateEnquiryEmailPayload {
  enquiryId: string;
  referenceCode: string;
  fullName: string;
  designationDisplay: string;
  companyName: string;
  industryDisplay: string;
  cityState: string;
  businessEmail: string;
  contactNumber: string;
  propertyTypeDisplay: string;
  approximateAreaSqFt: number | null;
  consultationRequired: string;
  projectDetails: string;
}

export interface EmailSendResult {
  status: "DELIVERED" | "FAILED" | "SIMULATED";
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendViaResend(params: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  if (!isEmailEnabled()) {
    return {
      status: "SIMULATED",
      error: "Email provider (RESEND_API_KEY) not configured in this environment.",
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      status: "FAILED",
      error: "Missing RESEND_API_KEY configuration.",
    };
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "AapkaAstro Corporate Advisory <notifications@aapkaastro.com>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: params.to,
        reply_to: params.replyTo,
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`);
      return {
        status: "FAILED",
        error: `Resend HTTP ${res.status}: ${errText.slice(0, 300)}`,
      };
    }

    return { status: "DELIVERED" };
  } catch (err: unknown) {
    return {
      status: "FAILED",
      error: err instanceof Error ? err.message : "Unexpected email dispatch failure",
    };
  }
}

export class CorporateVastuEmailService {
  /**
   * Sends both Owner notification and enquirer acknowledgement best-effort.
   * Accepts an optional custom sender for deterministic failure-resilience tests.
   */
  public static async dispatchEnquiryEmails(
    payload: CorporateEnquiryEmailPayload,
    senderFn: typeof sendViaResend = sendViaResend
  ): Promise<{ ownerResult: EmailSendResult; clientResult: EmailSendResult }> {
    const ownerEmails = getOwnerEmails();
    const safeName = escapeHtml(payload.fullName);
    const safeCompany = escapeHtml(payload.companyName);
    const safeDesignation = escapeHtml(payload.designationDisplay);
    const safeIndustry = escapeHtml(payload.industryDisplay);
    const safeCity = escapeHtml(payload.cityState);
    const safeEmail = escapeHtml(payload.businessEmail);
    const safePhone = escapeHtml(payload.contactNumber);
    const safeProperty = escapeHtml(payload.propertyTypeDisplay);
    const safeConsultation = escapeHtml(payload.consultationRequired);
    const safeDetails = escapeHtml(payload.projectDetails).replace(/\n/g, "<br/>");
    const areaLine = payload.approximateAreaSqFt
      ? `${payload.approximateAreaSqFt.toLocaleString("en-IN")} sq. ft.`
      : "Not specified";

    const ownerHtml = `
      <div style="font-family:Georgia,serif;color:#0B1B32;max-width:640px;margin:0 auto;border:1px solid #C5A059;background:#FAF8F4;padding:24px;">
        <div style="font-family:sans-serif;font-size:11px;letter-spacing:2px;color:#C5A059;text-transform:uppercase;font-weight:700;">
          AapkaAstro &middot; Corporate Vastu Advisory
        </div>
        <h2 style="margin:8px 0 16px;color:#0B1B32;">New Corporate Enquiry: ${escapeHtml(payload.referenceCode)}</h2>
        <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;">
          <tr><td style="padding:6px 0;font-weight:700;width:180px;">Full Name</td><td>${safeName}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Designation</td><td>${safeDesignation}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Company Name</td><td>${safeCompany}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Industry</td><td>${safeIndustry}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">City / State</td><td>${safeCity}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Business Email</td><td>${safeEmail}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Contact Number</td><td>${safePhone}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Property Type</td><td>${safeProperty}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Approx. Area</td><td>${escapeHtml(areaLine)}</td></tr>
          <tr><td style="padding:6px 0;font-weight:700;">Consultation</td><td>${safeConsultation}</td></tr>
        </table>
        <div style="margin-top:16px;padding:12px;background:#FFFFFF;border-left:3px solid #C5A059;font-family:sans-serif;font-size:13px;line-height:1.5;">
          <strong>Project Details:</strong><br/>${safeDetails}
        </div>
      </div>
    `;

    const clientHtml = `
      <div style="font-family:Georgia,serif;color:#0B1B32;max-width:600px;margin:0 auto;border:1px solid #C5A059;background:#FAF8F4;padding:24px;">
        <div style="font-family:sans-serif;font-size:11px;letter-spacing:2px;color:#C5A059;text-transform:uppercase;font-weight:700;">
          AapkaAstro &middot; Corporate Vastu Advisory
        </div>
        <h2 style="margin:10px 0 12px;color:#0B1B32;">Confidential Enquiry Received</h2>
        <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#22324A;">
          Dear ${safeName},
        </p>
        <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#22324A;">
          Thank you for contacting AapkaAstro Corporate Vastu Advisory on behalf of <strong>${safeCompany}</strong>.
          Your enquiry for <strong>${safeConsultation}</strong> advisory has been received confidentially under reference <strong>${escapeHtml(payload.referenceCode)}</strong>.
        </p>
        <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#22324A;">
          Our advisory desk will review your project details and connect with you directly to schedule a confidential discussion.
        </p>
        <p style="font-family:sans-serif;font-size:12px;color:#526074;border-top:1px solid #DDD6C7;padding-top:12px;margin-top:20px;">
          AapkaAstro &middot; Corporate Vastu Advisory &middot; Aligning Spaces. Empowering Businesses.<br/>
          Vastu advisory is based on traditional principles and is complementary to professional architectural, engineering and business advice. Specific financial or business outcomes are not guaranteed.
        </p>
      </div>
    `;

    let ownerResult: EmailSendResult;
    try {
      ownerResult = await senderFn({
        to: ownerEmails,
        subject: `[Corporate Vastu] ${payload.referenceCode} — ${payload.companyName} (${payload.consultationRequired})`,
        html: ownerHtml,
        replyTo: payload.businessEmail,
      });
    } catch (err: unknown) {
      ownerResult = {
        status: "FAILED",
        error: err instanceof Error ? err.message : "Owner email error",
      };
    }

    let clientResult: EmailSendResult;
    try {
      clientResult = await senderFn({
        to: [payload.businessEmail],
        subject: `Confidential Enquiry Received — ${payload.referenceCode} | AapkaAstro Corporate Vastu Advisory`,
        html: clientHtml,
      });
    } catch (err: unknown) {
      clientResult = {
        status: "FAILED",
        error: err instanceof Error ? err.message : "Acknowledgement email error",
      };
    }

    if (ownerResult.status === "FAILED" || clientResult.status === "FAILED") {
      try {
        await AuditLogService.log({
          action: "CORPORATE_VASTU_EMAIL_FAILED",
          actorEmail: "system",
          targetId: payload.enquiryId,
          targetType: "CorporateVastuEnquiry",
          notes: `Owner: ${ownerResult.status}${ownerResult.error ? ` (${ownerResult.error})` : ""}; Client: ${clientResult.status}${clientResult.error ? ` (${clientResult.error})` : ""}`,
        });
      } catch {
        // Non-blocking audit log failure
      }
    }

    return { ownerResult, clientResult };
  }
}
