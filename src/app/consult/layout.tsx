import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book 1-on-1 Vedic Astrology & Comprehensive Vastu Consultation | Aapka Astro",
  description:
    "Book a detailed personal consultation with Acharya Niraj Kumar — no fixed time limit and no per-minute charges. First Astro consultation ₹1,051 (regular ₹2,100; save ₹1,049). Comprehensive Vastu Consultation ₹15,000 (regular ₹25,000).",
  alternates: {
    canonical: "https://www.aapkaastro.com/consult",
  },
};

export default function ConsultLayout({ children }: { children: React.ReactNode }) {
  return children;
}
