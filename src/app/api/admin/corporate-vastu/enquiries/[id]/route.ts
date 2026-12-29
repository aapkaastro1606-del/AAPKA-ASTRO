import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { canAccessSection } from "@/lib/auth/permissionPolicy";
import { CorporateVastuEnquiryService } from "@/lib/services/corporateVastuEnquiryService";
import { CORPORATE_ENQUIRY_STATUSES } from "@/config/corporateVastuDefaults";

export const dynamic = "force-dynamic";

const UpdateEnquirySchema = z.object({
  status: z.enum(CORPORATE_ENQUIRY_STATUSES).optional(),
  privateNotes: z.string().max(4000).nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!canAccessSection(auth, "corporate", "VIEW")) {
    return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;
  const enquiry = await CorporateVastuEnquiryService.getEnquiryById(id);
  if (!enquiry) {
    return NextResponse.json({ success: false, message: "Enquiry not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, enquiry });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!canAccessSection(auth, "corporate", "MANAGE")) {
    return NextResponse.json(
      { success: false, message: "Forbidden: MANAGE permission for Corporate Vastu required." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON." }, { status: 400 });
  }

  const parsed = UpdateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Invalid update payload.", errors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const updated = await CorporateVastuEnquiryService.updateEnquiry(
    id,
    parsed.data,
    auth.email || "staff"
  );
  if (!updated) {
    return NextResponse.json({ success: false, message: "Enquiry not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, enquiry: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!canAccessSection(auth, "corporate", "MANAGE")) {
    return NextResponse.json(
      { success: false, message: "Forbidden: MANAGE permission for Corporate Vastu required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const deleted = await CorporateVastuEnquiryService.deleteEnquiry(
    id,
    auth.email || "staff"
  );
  if (!deleted) {
    return NextResponse.json({ success: false, message: "Enquiry not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: "Enquiry deleted." });
}
