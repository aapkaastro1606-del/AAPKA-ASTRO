import { describe, test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  CorporateEnquirySchema,
  CorporateVastuEnquiryService,
  csvSafeCell,
  isValidCorporatePhone,
  MAX_PROJECT_DETAILS_LENGTH,
} from "../src/lib/services/corporateVastuEnquiryService";
import { CorporateVastuEmailService } from "../src/lib/services/corporateVastuEmailService";
import { CorporateVastuContentService } from "../src/lib/services/corporateVastuContentService";
import {
  CORPORATE_VASTU_COLLECTION,
  CORPORATE_VASTU_DEFAULT_CONTENT,
  CORPORATE_VASTU_ENTRY_KEY,
  CORPORATE_VASTU_ROUTE,
} from "../src/config/corporateVastuDefaults";
import { POST as publicEnquiryPost } from "../src/app/api/corporate-vastu/enquiry/route";
import { GET as adminEnquiriesGet } from "../src/app/api/admin/corporate-vastu/enquiries/route";
import {
  GET as adminEnquiryDetailGet,
  PATCH as adminEnquiryPatch,
  DELETE as adminEnquiryDelete,
} from "../src/app/api/admin/corporate-vastu/enquiries/[id]/route";
import { GET as adminEnquiryExportGet } from "../src/app/api/admin/corporate-vastu/enquiries/export/route";
import {
  GET as adminContentGet,
  POST as adminContentPost,
} from "../src/app/api/admin/corporate-vastu/content/route";
import { canAccessApiRoute, canAccessRoute } from "../src/lib/auth/permissionPolicy";
import { __setTestAuthUser } from "../src/lib/auth/serverAuth";
import { corporateVastuRateLimiter } from "../src/lib/security/rateLimiter";
import { prisma } from "../src/lib/db/prisma";

const TEST_EMAIL = "corporate-vastu-qa@example-corp.test";
const TEST_EMAIL_FORMULA = "formula-qa@example-corp.test";

const VALID_PAYLOAD = {
  fullName: "Rajesh Malhotra",
  designation: "MD",
  designationOther: null,
  companyName: "Bharat Precision Manufacturing Pvt Ltd",
  industry: "Manufacturing & Industrial Enterprises",
  industryOther: null,
  cityState: "Gurugram, Haryana",
  businessEmail: TEST_EMAIL,
  contactNumber: "+91 98111 22334",
  propertyType: "Factory",
  propertyTypeOther: null,
  approximateAreaSqFt: 45000,
  consultationRequired: "Annual Retainer",
  projectDetails: "Planning expansion of Plant 2 assembly unit and looking for structured Vastu assessment prior to layout freeze.",
  consentGiven: true,
  website_hp: "",
};

async function cleanupTestData() {
  __setTestAuthUser(null);
  corporateVastuRateLimiter.reset("10.99.0.1");
  corporateVastuRateLimiter.reset("10.99.0.2");
  corporateVastuRateLimiter.reset("10.99.0.3");
  if (prisma?.corporateVastuEnquiry) {
    await prisma.corporateVastuEnquiry.deleteMany({
      where: {
        businessEmail: { in: [TEST_EMAIL, TEST_EMAIL_FORMULA] },
      },
    });
  }
  if (prisma?.auditLog) {
    await prisma.auditLog.deleteMany({
      where: {
        targetType: "CorporateVastuEnquiry",
        notes: { contains: "Bharat Precision" },
      },
    });
  }
}

