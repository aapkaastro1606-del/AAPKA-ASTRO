import { NextRequest, NextResponse } from "next/server";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { canAccessSection } from "@/lib/auth/permissionPolicy";
import { CorporateVastuContentService } from "@/lib/services/corporateVastuContentService";
import { CorporateVastuPageContent } from "@/config/corporateVastuDefaults";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await getServerAuthUser();
  if (!auth.isAuthenticated) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!canAccessSection(auth, "corporate", "VIEW")) {
    return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get("action") === "revisions") {
      const revisions = await CorporateVastuContentService.getRevisions();
      return NextResponse.json({ success: true, revisions });
    }

    const pageData = await CorporateVastuContentService.getPageContent();
    return NextResponse.json({ success: true, ...pageData });
  } catch (err) {
    console.error("[API /api/admin/corporate-vastu/content] GET error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load Corporate Vastu page content." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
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

  let body: {
    action?: "save" | "seed" | "restore_revision";
    content?: CorporateVastuPageContent;
    changeSummary?: string;
    revisionId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON." }, { status: 400 });
  }

  const actorEmail = auth.email || "staff";

  try {
    if (body.action === "seed") {
      const seeded = await CorporateVastuContentService.seedIfMissing(actorEmail);
      const pageData = await CorporateVastuContentService.getPageContent();
      return NextResponse.json({ success: true, seeded, ...pageData });
    }

    if (body.action === "restore_revision" && body.revisionId) {
      await CorporateVastuContentService.restoreRevision(body.revisionId, actorEmail);
      const pageData = await CorporateVastuContentService.getPageContent();
      return NextResponse.json({ success: true, ...pageData });
    }

    if (!body.content || typeof body.content !== "object") {
      return NextResponse.json(
        { success: false, message: "Missing content payload." },
        { status: 400 }
      );
    }

    // Reject client testimonials without explicit written consent note
    const testimonials = body.content.futureSections?.testimonials || [];
    for (const t of testimonials) {
      if (!t.consentNote || t.consentNote.trim().length < 5) {
        return NextResponse.json(
          {
            success: false,
            message: "Each corporate client testimonial requires a recorded consent note before saving.",
          },
          { status: 400 }
        );
      }
    }

    await CorporateVastuContentService.savePageContent(
      body.content,
      actorEmail,
      body.changeSummary || "Updated Corporate & Industrial Vastu content"
    );
    const pageData = await CorporateVastuContentService.getPageContent();
    return NextResponse.json({ success: true, ...pageData });
  } catch (err) {
    console.error("[API /api/admin/corporate-vastu/content] POST error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to save Corporate Vastu content." },
      { status: 500 }
    );
  }
}
