import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Kundli Milan — 36 Guna Ashta Koota Horoscope Matching | Aapka Astro",
  description:
    "Check marriage compatibility online free with classical 36 Guna Ashta Koota Kundli Milan, Nadi, Bhakoot, and Manglik analysis using real ephemeris positions.",
  alternates: {
    canonical: "https://www.aapkaastro.com/kundli-matching",
  },
};

export default function KundliMatchingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