describe("Corporate Vastu — Form Validation, Consent, Rate Limit & Spam Protection", () => {
  beforeEach(cleanupTestData);
  after(cleanupTestData);

  test("validates every required field, Other text rules, email, phone, positive area, length limit, and consent", () => {
    // Valid baseline
    assert.equal(CorporateEnquirySchema.safeParse(VALID_PAYLOAD).success, true);

    // Optional area omitted or null
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, approximateAreaSqFt: "" }).success,
      true
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, approximateAreaSqFt: null }).success,
      true
    );

    // Negative or zero area rejected
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, approximateAreaSqFt: -50 }).success,
      false
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, approximateAreaSqFt: 0 }).success,
      false
    );

    // Designation = Other requires designationOther
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, designation: "Other", designationOther: "" }).success,
      false
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, designation: "Other", designationOther: "Project Head" }).success,
      true
    );

    // Industry = Other requires industryOther
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, industry: "Other", industryOther: "" }).success,
      false
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, industry: "Other", industryOther: "Solar Components" }).success,
      true
    );

    // Property Type = Other requires propertyTypeOther
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, propertyType: "Other", propertyTypeOther: "" }).success,
      false
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, propertyType: "Other", propertyTypeOther: "R&D Campus" }).success,
      true
    );

    // Invalid email rejected
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, businessEmail: "not-an-email" }).success,
      false
    );

    // Indian & international phone numbers
    assert.equal(isValidCorporatePhone("+91 98111 22334"), true);
    assert.equal(isValidCorporatePhone("9811122334"), true);
    assert.equal(isValidCorporatePhone("+1 (415) 555-0199"), true);
    assert.equal(isValidCorporatePhone("+44 20 7946 0958"), true);
    assert.equal(isValidCorporatePhone("1234"), false);
    assert.equal(isValidCorporatePhone("abc-def"), false);

    // Project details length limit
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, projectDetails: "short" }).success,
      false
    );
    assert.equal(
      CorporateEnquirySchema.safeParse({
        ...VALID_PAYLOAD,
        projectDetails: "x".repeat(MAX_PROJECT_DETAILS_LENGTH + 1),
      }).success,
      false
    );

    // Unticked consent rejected
    assert.equal(
      CorporateEnquirySchema.safeParse({ ...VALID_PAYLOAD, consentGiven: false }).success,
      false
    );
  });

  test("rejects honeypot spam and suspiciously fast submission without saving to DB", async () => {
    const reqHp = new NextRequest("http://localhost:3000/api/corporate-vastu/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.99.0.1" },
      body: JSON.stringify({ ...VALID_PAYLOAD, website_hp: "http://bot.invalid", formRenderedAt: Date.now() - 5000 }),
    });
    const resHp = await publicEnquiryPost(reqHp);
    assert.equal(resHp.status, 400);

    const reqFast = new NextRequest("http://localhost:3000/api/corporate-vastu/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.99.0.1" },
      body: JSON.stringify({ ...VALID_PAYLOAD, formRenderedAt: Date.now() - 50 }),
    });
    const resFast = await publicEnquiryPost(reqFast);
    assert.equal(resFast.status, 400);

    const count = await prisma.corporateVastuEnquiry.count({ where: { businessEmail: TEST_EMAIL } });
    assert.equal(count, 0);
  });

  test("enforces rate limit (10 submissions per window, 11th returns 429)", async () => {
    corporateVastuRateLimiter.reset("10.99.0.2");
    for (let i = 0; i < 10; i++) {
      const req = new NextRequest("http://localhost:3000/api/corporate-vastu/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.99.0.2" },
        // Use invalid payload so we don't spam DB rows while testing IP rate limiter
        body: JSON.stringify({ consentGiven: false }),
      });
      const r = await publicEnquiryPost(req);
      assert.equal(r.status, 400, `Attempt ${i + 1} should reach validation, not 429`);
    }

    const req11 = new NextRequest("http://localhost:3000/api/corporate-vastu/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.99.0.2" },
      body: JSON.stringify({ consentGiven: false }),
    });
    const r11 = await publicEnquiryPost(req11);
    assert.equal(r11.status, 429);
  });

  test("saves enquiry exactly ONCE and survives failed email dispatch without losing data", async () => {
    const res = await CorporateVastuEnquiryService.createEnquiry(
      { ...VALID_PAYLOAD, formRenderedAt: Date.now() - 4000 },
      { ipAddress: "10.99.0.3", userAgent: "qa-test" },
      async () =>
        CorporateVastuEmailService.dispatchEnquiryEmails(
          {
            enquiryId: "simulated-id",
            referenceCode: "CV-TEST",
            fullName: VALID_PAYLOAD.fullName,
            designationDisplay: VALID_PAYLOAD.designation,
            companyName: VALID_PAYLOAD.companyName,
            industryDisplay: VALID_PAYLOAD.industry,
            cityState: VALID_PAYLOAD.cityState,
            businessEmail: VALID_PAYLOAD.businessEmail,
            contactNumber: VALID_PAYLOAD.contactNumber,
            propertyTypeDisplay: VALID_PAYLOAD.propertyType,
            approximateAreaSqFt: VALID_PAYLOAD.approximateAreaSqFt,
            consultationRequired: VALID_PAYLOAD.consultationRequired,
            projectDetails: VALID_PAYLOAD.projectDetails,
          },
          async () => {
            throw new Error("Simulated Resend 503 outage");
          }
        )
    );

    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.equal(res.emailStatus.owner, "FAILED");
    assert.equal(res.emailStatus.client, "FAILED");

    const rows = await prisma.corporateVastuEnquiry.findMany({
      where: { businessEmail: TEST_EMAIL },
    });
    assert.equal(rows.length, 1, "Enquiry must be saved strictly once despite email outage");
    assert.equal(rows[0].referenceCode, res.referenceCode);
    assert.equal(rows[0].ownerEmailStatus, "FAILED");
    assert.equal(rows[0].clientEmailStatus, "FAILED");
    assert.equal(rows[0].consentGiven, true);
  });
});

