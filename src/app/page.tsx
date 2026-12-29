import React from "react";
import { HeroSliderService } from "@/lib/services/heroSliderService";
import { HomePageClient } from "@/components/home/HomePageClient";

// Server-rendered first slide with zero layout jump; revalidated cleanly when Admin edits slides
export const revalidate = 300;

export default async function HomePage() {
  const { slides } = await HeroSliderService.getPublicSlides();
  return <HomePageClient heroSlides={slides} />;
}
