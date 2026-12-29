import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Acharya Niraj Kumar & Aapka Astro Sanctum Desk | Aapka Astro",
  description:
    "Reach Aapka Astro in Noida or via WhatsApp and email for Vedic astrology consultations, Vastu audits, gemstone guidance, and scheduling support.",
  alternates: {
    canonical: "https://www.aapkaastro.com/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
