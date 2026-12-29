"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  CheckCircle2,
  UploadCloud,
  Home,
  Building,
  Factory,
} from "lucide-react";
import { PLACEHOLDER_ASTROLOGER, VASTU_SERVICES } from "@/config/placeholderContent";
import { ArrowRight, Sparkles } from "lucide-react";

const VastuPage: React.FC = () => {
  const [propertyType, setPropertyType] = useState<"residential" | "commercial" | "industrial">("residential");
  const [userName, setUserName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [city, setCity] = useState("New Delhi");
  const [areaSqFt, setAreaSqFt] = useState("1800");
  const [specificConcern, setSpecificConcern] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const iconMap = {
    residential: Home,
    commercial: Building,
    industrial: Factory,
  } as const;

  const vastuServices = VASTU_SERVICES.filter(
    (s): s is (typeof VASTU_SERVICES)[number] & { id: "residential" | "commercial" | "industrial" } =>
      s.workflow === "enquiry"
  ).map((s) => ({
    type: s.id,
    title: s.name,
    hindi: s.hindi,
    icon: iconMap[s.id],
    price: `${s.currency}${s.price.toLocaleString("en-IN")}`,
    numericPrice: s.price,
    ideal: s.idealFor,
    highlights: s.highlights,
  }));

  const comprehensiveService = VASTU_SERVICES.find((s) => s.id === "comprehensive");
  const selectedServiceObj =
    vastuServices.find((s) => s.type === propertyType) || vastuServices[0];

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const pkg = new URLSearchParams(window.location.search).get("package");
      if (pkg === "residential" || pkg === "commercial" || pkg === "industrial") {
        setPropertyType(pkg);
      }
    }
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || !userPhone) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: userName,
          phone: userPhone,
          topic: `Vastu Audit — ${selectedServiceObj.title} (${selectedServiceObj.price}) in ${city} (${areaSqFt} sq ft): ${specificConcern}`,
          preferredSlot: "Anytime",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit Vastu audit inquiry. Please try again.");
      }

      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || "Network error. Please try again or reach us via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF3E7] py-8 lg:py-16 min-h-screen text-[#3B2A1E]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFFDF9] px-3.5 py-1 text-xs font-semibold text-[#7B2D26] shadow-sm mb-3 font-temple">
            <Compass className="h-3.5 w-3.5 text-[#C1662F]" />
            <span>AUTHENTIC VEDIC VASTU SHASTRA</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-temple text-[#7B2D26] tracking-tight">
            Non-Demolition Vastu Shastra Audits
          </h1>
          <p className="mt-3 text-[#7D6B5D] text-sm sm:text-base leading-relaxed font-body">
            Align your living and working space with traditional Vastu Shastra principles. Select the service that matches your property type below — each consultation service has its own separate fee.
          </p>
        </div>

        {/* 3 Packages Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {vastuServices.map((srv) => {
            const Icon = srv.icon;
            const isSelected = propertyType === srv.type;
            return (
              <div
                key={srv.type}
                onClick={() => setPropertyType(srv.type as any)}
                className={`cursor-pointer rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                  isSelected
                    ? "border-2 border-[#7B2D26] bg-[#FFFDF9] shadow-lg ring-2 ring-[#7B2D26]/10"
                    : "border-[#E8D8C3] bg-[#FFFDF9] hover:border-[#D4C3B3] shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl font-bold ${
                        isSelected ? "bg-[#7B2D26] text-white" : "bg-[#FAF1E4] text-[#7B2D26]"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-xl font-bold font-temple text-[#7B2D26]">{srv.price}</span>
                  </div>

                  <h3 className="text-lg font-bold font-temple text-[#3B2A1E]">{srv.title}</h3>
                  <div className="text-xs text-[#C1662F] font-semibold mb-2">{srv.hindi}</div>
                  <div className="text-[11px] text-[#7D6B5D] mb-4 italic font-body">Best for: {srv.ideal}</div>

                  <ul className="space-y-2 border-t border-[#E8D8C3] pt-4 text-xs text-[#6B5A4E] font-body">
                    {srv.highlights.map((h, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#6B8E5A] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8D8C3]">
                  <span
                    className={`block w-full text-center rounded-xl py-2.5 text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-[#7B2D26] text-white shadow-sm"
                        : "border border-[#D4C3B3] bg-[#FAF5EE] text-[#3B2A1E] hover:bg-[#F3E7D3]"
                    }`}
                  >
                    {isSelected ? "Selected Package ✓" : "Select Package"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Separate 4th Vastu Service: Comprehensive Vastu Consultation (distinct checkout flow) */}
        {comprehensiveService && (
          <div className="mb-14 rounded-3xl border-2 border-[#6B8E5A]/50 bg-[#F4F9F2] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#6B8E5A]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2A4720]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Separate Comprehensive Service</span>
                </div>
                <h2 className="text-2xl font-bold font-temple text-[#2A4720]">
                  {comprehensiveService.name}
                </h2>
                <p className="text-xs text-[#C1662F] font-semibold">
                  {comprehensiveService.hindi}
                </p>
                <p className="text-xs sm:text-sm text-[#4F6D40] leading-relaxed font-body">
                  Need a full 16-zone Devta Vaastu &amp; Energy Vaastu evaluation? This is a separate comprehensive consultation from the three property-audit enquiry services above, booked directly through our consultation checkout.
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 text-xs text-[#2A4720]">
                  {comprehensiveService.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#6B8E5A] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="shrink-0 flex flex-col items-start lg:items-end gap-2">
                <div className="flex items-baseline gap-2">
                  {comprehensiveService.standardPrice && (
                    <span className="text-base font-bold text-red-700 line-through decoration-red-600">
                      ₹{comprehensiveService.standardPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  <span className="text-3xl font-bold font-temple text-[#2A4720]">
                    ₹{comprehensiveService.price.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#4F6D40]">
                  Regular ₹25,000 | Current Offer ₹15,000
                </span>
                <Link
                  href="/consult?product=vaastu"
                  className="mt-1 inline-flex items-center gap-2 rounded-xl bg-[#2A4720] px-6 py-3 text-xs font-bold text-white hover:bg-[#1F3618] transition-colors shadow-sm"
                >
                  <span>Book Comprehensive Vastu</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Audit Booking Enquiry Form (For ₹2,499, ₹4,999, ₹9,999 services — NO payment redirect) */}
        <div className="rounded-3xl border border-[#E8D8C3] bg-[#FFFDF9] p-6 md:p-10 shadow-md">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <h2 className="text-2xl font-bold font-temple text-[#7B2D26]">Request Your Vastu Audit with Acharya Ji</h2>
            <p className="text-xs sm:text-sm text-[#7D6B5D] mt-1 font-body">
              Submit your enquiry for <strong>{selectedServiceObj.title} ({selectedServiceObj.price})</strong>. No payment is taken here — our desk will confirm your layout review and next steps directly.
            </p>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-[#6B8E5A]/40 bg-[#FAF1E4] p-8 text-center max-w-lg mx-auto">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#6B8E5A] text-white">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold font-temple text-[#7B2D26]">Vastu Audit Request Received!</h3>
              {/* PLACEHOLDER: replace with real content */}
              <p className="text-xs text-[#6B5A4E] mt-2 leading-relaxed font-body">
                Thank you, {userName}. {PLACEHOLDER_ASTROLOGER.displayName}&apos;s team has received your enquiry for{" "}
                <strong className="text-[#3B2A1E]">{selectedServiceObj.title} ({selectedServiceObj.price})</strong>. Our desk will contact you at <strong className="text-[#3B2A1E]">{userPhone}</strong> to review your directional layout and coordinate your consultation.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={`https://wa.me/919311215564?text=${encodeURIComponent(`Namaste, I submitted a Vastu audit enquiry for ${selectedServiceObj.title} (${selectedServiceObj.price}) in ${city}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#25D366] px-5 py-2.5 text-xs font-bold text-[#0F2A1A] hover:brightness-95 shadow-sm transition-all"
                >
                  Share Floor Plan on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-xl border border-[#7B2D26]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#7B2D26] hover:bg-[#FAF1E4] transition-all cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-4 text-xs font-body">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#3B2A1E] font-semibold mb-1.5">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Verma"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF5EE] p-3 text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#3B2A1E] font-semibold mb-1.5">Contact Number (WhatsApp)</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF5EE] p-3 text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#3B2A1E] font-semibold mb-1.5">Property City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF5EE] p-3 text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#3B2A1E] font-semibold mb-1.5">Approx. Area (Sq. Ft)</label>
                  <input
                    type="text"
                    required
                    value={areaSqFt}
                    onChange={(e) => setAreaSqFt(e.target.value)}
                    className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF5EE] p-3 text-[#3B2A1E] focus:border-[#7B2D26] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#3B2A1E] font-semibold mb-1.5">Selected Audit Service &amp; Fee</label>
                  <input
                    type="text"
                    disabled
                    value={`${selectedServiceObj.title} — ${selectedServiceObj.price}`}
                    className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF1E4] p-3 text-[#7B2D26] font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#3B2A1E] font-semibold mb-1.5">
                  Describe Main Concerns / Observed Symptoms
                </label>
                <textarea
                  rows={3}
                  required
                  value={specificConcern}
                  onChange={(e) => setSpecificConcern(e.target.value)}
                  placeholder="e.g. Constant medical expenses, business deal cancellations, negative vibes in bedroom..."
                  className="w-full rounded-xl border border-[#D4C3B3] bg-[#FAF5EE] p-3 text-[#3B2A1E] placeholder-[#7D6B5D] focus:border-[#7B2D26] focus:outline-none leading-relaxed"
                />
              </div>

              {/* Floor Plan Sharing Note */}
              <div className="rounded-2xl border border-[#E8D8C3] bg-[#FAF5EE] p-4 flex items-start gap-3">
                <UploadCloud className="h-6 w-6 text-[#C1662F] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#3B2A1E] block">Floor Plan / Layout Map Sharing</span>
                  <span className="text-[11px] text-[#7D6B5D]">
                    After submitting this enquiry, you can share your PDF, JPG, or PNG floor plan directly with our desk on WhatsApp (+91 93112 15564). No payment is collected during enquiry submission.
                  </span>
                </div>
              </div>

              {submitError && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-700 mb-3">
                  {submitError}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#7B2D26] py-4 font-bold text-white text-sm shadow-md hover:bg-[#64231D] transition-all cursor-pointer disabled:opacity-75"
              >
                {submitting ? "Submitting Request..." : `Submit ${selectedServiceObj.title} Enquiry (${selectedServiceObj.price}) →`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default VastuPage;
