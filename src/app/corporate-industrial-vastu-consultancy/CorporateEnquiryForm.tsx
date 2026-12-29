"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Lock, MessageCircle } from "lucide-react";
import {
  CORPORATE_CONSENT_TEXT,
  CORPORATE_CONSULTATION_TYPES,
  CORPORATE_DESIGNATION_OPTIONS,
  CORPORATE_PROPERTY_TYPES,
  CORPORATE_VASTU_INDUSTRIES,
} from "@/config/corporateVastuDefaults";
import { PLACEHOLDER_CONTACT_INFO } from "@/config/placeholderContent";

export function CorporateEnquiryForm() {
  const [formRenderedAt] = useState<number>(() => Date.now());
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState<string>("");
  const [designationOther, setDesignationOther] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState<string>("");
  const [industryOther, setIndustryOther] = useState("");
  const [cityState, setCityState] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [propertyType, setPropertyType] = useState<string>("");
  const [propertyTypeOther, setPropertyTypeOther] = useState("");
  const [approximateAreaSqFt, setApproximateAreaSqFt] = useState("");
  const [consultationRequired, setConsultationRequired] = useState<string>("");
  const [projectDetails, setProjectDetails] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Support retainership CTA pre-selecting "Annual Retainer" via URL hash or custom event
  useEffect(() => {
    const preselect = () => {
      if (window.location.hash === "#corporate-enquiry-retainer") {
        setConsultationRequired("Annual Retainer");
      }
    };
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setConsultationRequired(detail);
    };
    preselect();
    window.addEventListener("hashchange", preselect);
    window.addEventListener("corporate-vastu-preselect", onCustom);
    return () => {
      window.removeEventListener("hashchange", preselect);
      window.removeEventListener("corporate-vastu-preselect", onCustom);
    };
  }, []);

  const buildWhatsAppFallbackUrl = () => {
    const phoneDigits = PLACEHOLDER_CONTACT_INFO.phoneRaw.replace(/\D/g, "") || "919311215564";
    const summary = [
      "Corporate Vastu Advisory Enquiry",
      fullName ? `Name: ${fullName}` : "",
      companyName ? `Company: ${companyName}` : "",
      consultationRequired ? `Requirement: ${consultationRequired}` : "",
      cityState ? `Location: ${cityState}` : "",
      projectDetails ? `Details: ${projectDetails.slice(0, 300)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(summary)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    if (!consentGiven) {
      setSubmitError("Please tick the consent box after reviewing the Privacy Policy.");
      setFieldErrors({
        consentGiven: ["Consent is required before submitting your enquiry."],
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/corporate-vastu/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          designation,
          designationOther: designation === "Other" ? designationOther : null,
          companyName,
          industry,
          industryOther: industry === "Other" ? industryOther : null,
          cityState,
          businessEmail,
          contactNumber,
          propertyType,
          propertyTypeOther: propertyType === "Other" ? propertyTypeOther : null,
          approximateAreaSqFt: approximateAreaSqFt.trim() || null,
          consultationRequired,
          projectDetails,
          consentGiven,
          website_hp: honeypot,
          formRenderedAt,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        if (data?.errors && typeof data.errors === "object") {
          setFieldErrors(data.errors);
        }
        setSubmitError(
          data?.message ||
            "We could not save your enquiry right now. Your details remain below — please retry or connect via WhatsApp."
        );
        return;
      }

      setSubmittedRef(data.referenceCode);
      setFieldErrors({});
      setSubmitError(null);
    } catch {
      setSubmitError(
        "A network error occurred while submitting your enquiry. Your details have been kept on screen — please try again or reach us directly on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const industryOptions = [...CORPORATE_VASTU_INDUSTRIES, "Other"];

  if (submittedRef) {
    return (
      <div
        role="status"
        data-testid="corporate-enquiry-success"
        className="rounded-sm border border-[#6B8E5A]/50 bg-[#F5F7F2] p-6 space-y-3 text-[#1F3A17]"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-6 w-6 text-[#4D773E] shrink-0" aria-hidden="true" />
          <h4 className="font-temple text-lg font-bold">Confidential Enquiry Received</h4>
        </div>
        <p className="text-sm leading-relaxed">
          Thank you, <strong>{fullName}</strong>. Your corporate advisory enquiry for{" "}
          <strong>{companyName}</strong> has been saved under reference{" "}
          <strong className="font-mono">{submittedRef}</strong>.
        </p>
        <p className="text-xs text-[#315027]">
          Our advisory desk will reach out directly using the business contact details you provided.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setProjectDetails("");
            setConsentGiven(false);
          }}
          className="mt-2 inline-flex items-center gap-2 text-xs font-bold underline cursor-pointer"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="cv-website-hp">Leave this field blank</label>
        <input
          id="cv-website-hp"
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {submitError && (
        <div
          role="alert"
          data-testid="corporate-enquiry-error"
          className="rounded-sm border border-red-300 bg-red-50 p-4 text-xs sm:text-sm text-red-900 space-y-2.5"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-semibold">{submitError}</span>
          </div>
          <a
            href={buildWhatsAppFallbackUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#0B1B32] text-[#FAF8F4] px-3.5 py-2 text-xs font-bold hover:bg-[#162E52]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            <span>Send Directly on WhatsApp</span>
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cv-full-name" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Full Name *
          </label>
          <input id="cv-full-name" name="fullName" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.fullName && <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName[0]}</p>}
        </div>
        <div>
          <label htmlFor="cv-designation" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Designation *
          </label>
          <select id="cv-designation" name="designation" required value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40">
            <option value="">Select designation...</option>
            {CORPORATE_DESIGNATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {fieldErrors.designation && <p className="mt-1 text-xs text-red-700">{fieldErrors.designation[0]}</p>}
        </div>
      </div>

      {designation === "Other" && (
        <div>
          <label htmlFor="cv-designation-other" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Specify Designation *
          </label>
          <input id="cv-designation-other" name="designationOther" type="text" required value={designationOther} onChange={(e) => setDesignationOther(e.target.value)} placeholder="e.g. Project Head, COO, Vice President" className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.designationOther && <p className="mt-1 text-xs text-red-700">{fieldErrors.designationOther[0]}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cv-company-name" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Company Name *
          </label>
          <input id="cv-company-name" name="companyName" type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.companyName && <p className="mt-1 text-xs text-red-700">{fieldErrors.companyName[0]}</p>}
        </div>
        <div>
          <label htmlFor="cv-industry" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Industry *
          </label>
          <select id="cv-industry" name="industry" required value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40">
            <option value="">Select industry...</option>
            {industryOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {fieldErrors.industry && <p className="mt-1 text-xs text-red-700">{fieldErrors.industry[0]}</p>}
        </div>
      </div>

      {industry === "Other" && (
        <div>
          <label htmlFor="cv-industry-other" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Specify Industry *
          </label>
          <input id="cv-industry-other" name="industryOther" type="text" required value={industryOther} onChange={(e) => setIndustryOther(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.industryOther && <p className="mt-1 text-xs text-red-700">{fieldErrors.industryOther[0]}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cv-city-state" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            City / State *
          </label>
          <input id="cv-city-state" name="cityState" type="text" required value={cityState} onChange={(e) => setCityState(e.target.value)} placeholder="e.g. Gurugram, Haryana" className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.cityState && <p className="mt-1 text-xs text-red-700">{fieldErrors.cityState[0]}</p>}
        </div>
        <div>
          <label htmlFor="cv-email" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Business Email *
          </label>
          <input id="cv-email" name="businessEmail" type="email" required value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} placeholder="name@company.com" className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.businessEmail && <p className="mt-1 text-xs text-red-700">{fieldErrors.businessEmail[0]}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cv-phone" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Contact Number *
          </label>
          <input id="cv-phone" name="contactNumber" type="tel" required value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="+91 98765 43210" className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.contactNumber && <p className="mt-1 text-xs text-red-700">{fieldErrors.contactNumber[0]}</p>}
        </div>
        <div>
          <label htmlFor="cv-property-type" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Type of Property *
          </label>
          <select id="cv-property-type" name="propertyType" required value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40">
            <option value="">Select property type...</option>
            {CORPORATE_PROPERTY_TYPES.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {fieldErrors.propertyType && <p className="mt-1 text-xs text-red-700">{fieldErrors.propertyType[0]}</p>}
        </div>
      </div>

      {propertyType === "Other" && (
        <div>
          <label htmlFor="cv-property-type-other" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Specify Property Type *
          </label>
          <input id="cv-property-type-other" name="propertyTypeOther" type="text" required value={propertyTypeOther} onChange={(e) => setPropertyTypeOther(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.propertyTypeOther && <p className="mt-1 text-xs text-red-700">{fieldErrors.propertyTypeOther[0]}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cv-area" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Approximate Area (sq. ft.)
          </label>
          <input id="cv-area" name="approximateAreaSqFt" type="number" min="1" step="any" value={approximateAreaSqFt} onChange={(e) => setApproximateAreaSqFt(e.target.value)} placeholder="Optional, e.g. 25000" className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
          {fieldErrors.approximateAreaSqFt && <p className="mt-1 text-xs text-red-700">{fieldErrors.approximateAreaSqFt[0]}</p>}
        </div>
        <div>
          <label htmlFor="cv-consultation" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32] mb-1">
            Consultation Required *
          </label>
          <select id="cv-consultation" name="consultationRequired" required value={consultationRequired} onChange={(e) => setConsultationRequired(e.target.value)} className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40">
            <option value="">Select engagement type...</option>
            {CORPORATE_CONSULTATION_TYPES.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {fieldErrors.consultationRequired && <p className="mt-1 text-xs text-red-700">{fieldErrors.consultationRequired[0]}</p>}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="cv-details" className="block text-xs font-bold uppercase tracking-wider text-[#0B1B32]">
            Project Details *
          </label>
          <span className="text-[11px] text-[#4A5A70]">{projectDetails.length} / 3000</span>
        </div>
        <textarea id="cv-details" name="projectDetails" rows={4} maxLength={3000} required value={projectDetails} onChange={(e) => setProjectDetails(e.target.value)} placeholder="Share property status, timelines, number of locations, or specific operational objectives." className="w-full rounded-sm border border-[#CFC5B4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#0B1B32] focus:border-[#0B1B32] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/40" />
        {fieldErrors.projectDetails && <p className="mt-1 text-xs text-red-700">{fieldErrors.projectDetails[0]}</p>}
      </div>

      <div className="rounded-sm border border-[#D8CEBC] bg-[#FAF8F4] p-4">
        <label htmlFor="cv-consent" className="flex items-start gap-2.5 text-xs text-[#23334B] cursor-pointer leading-relaxed">
          <input id="cv-consent" name="consentGiven" type="checkbox" required checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded-xs border-[#0B1B32] accent-[#0B1B32]" />
          <span>
            {CORPORATE_CONSENT_TEXT}{" "}
            <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-bold text-[#0B1B32] underline hover:text-[#7D5F24]">
              Read Privacy Policy
            </Link>
            .
          </span>
        </label>
        {fieldErrors.consentGiven && <p className="mt-1.5 pl-6 text-xs text-red-700">{fieldErrors.consentGiven[0]}</p>}
      </div>

      <button type="submit" disabled={submitting} data-testid="corporate-submit-btn" className="w-full rounded-sm bg-[#0B1B32] hover:bg-[#162E52] text-[#FAF8F4] border border-[#C5A059] py-4 px-6 text-sm font-bold tracking-wide transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#C5A059] focus:ring-offset-2">
        <Lock className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
        <span>{submitting ? "Saving Confidential Enquiry..." : "Request a Confidential Consultation"}</span>
      </button>
    </form>
  );
}
