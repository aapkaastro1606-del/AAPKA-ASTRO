import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vedic Astrology, Vastu & Gemstone Services | Aapka Astro",
  description:
    "Explore authentic Kundli analysis, four separate non-demolition Vastu services (₹2,499 to ₹15,000), certified natural gemstones, and detailed personal consultations with Acharya Niraj Kumar.",
  alternates: {
    canonical: "https://www.aapkaastro.com/services",
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
