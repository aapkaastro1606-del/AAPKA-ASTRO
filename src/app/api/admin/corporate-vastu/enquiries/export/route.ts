import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { canAccessSection } from "@/lib/auth/permissionPolicy";
import { CorporateVastuEnquiryService } from "@/lib/services/corporateVastuEnquiryService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!canAccessSection(auth, "corporate", "VIEW")) {
    return NextResponse.json(
      { success: false, message: "Forbidden: Corporate Vastu permission required." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const csv = await CorporateVastuEnquiryService.exportEnquiriesCsv(
      auth.email || "staff",
      {
        search: searchParams.get("search") || undefined,
        status: searchParams.get("status") || undefined,
        industry: searchParams.get("industry") || undefined,
        consultationRequired: searchParams.get("consultationRequired") || undefined,
        startDate: searchParams.get("startDate") || undefined,
        endDate: searchParams.get("endDate") || undefined,
      }
    );

    const filename = `corporate-vastu-enquiries-${new Date().toISOString().split("T")[0]}.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("[API /api/admin/corporate-vastu/enquiries/export] error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to export corporate enquiries." },
      { status: 500 }
    );
  }
}
