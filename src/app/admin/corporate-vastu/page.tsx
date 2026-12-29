import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAuthUser } from "@/lib/auth/serverAuth";
import { canAccessRoute, canAccessSection } from "@/lib/auth/permissionPolicy";
import AccessDeniedView from "@/components/auth/AccessDeniedView";
import { CorporateVastuEnquiryService } from "@/lib/services/corporateVastuEnquiryService";
import { CorporateVastuContentService } from "@/lib/services/corporateVastuContentService";
import CorporateVastuAdminClient from "./CorporateVastuAdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate Vastu Advisory — Admin | Aapka Astro",
  description: "Manage Corporate & Industrial Vastu enquiries, statuses, exports, and page content.",
};

export default async function AdminCorporateVastuPage() {
  const auth = await getServerAuthUser();

  if (!auth.isAuthenticated) {
    redirect("/login?redirect_url=/admin/corporate-vastu");
  }

  const decision = canAccessRoute(auth, "/admin/corporate-vastu");
  if (!decision.allowed) {
    return (
      <AccessDeniedView
        sectionTitle="Corporate & Industrial Vastu"
        message={decision.reason || "You don't have access to Corporate Vastu administration."}
        userEmail={auth.email}
        userRole={auth.role}
        returnHref={decision.returnUrl}
        returnLabel={decision.returnLabel}
      />
    );
  }

  const canManage = auth.isOwner || canAccessSection(auth, "corporate", "MANAGE");

  let initialEnquiries: any[] = [];
  let initialStats = { totalCount: 0, newCount: 0 };
  let initialLoadError: string | null = null;
  try {
    const res = await CorporateVastuEnquiryService.listEnquiries({ page: 1, pageSize: 25 });
    initialEnquiries = res.enquiries.map((e) => ({
      ...e,
      consentTimestamp: e.consentTimestamp.toISOString(),
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    }));
    initialStats = res.stats;
  } catch (err) {
    console.error("[AdminCorporateVastuPage] Error loading enquiries:", err);
    initialLoadError = "Could not load enquiries from database.";
  }

  const pageContentData = await CorporateVastuContentService.getPageContent();

  return (
    <CorporateVastuAdminClient
      initialEnquiries={initialEnquiries}
      initialStats={initialStats}
      initialLoadError={initialLoadError}
      initialContent={pageContentData.content}
      initialContentSource={pageContentData.source}
      canManage={canManage}
      isOwner={auth.isOwner}
    />
  );
}
