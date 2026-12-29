import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { canAccessSection } from "@/lib/auth/permissionPolicy";
import { CorporateVastuEnquiryService } from "@/lib/services/corporateVastuEnquiryService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json(
      { success: false, message: "Unauthorized: Authentication required." },
      { status: 401 }
    );
  }
  if (!canAccessSection(auth, "corporate", "VIEW")) {
    return NextResponse.json(
      { success: false, message: "Forbidden: Corporate Vastu permission required." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const result = await CorporateVastuEnquiryService.listEnquiries({
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      industry: searchParams.get("industry") || undefined,
      consultationRequired: searchParams.get("consultationRequired") || undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      page: Number(searchParams.get("page")) || 1,
      pageSize: Number(searchParams.get("pageSize")) || 25,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("[API /api/admin/corporate-vastu/enquiries] GET error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load corporate enquiries." },
      { status: 500 }
    );
  }
}
