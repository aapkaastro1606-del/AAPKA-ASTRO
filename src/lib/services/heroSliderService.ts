import { ContentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { ContentModelService } from "@/lib/services/contentModelService";
import {
  DEFAULT_HERO_SLIDES,
  HeroSlideData,
  HeroSlideKind,
} from "@/config/heroSliderDefaults";

export const HERO_SLIDES_COLLECTION = "heroSlides";

function normalizeSlide(raw: {
  key: string;
  sortOrder: number;
  status?: ContentStatus;
  dataEn: Record<string, unknown>;
  dataHi?: Record<string, unknown> | null;
}, idx: number): HeroSlideData {
  const def =
    DEFAULT_HERO_SLIDES.find((d) => d.id === raw.key) ||
    DEFAULT_HERO_SLIDES[idx] ||
    DEFAULT_HERO_SLIDES[0];
  const en = raw.dataEn || {};
  const hi = raw.dataHi || {};

  const kind: HeroSlideKind =
    en.kind === "corporate" || en.kind === "astrology" ? en.kind : def.kind;

  return {
    id: raw.key || def.id,
    kind,
    eyebrow: typeof en.eyebrow === "string" && en.eyebrow.trim() ? en.eyebrow : def.eyebrow,
    eyebrowHi: typeof hi.eyebrow === "string" && hi.eyebrow.trim() ? hi.eyebrow : (typeof en.eyebrowHi === "string" && en.eyebrowHi.trim() ? en.eyebrowHi : def.eyebrowHi),
    headline: typeof en.headline === "string" && en.headline.trim() ? en.headline : def.headline,
    headlineHi: typeof hi.headline === "string" && hi.headline.trim() ? hi.headline : (typeof en.headlineHi === "string" && en.headlineHi.trim() ? en.headlineHi : def.headlineHi),
    subline: typeof en.subline === "string" ? en.subline : def.subline,
    sublineHi: typeof hi.subline === "string" ? hi.subline : (typeof en.sublineHi === "string" ? en.sublineHi : def.sublineHi),
    primaryCtaLabel:
      typeof en.primaryCtaLabel === "string" && en.primaryCtaLabel.trim()
        ? en.primaryCtaLabel
        : def.primaryCtaLabel,
    primaryCtaLabelHi:
      typeof hi.primaryCtaLabel === "string" && hi.primaryCtaLabel.trim()
        ? hi.primaryCtaLabel
        : (typeof en.primaryCtaLabelHi === "string" && en.primaryCtaLabelHi.trim()
          ? en.primaryCtaLabelHi
          : def.primaryCtaLabelHi),
    primaryCtaHref:
      typeof en.primaryCtaHref === "string" && en.primaryCtaHref.trim()
        ? en.primaryCtaHref
        : def.primaryCtaHref,
    secondaryCtaLabel:
      typeof en.secondaryCtaLabel === "string"
        ? en.secondaryCtaLabel
        : def.secondaryCtaLabel,
    secondaryCtaLabelHi:
      typeof hi.secondaryCtaLabel === "string"
        ? hi.secondaryCtaLabel
        : (typeof en.secondaryCtaLabelHi === "string"
          ? en.secondaryCtaLabelHi
          : def.secondaryCtaLabelHi),
    secondaryCtaHref:
      typeof en.secondaryCtaHref === "string" && en.secondaryCtaHref.trim()
        ? en.secondaryCtaHref
        : def.secondaryCtaHref,
    imageUrl:
      typeof en.imageUrl === "string" && en.imageUrl.trim()
        ? en.imageUrl
        : def.imageUrl,
    imageAlt:
      typeof en.imageAlt === "string" && en.imageAlt.trim()
        ? en.imageAlt
        : def.imageAlt,
    order: typeof en.order === "number" ? en.order : raw.sortOrder ?? def.order,
    visible:
      typeof en.visible === "boolean"
        ? en.visible
        : raw.status
          ? raw.status === ContentStatus.PUBLISHED
          : true,
  };
}

export class HeroSliderService {
  /**
   * Returns ordered visible slides for the public homepage.
   * Always falls back to DEFAULT_HERO_SLIDES if DB is empty, unavailable, or returns 0 visible slides.
   */
  static async getPublicSlides(): Promise<{
    slides: HeroSlideData[];
    source: "database" | "default";
  }> {
    try {
      const entries = await ContentModelService.getAllEntries(HERO_SLIDES_COLLECTION);
      if (!entries || entries.length === 0) {
        return { slides: DEFAULT_HERO_SLIDES.map((s) => ({ ...s })), source: "default" };
      }

      const normalized = entries
        .map((e, idx) =>
          normalizeSlide(
            {
              key: e.key,
              sortOrder: e.sortOrder,
              status: e.status,
              dataEn: (e.dataEn || {}) as Record<string, unknown>,
              dataHi: (e.dataHi || null) as Record<string, unknown> | null,
            },
            idx
          )
        )
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order);

      if (normalized.length === 0) {
        return { slides: DEFAULT_HERO_SLIDES.map((s) => ({ ...s })), source: "default" };
      }

      return { slides: normalized, source: "database" };
    } catch (err) {
      console.warn("[HeroSliderService] Falling back to built-in hero slide defaults:", err);
      return { slides: DEFAULT_HERO_SLIDES.map((s) => ({ ...s })), source: "default" };
    }
  }

  /**
   * Returns all slides (including hidden slides) for Admin → Content Studio.
   */
  static async getAdminSlides(): Promise<HeroSlideData[]> {
    try {
      const entries = await ContentModelService.getAllEntries(HERO_SLIDES_COLLECTION);
      if (!entries || entries.length === 0) {
        return DEFAULT_HERO_SLIDES.map((s) => ({ ...s }));
      }
      const byKey = new Map<string, HeroSlideData>();
      entries.forEach((e, idx) => {
        const s = normalizeSlide(
          {
            key: e.key,
            sortOrder: e.sortOrder,
            status: e.status,
            dataEn: (e.dataEn || {}) as Record<string, unknown>,
            dataHi: (e.dataHi || null) as Record<string, unknown> | null,
          },
          idx
        );
        byKey.set(s.id, s);
      });
      // Ensure both built-in slide slots exist in the editor
      for (const def of DEFAULT_HERO_SLIDES) {
        if (!byKey.has(def.id)) byKey.set(def.id, { ...def });
      }
      return Array.from(byKey.values()).sort((a, b) => a.order - b.order);
    } catch {
      return DEFAULT_HERO_SLIDES.map((s) => ({ ...s }));
    }
  }

  /**
   * Saves edited hero slides into the existing ContentEntry/ContentRevision tables.
   */
  static async saveSlides(
    slides: HeroSlideData[],
    actorEmail: string,
    changeSummary = "Updated homepage hero banner slides"
  ): Promise<HeroSlideData[]> {
    const sorted = [...slides].sort((a, b) => a.order - b.order);

    for (const slide of sorted) {
      await ContentModelService.saveEntry({
        collection: HERO_SLIDES_COLLECTION,
        key: slide.id,
        slug: slide.id,
        sortOrder: slide.order,
        status: slide.visible ? ContentStatus.PUBLISHED : ContentStatus.DRAFT,
        dataEn: {
          kind: slide.kind,
          eyebrow: slide.eyebrow,
          headline: slide.headline,
          subline: slide.subline,
          primaryCtaLabel: slide.primaryCtaLabel,
          primaryCtaHref: slide.primaryCtaHref,
          secondaryCtaLabel: slide.secondaryCtaLabel,
          secondaryCtaHref: slide.secondaryCtaHref,
          imageUrl: slide.imageUrl,
          imageAlt: slide.imageAlt,
          order: slide.order,
          visible: slide.visible,
        },
        dataHi: {
          eyebrow: slide.eyebrowHi,
          headline: slide.headlineHi,
          subline: slide.sublineHi,
          primaryCtaLabel: slide.primaryCtaLabelHi,
          secondaryCtaLabel: slide.secondaryCtaLabelHi,
        },
        actorEmail,
        changeSummary,
      });
    }

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside Next request context
    }

    return sorted;
  }
}