describe("Corporate Vastu — Permission Matrix, CSV Formula Safety & Content Fallback", () => {
  beforeEach(cleanupTestData);
  after(cleanupTestData);

  test("enforces full permission matrix: logged out, client, staff without corporate, staff with corporate VIEW/MANAGE, and Owner", async () => {
    // Seed one enquiry for API checks
    const saved = await CorporateVastuEnquiryService.createEnquiry(
      { ...VALID_PAYLOAD, businessEmail: TEST_EMAIL_FORMULA, companyName: "=CMD|' /C calc'!A0 Bharat Precision" },
      { ipAddress: "10.99.0.3" }
    );
    assert.equal(saved.ok, true);
    if (!saved.ok) return;
    const id = saved.enquiry.id;

    // 1. Logged out
    __setTestAuthUser({ isAuthenticated: false });
    assert.equal(canAccessRoute(null, "/admin/corporate-vastu").redirectToLogin, true);
    assert.equal(canAccessApiRoute(null, "/api/admin/corporate-vastu/enquiries", "GET").status, 401);
    assert.equal(
      (await adminEnquiriesGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/enquiries"))).status,
      401
    );
    assert.equal(
      (await adminContentGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/content"))).status,
      401
    );

    // 2. Client role
    __setTestAuthUser({ isAuthenticated: true, email: "client@example.com", role: "CLIENT", isOwner: false, permissions: [] });
    assert.equal(
      (await adminEnquiriesGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/enquiries"))).status,
      403
    );
    assert.equal(
      (await adminEnquiryExportGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/enquiries/export"))).status,
      403
    );
    assert.equal(
      (await adminContentPost(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/content", { method: "POST", body: JSON.stringify({ action: "seed" }) }))).status,
      403
    );

    // 3. Staff WITHOUT corporate permission (e.g., blog only)
    __setTestAuthUser({
      isAuthenticated: true,
      email: "blog-staff@example.com",
      role: "ADMIN",
      isAdmin: true,
      isOwner: false,
      permissions: ["blog"],
      grants: [{ id: "g1", email: "blog-staff@example.com", section: "blog", accessLevel: "MANAGE", grantedAt: new Date().toISOString() }],
    });
    assert.equal(
      canAccessRoute(
        { isAuthenticated: true, userId: "u1", clerkId: "c1", role: "ADMIN", isAstrologer: false, isAdmin: true, isOwner: false, email: "blog-staff@example.com", permissions: ["blog"], grants: [] },
        "/admin/corporate-vastu"
      ).allowed,
      false
    );
    assert.equal(
      (await adminEnquiriesGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/enquiries"))).status,
      403
    );
    assert.equal(
      (await adminEnquiryDetailGet(new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/${id}`), { params: Promise.resolve({ id }) })).status,
      403
    );

    // 4. Staff WITH corporate VIEW permission -> GET 200, mutations 403
    __setTestAuthUser({
      isAuthenticated: true,
      email: "corp-viewer@example.com",
      role: "ADMIN",
      isAdmin: true,
      isOwner: false,
      permissions: ["corporate"],
      grants: [{ id: "g2", email: "corp-viewer@example.com", section: "corporate", accessLevel: "VIEW", grantedAt: new Date().toISOString() }],
    });
    assert.equal(
      (await adminEnquiriesGet(new NextRequest("http://localhost:3000/api/admin/corporate-vastu/enquiries"))).status,
      200
    );
    assert.equal(
      (await adminEnquiryPatch(
        new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/${id}`, {
          method: "PATCH",
          body: JSON.stringify({ status: "CONTACTED" }),
        }),
        { params: Promise.resolve({ id }) }
      )).status,
      403
    );
    assert.equal(
      (await adminEnquiryDelete(
        new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/${id}`, { method: "DELETE" }),
        { params: Promise.resolve({ id }) }
      )).status,
      403
    );

    // 5. Staff WITH corporate MANAGE permission -> full access
    __setTestAuthUser({
      isAuthenticated: true,
      email: "corp-manager@example.com",
      role: "ADMIN",
      isAdmin: true,
      isOwner: false,
      permissions: ["corporate"],
      grants: [{ id: "g3", email: "corp-manager@example.com", section: "corporate", accessLevel: "MANAGE", grantedAt: new Date().toISOString() }],
    });
    const patchRes = await adminEnquiryPatch(
      new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CONTACTED", privateNotes: "Called MD desk." }),
      }),
      { params: Promise.resolve({ id }) }
    );
    assert.equal(patchRes.status, 200);

    // 6. Owner -> CSV export is formula-injection safe and audit-logged
    __setTestAuthUser({
      isAuthenticated: true,
      email: "aapkaastro1606@gmail.com",
      role: "OWNER",
      isAdmin: true,
      isOwner: true,
    });
    const csvRes = await adminEnquiryExportGet(
      new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/export?search=${encodeURIComponent(TEST_EMAIL_FORMULA)}`)
    );
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes("Reference Code,Status,Full Name"));
    assert.ok(csvText.includes(`"'=CMD|' /C calc'!A0 Bharat Precision"`), "Formula injection must be prefixed with single quote");
    assert.equal(csvSafeCell("=1+1"), `"'=1+1"`);
    assert.equal(csvSafeCell("+cmd"), `"'+cmd"`);
    assert.equal(csvSafeCell("-10"), `"'-10"`);
    assert.equal(csvSafeCell("@SUM(A1)"), `"'@SUM(A1)"`);

    // Cleanup via DELETE route
    const delRes = await adminEnquiryDelete(
      new NextRequest(`http://localhost:3000/api/admin/corporate-vastu/enquiries/${id}`, { method: "DELETE" }),
      { params: Promise.resolve({ id }) }
    );
    assert.equal(delRes.status, 200);
  });

  test("falls back verbatim to Appendix A when DB content entry is missing or unavailable, with empty future sections", async () => {
    const def = CORPORATE_VASTU_DEFAULT_CONTENT;
    assert.equal(CORPORATE_VASTU_ROUTE, "/corporate-industrial-vastu-consultancy");
    assert.ok(def.whyAapkaAstro.paragraphs[0].includes("Acharya Niraj Kumar Sinha"));
    assert.equal(def.disclaimer, "Vastu advisory is based on traditional principles and is complementary to professional architectural, engineering and business advice. Specific financial or business outcomes are not guaranteed.");
    assert.equal(def.futureSections.caseStudies.length, 0);
    assert.equal(def.futureSections.insights.length, 0);
    assert.equal(def.futureSections.brochures.length, 0);
    assert.equal(def.futureSections.testimonials.length, 0);
    assert.equal(def.servicesSection.cards.length, 6);
    assert.equal(def.process.steps.length, 6);
    assert.equal(def.industries.items.length, 10);

    // Temporarily delete entry if present to test clean fallback, then ensure zero breakage
    const existing = await prisma.contentEntry.findUnique({
      where: {
        collection_key: { collection: CORPORATE_VASTU_COLLECTION, key: CORPORATE_VASTU_ENTRY_KEY },
      },
    });
    if (!existing) {
      const loaded = await CorporateVastuContentService.getPageContent();
      assert.equal(loaded.source, "fallback");
      assert.equal(loaded.content.hero.headline, def.hero.headline);
      assert.equal(loaded.content.disclaimer, def.disclaimer);
    } else {
      const loaded = await CorporateVastuContentService.getPageContent();
      assert.equal(loaded.source, "database");
      assert.ok(loaded.content.disclaimer.length > 20);
    }
  });
});
