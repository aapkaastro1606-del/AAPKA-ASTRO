import { ContentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import {
  CORPORATE_VASTU_COLLECTION,
  CORPORATE_VASTU_DEFAULT_CONTENT,
  CORPORATE_VASTU_ENTRY_KEY,
  CORPORATE_VASTU_ROUTE,
  CorporateVastuPageContent,
} from "@/config/corporateVastuDefaults";
import { ContentModelService } from "@/lib/services/contentModelService";

/**
 * Deep-merges partial DB JSON with verbatim Appendix A defaults so missing
 * sub-fields always fall back safely without crashing the public page.
 */
function mergeCorporateContent(
  raw: unknown
): CorporateVastuPageContent {
  const def = CORPORATE_VASTU_DEFAULT_CONTENT;
  if (!raw || typeof raw !== "object") {
    return structuredClone(def);
  }
  const src = raw as Partial<CorporateVastuPageContent>;

  return {
    published: typeof src.published === "boolean" ? src.published : def.published,
    divisionBranding: src.divisionBranding || def.divisionBranding,
    hero: {
      eyebrow: src.hero?.eyebrow ?? def.hero.eyebrow,
      headline: src.hero?.headline ?? def.hero.headline,
      subheadline: src.hero?.subheadline ?? def.hero.subheadline,
      sectorsLine: src.hero?.sectorsLine ?? def.hero.sectorsLine,
      ctaLabel: src.hero?.ctaLabel ?? def.hero.ctaLabel,
      image: {
        src: src.hero?.image?.src || def.hero.image.src,
        alt: src.hero?.image?.alt || def.hero.image.alt,
      },
    },
    introduction: {
      tagline: src.introduction?.tagline ?? def.introduction.tagline,
      paragraphs: Array.isArray(src.introduction?.paragraphs)
        ? src.introduction!.paragraphs
        : [...def.introduction.paragraphs],
      image: {
        src: src.introduction?.image?.src || def.introduction.image.src,
        alt: src.introduction?.image?.alt || def.introduction.image.alt,
      },
    },
    areasOfExpertise: {
      heading: src.areasOfExpertise?.heading ?? def.areasOfExpertise.heading,
      items: Array.isArray(src.areasOfExpertise?.items)
        ? src.areasOfExpertise!.items
        : [...def.areasOfExpertise.items],
    },
    servicesSection: {
      heading: src.servicesSection?.heading ?? def.servicesSection.heading,
      cards: Array.isArray(src.servicesSection?.cards)
        ? src.servicesSection!.cards
        : structuredClone(def.servicesSection.cards),
      image: {
        src: src.servicesSection?.image?.src || def.servicesSection.image.src,
        alt: src.servicesSection?.image?.alt || def.servicesSection.image.alt,
      },
    },
    retainership: {
      heading: src.retainership?.heading ?? def.retainership.heading,
      subheading: src.retainership?.subheading ?? def.retainership.subheading,
      paragraphs: Array.isArray(src.retainership?.paragraphs)
        ? src.retainership!.paragraphs
        : [...def.retainership.paragraphs],
      listIntro: src.retainership?.listIntro ?? def.retainership.listIntro,
      items: Array.isArray(src.retainership?.items)
        ? src.retainership!.items
        : [...def.retainership.items],
      closingParagraph:
        src.retainership?.closingParagraph ?? def.retainership.closingParagraph,
      closingTagline:
        src.retainership?.closingTagline ?? def.retainership.closingTagline,
      ctaLabel: src.retainership?.ctaLabel ?? def.retainership.ctaLabel,
    },
    approach: {
      heading: src.approach?.heading ?? def.approach.heading,
      intro: src.approach?.intro ?? def.approach.intro,
      items: Array.isArray(src.approach?.items)
        ? src.approach!.items
        : [...def.approach.items],
      closingNote: src.approach?.closingNote ?? def.approach.closingNote,
      image: {
        src: src.approach?.image?.src || def.approach.image.src,
        alt: src.approach?.image?.alt || def.approach.image.alt,
      },
    },
    industries: {
      heading: src.industries?.heading ?? def.industries.heading,
      items: Array.isArray(src.industries?.items)
        ? src.industries!.items
        : [...def.industries.items],
    },
    process: {
      heading: src.process?.heading ?? def.process.heading,
      steps: Array.isArray(src.process?.steps)
        ? src.process!.steps
        : structuredClone(def.process.steps),
    },
    whyAapkaAstro: {
      heading: src.whyAapkaAstro?.heading ?? def.whyAapkaAstro.heading,
      subheading: src.whyAapkaAstro?.subheading ?? def.whyAapkaAstro.subheading,
      paragraphs: Array.isArray(src.whyAapkaAstro?.paragraphs)
        ? src.whyAapkaAstro!.paragraphs
        : [...def.whyAapkaAstro.paragraphs],
      highlights: Array.isArray(src.whyAapkaAstro?.highlights)
        ? src.whyAapkaAstro!.highlights
        : [...def.whyAapkaAstro.highlights],
      closingStatement:
        src.whyAapkaAstro?.closingStatement ?? def.whyAapkaAstro.closingStatement,
    },
    closingCta: {
      heading: src.closingCta?.heading ?? def.closingCta.heading,
      paragraphs: Array.isArray(src.closingCta?.paragraphs)
        ? src.closingCta!.paragraphs
        : [...def.closingCta.paragraphs],
      ctaHeading: src.closingCta?.ctaHeading ?? def.closingCta.ctaHeading,
      ctaSubtext: src.closingCta?.ctaSubtext ?? def.closingCta.ctaSubtext,
    },
    brandClosing: {
      name: src.brandClosing?.name ?? def.brandClosing.name,
      tagline: src.brandClosing?.tagline ?? def.brandClosing.tagline,
    },
    // Always preserve disclaimer text (never allow blank disclaimer)
    disclaimer:
      src.disclaimer && src.disclaimer.trim().length > 0
        ? src.disclaimer
        : def.disclaimer,
    sectionVisibility: {
      introduction:
        src.sectionVisibility?.introduction ?? def.sectionVisibility.introduction,
      areasOfExpertise:
        src.sectionVisibility?.areasOfExpertise ??
        def.sectionVisibility.areasOfExpertise,
      services:
        src.sectionVisibility?.services ?? def.sectionVisibility.services,
      retainership:
        src.sectionVisibility?.retainership ?? def.sectionVisibility.retainership,
      approach:
        src.sectionVisibility?.approach ?? def.sectionVisibility.approach,
      industries:
        src.sectionVisibility?.industries ?? def.sectionVisibility.industries,
      process: src.sectionVisibility?.process ?? def.sectionVisibility.process,
      whyAapkaAstro:
        src.sectionVisibility?.whyAapkaAstro ??
        def.sectionVisibility.whyAapkaAstro,
      enquiryForm:
        src.sectionVisibility?.enquiryForm ?? def.sectionVisibility.enquiryForm,
    },
    futureSections: {
      caseStudies: Array.isArray(src.futureSections?.caseStudies)
        ? src.futureSections!.caseStudies
        : [],
      insights: Array.isArray(src.futureSections?.insights)
        ? src.futureSections!.insights
        : [],
      brochures: Array.isArray(src.futureSections?.brochures)
        ? src.futureSections!.brochures
        : [],
      testimonials: Array.isArray(src.futureSections?.testimonials)
        ? src.futureSections!.testimonials
        : [],
    },
  };
}

export class CorporateVastuContentService {
  /**
   * Loads the Corporate Vastu page content from Content Studio (`ContentEntry`).
   * NEVER throws on DB outage — falls back cleanly to Appendix A verbatim defaults.
   */
  public static async getPageContent(): Promise<{
    content: CorporateVastuPageContent;
    source: "database" | "fallback";
    contentId: string | null;
    status: ContentStatus;
    updatedAt: string | null;
    updatedBy: string | null;
  }> {
    try {
      if (!prisma || !prisma.contentEntry) {
        return {
          content: structuredClone(CORPORATE_VASTU_DEFAULT_CONTENT),
          source: "fallback",
          contentId: null,
          status: ContentStatus.PUBLISHED,
          updatedAt: null,
          updatedBy: null,
        };
      }

      const entry = await prisma.contentEntry.findUnique({
        where: {
          collection_key: {
            collection: CORPORATE_VASTU_COLLECTION,
            key: CORPORATE_VASTU_ENTRY_KEY,
          },
        },
      });

      if (!entry) {
        return {
          content: structuredClone(CORPORATE_VASTU_DEFAULT_CONTENT),
          source: "fallback",
          contentId: null,
          status: ContentStatus.PUBLISHED,
          updatedAt: null,
          updatedBy: null,
        };
      }

      const merged = mergeCorporateContent(entry.dataEn);
      if (entry.status === ContentStatus.HIDDEN || entry.status === ContentStatus.DRAFT) {
        merged.published = false;
      }

      return {
        content: merged,
        source: "database",
        contentId: entry.id,
        status: entry.status,
        updatedAt: entry.updatedAt.toISOString(),
        updatedBy: entry.updatedBy,
      };
    } catch (err) {
      console.error(
        "[CorporateVastuContentService] Database unavailable, falling back to Appendix A defaults:",
        err
      );
      return {
        content: structuredClone(CORPORATE_VASTU_DEFAULT_CONTENT),
        source: "fallback",
        contentId: null,
        status: ContentStatus.PUBLISHED,
        updatedAt: null,
        updatedBy: null,
      };
    }
  }

  /**
   * Seeds Appendix A into ContentEntry (`corporate_vastu_page` / `main`) if not already present.
   */
  public static async seedIfMissing(actorEmail = "system_seed"): Promise<boolean> {
    if (!prisma || !prisma.contentEntry) return false;
    const existing = await prisma.contentEntry.findUnique({
      where: {
        collection_key: {
          collection: CORPORATE_VASTU_COLLECTION,
          key: CORPORATE_VASTU_ENTRY_KEY,
        },
      },
    });
    if (existing) return false;

    await this.savePageContent(
      CORPORATE_VASTU_DEFAULT_CONTENT,
      actorEmail,
      "Initial seed of verbatim Appendix A copy"
    );
    return true;
  }

  /**
   * Saves updated Corporate Vastu content into ContentEntry AND creates a ContentRevision snapshot
   * via the existing ContentModelService (reusing Content Studio — no duplicate CMS).
   */
  public static async savePageContent(
    input: CorporateVastuPageContent,
    actorEmail: string,
    changeSummary = "Updated Corporate & Industrial Vastu page content"
  ) {
    const normalized = mergeCorporateContent(input);
    const status: ContentStatus = normalized.published
      ? ContentStatus.PUBLISHED
      : ContentStatus.HIDDEN;

    const saved = await ContentModelService.saveEntry({
      collection: CORPORATE_VASTU_COLLECTION,
      key: CORPORATE_VASTU_ENTRY_KEY,
      slug: "corporate-industrial-vastu-consultancy",
      dataEn: normalized as unknown as Record<string, any>,
      dataHi: normalized as unknown as Record<string, any>, // Page stays English even when site is Hindi
      status,
      sortOrder: 0,
      schemaVersion: "1.0",
      metadata: {
        division: "corporate_vastu",
        route: CORPORATE_VASTU_ROUTE,
      },
      actorEmail,
      changeSummary,
    });

    try {
      revalidatePath(CORPORATE_VASTU_ROUTE);
    } catch {
      // Ignore outside Next.js request context (tests/scripts)
    }

    return saved;
  }

  /**
   * Fetches revision history snapshots from existing ContentRevision table.
   */
  public static async getRevisions() {
    return ContentModelService.getRevisions({
      collection: CORPORATE_VASTU_COLLECTION,
      key: CORPORATE_VASTU_ENTRY_KEY,
    });
  }

  /**
   * Restores a specific ContentRevision snapshot via existing ContentModelService.
   */
  public static async restoreRevision(revisionId: string, actorEmail: string) {
    const restored = await ContentModelService.restoreRevision(revisionId, actorEmail);
    try {
      revalidatePath(CORPORATE_VASTU_ROUTE);
    } catch {
      // Ignore outside Next.js request context
    }
    return restored;
  }
}
