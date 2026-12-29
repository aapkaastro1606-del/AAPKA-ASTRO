import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Janam Kundli Generator — Lahiri Ayanamsa Birth Chart | Aapka Astro",
  description:
    "Generate your Vedic Janam Kundli online free with Chitra Paksha Lahiri Ayanamsa: North & South Indian charts, planetary degrees, Vimshottari Dasha, and Dosha analysis.",
  alternates: {
    canonical: "https://www.aapkaastro.com/kundli-generator",
  },
};

export default function KundliGeneratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
