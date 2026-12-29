import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vastu Shastra Audits — Residential, Corporate, Industrial & Comprehensive | Aapka Astro",
  description:
    "Explore four separate non-demolition Vastu consultation services with Acharya Niraj Kumar: Residential Vastu (₹2,499), Corporate & Retail Vastu (₹4,999), Industrial & Factory Vastu (₹9,999), and Comprehensive Vastu Consultation (₹15,000; regular ₹25,000).",
  alternates: {
    canonical: "https://www.aapkaastro.com/vastu",
  },
};

export default function VastuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
