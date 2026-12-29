import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "aapkaastro.com",
          },
        ],
        destination: "https://www.aapkaastro.com/:path*",
        permanent: true,
      },
      {
        source: "/about-us",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/aboutus",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/contact-us",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/contactus",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/cookies",
        destination: "/cookie-policy",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/privacy-and-policy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/privacypolicy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms-of-service",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/terms-of-use",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/terms-and-conditions",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/tos",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/moon-sign-calculator",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/sun-sign-calculator",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/calculators/moon-sign",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/calculator/moon-sign",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/calculators/sun-sign",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/calculator/sun-sign",
        destination: "/know-your-rashi",
        permanent: true,
      },
      {
        source: "/calculators/love",
        destination: "/love-calculator",
        permanent: true,
      },
      {
        source: "/calculator/love",
        destination: "/love-calculator",
        permanent: true,
      },
      {
        source: "/calculators/flames",
        destination: "/flames-calculator",
        permanent: true,
      },
      {
        source: "/calculator/flames",
        destination: "/flames-calculator",
        permanent: true,
      },
      {
        source: "/calculators/numerology",
        destination: "/numerology-calculator",
        permanent: true,
      },
      {
        source: "/calculator/numerology",
        destination: "/numerology-calculator",
        permanent: true,
      },
      {
        source: "/kundli",
        destination: "/kundli-generator",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
