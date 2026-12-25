import { NextRequest, NextResponse } from "next/server";
import { getOwnerEmail, getServerAuthUser } from "@/lib/auth/serverAuth";
import { isOwnerEmail } from "@/lib/auth/staffPermissions";
import { KundliLeadService } from "@/lib/services/kundliLeadService";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/leads/export
 * Owner-Only CSV export for free Kundli leads.
 * Automatically audit-logs the export event with actor email and timestamp.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await getServerAuthUser();

    if (!auth.isAuthenticated || !isOwnerEmail(auth.email)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Owner privilege required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const sourceParam = (searchParams.get("source") || "ALL").toUpperCase();
    const source =
      sourceParam === "KUNDLI" || sourceParam === "RASHI"
        ? (sourceParam as "KUNDLI" | "RASHI")
        : "ALL";
    const search = searchParams.get("search") || undefined;
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;

    const csvContent = await KundliLeadService.exportLeadsCsv(
      auth.email || getOwnerEmail(),
      { source, search, startDate, endDate }
    );

    const filename = `aapka-astro-leads-${source.toLowerCase()}-${new Date().toISOString().split("T")[0]}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error: any) {
    console.error("[API /api/admin/leads/export] CSV Export Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to generate CSV export." },
      { status: 500 }
    );
  }
}
