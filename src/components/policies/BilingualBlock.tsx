"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

interface BilingualBlockProps {
  en: React.ReactNode;
  hi: React.ReactNode;
}

export function BilingualBlock({ en, hi }: BilingualBlockProps) {
  const { language } = useLanguage();
  return <>{language === "hi" ? hi : en}</>;
}
