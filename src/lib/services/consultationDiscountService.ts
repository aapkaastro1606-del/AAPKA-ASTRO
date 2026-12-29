import { prisma } from "@/lib/db/prisma";
import { PlatformSettingsService } from "@/lib/services/platformSettingsService";
import { CONSULTATION_PRODUCTS, FIRST_CONSULTATION_OFFER } from "@/config/placeholderContent";

export interface ConsultationRateCalculation {
  userId: string;
  productId: "astro" | "vaastu";
  productName: string;
  consultationType: string;
  baseFee: number;
  effectiveFee: number;
  baseRatePerMin: number;
  effectiveRatePerMin: number;
  isFirstConsultation: boolean;
  firstTimeOnlyGated: boolean;
  discountPercentage: number;
  discountAmount: number;
  discountReason: string;
}

/**
 * Server-side determination of user consultation fee for both consultation products:
 * 1. Astro Consultation: Standard ₹2,100, First-time ₹1,051 (confirmed server-side in Neon DB, one-time only).
 * 2. Vaastu Consultation: Flat ₹15,000 (discounted from ₹25,000) — standing price for everyone, NOT gated by first-time check.
 * All base and promotional prices are retrieved live from PostgreSQL (Neon).
 */
export async function calculateUserConsultationRate(
  userId: string,
  productId: "astro" | "vaastu" = "astro",
  type: string = "voice",
  email?: string
): Promise<ConsultationRateCalculation> {
  const settings = await PlatformSettingsService.getPricing();

  // Product 2: Comprehensive Vastu Consultation (Standing price for everyone, separate from /vastu enquiry tiers)
  if (productId === "vaastu") {
    const baseFee = settings.vaastuStandardFee ?? 25000;
    const effectiveFee = settings.vaastuPromoFee ?? 15000;
    const discountAmount = Math.max(0, baseFee - effectiveFee);
    const discountPercentage = baseFee > 0 ? Math.round((discountAmount / baseFee) * 100) : 40;

    return {
      userId,
      productId: "vaastu",
      productName: "Comprehensive Vastu Consultation",
      consultationType: type,
      baseFee,
      effectiveFee,
      baseRatePerMin: 0,
      effectiveRatePerMin: 0,
      isFirstConsultation: false,
      firstTimeOnlyGated: false,
      discountPercentage,
      discountAmount,
      discountReason: `Comprehensive Vastu Offer: Flat ₹${effectiveFee.toLocaleString("en-IN")}/- (Regular ₹${baseFee.toLocaleString("en-IN")})`,
    };
  }

  // Product 1: Astro Consultation (First-time clients: Flat ₹1,051; Returning clients: Flat ₹2,100)
  const standardFee = settings.flatStandardFee ?? 2100;
  const promoFee = settings.flatFirstConsultationFee ?? 1051;

  let isFirstConsultation = true;

  try {
    const cleanUserId = userId && userId !== "guest" ? userId : null;
    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : null;

    if (cleanUserId || cleanEmail) {
      const dbUser = await prisma.user.findFirst({
        where: {
          OR: [
            ...(cleanUserId ? [{ id: cleanUserId }, { clerkId: cleanUserId }] : []),
            ...(cleanEmail ? [{ email: cleanEmail }] : []),
          ],
        },
        select: { id: true, email: true },
      });
      const targetUserId = dbUser ? dbUser.id : cleanUserId;
      const targetEmail = dbUser?.email || cleanEmail;

      const priorSessionCount = await prisma.session.count({
        where: {
          productType: "astro",
          bookingStatus: { in: ["CONFIRMED", "SCHEDULED", "COMPLETED"] },
          OR: [
            ...(targetUserId ? [{ clientId: targetUserId }] : []),
            ...(targetEmail ? [{ userEmail: targetEmail }] : []),
          ],
        },
      });

      isFirstConsultation = priorSessionCount === 0;
    }
  } catch {
    // If DB check fails, default to first consultation promo
    isFirstConsultation = true;
  }

  const effectiveFee = isFirstConsultation ? promoFee : standardFee;
  const discountAmount = isFirstConsultation ? standardFee - promoFee : 0;
  const discountPercentage = isFirstConsultation && standardFee > 0
    ? Math.round((discountAmount / standardFee) * 100)
    : 0;

  return {
    userId,
    productId: "astro",
    productName: "Vedic Astrology Consultation",
    consultationType: type,
    baseFee: standardFee,
    effectiveFee,
    baseRatePerMin: 0,
    effectiveRatePerMin: 0,
    isFirstConsultation,
    firstTimeOnlyGated: true,
    discountPercentage,
    discountAmount,
    discountReason: isFirstConsultation
      ? `First Consultation Special Offer: Flat ₹${promoFee.toLocaleString("en-IN")}/- (Regular ₹${standardFee.toLocaleString("en-IN")})`
      : `Standard Consultation Fee: Flat ₹${standardFee.toLocaleString("en-IN")}/-`,
  };
}
