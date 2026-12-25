import type { Metadata } from "next";
import KnowYourRashiClient from "./KnowYourRashiClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.aapkaastro.com";

export const metadata: Metadata = {
  title: "Know Your Rashi (Vedic Moon Sign), Nakshatra & Western Sun Sign | Aapka Astro",
  description:
    "Calculate your Vedic Moon Sign (Rashi), Nakshatra, Pada, Lagna (when birth time is known), and Western tropical Sun Sign from real astronomical positions using Lahiri ayanamsa.",
  alternates: {
    canonical: `${SITE_URL}/know-your-rashi`,
  },
  openGraph: {
    title: "Know Your Rashi (Vedic Moon Sign), Nakshatra & Western Sun Sign | Aapka Astro",
    description:
      "Real astronomical calculation of Vedic Moon Sign (Chandra Rashi), Nakshatra, Lagna, and Western tropical Sun Sign using Lahiri ayanamsa and historical birth-date timezones.",
    url: `${SITE_URL}/know-your-rashi`,
    images: [`${SITE_URL}/images/logo-white-bg.png`],
  },
};

export default function KnowYourRashiPage() {
  return <KnowYourRashiClient />;
}
