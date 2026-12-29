"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  Search,
  Trash2,
  History,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  X,
} from "lucide-react";
import {
  CORPORATE_CONSULTATION_TYPES,
  CORPORATE_ENQUIRY_STATUSES,
  CORPORATE_VASTU_INDUSTRIES,
  CORPORATE_VASTU_ROUTE,
  CorporateEnquiryStatus,
  CorporateVastuPageContent,
} from "@/config/corporateVastuDefaults";

export interface CorporateEnquiryDTO {
  id: string;
  referenceCode: string;
  fullName: string;
  designation: string;
  designationOther?: string | null;
  companyName: string;
  industry: string;
  industryOther?: string | null;
  cityState: string;
  businessEmail: string;
  contactNumber: string;
  propertyType: string;
  propertyTypeOther?: string | null;
  approximateAreaSqFt?: number | null;
  consultationRequired: string;
  projectDetails: string;
  consentGiven: boolean;
  consentVersion: string;
  consentTimestamp: string;
  status: string;
  privateNotes?: string | null;
  ownerEmailStatus?: string | null;
  ownerEmailError?: string | null;
  clientEmailStatus?: string | null;
  clientEmailError?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface RevisionDTO {
  id: string;
  revisionNumber: number;
  changeSummary: string | null;
  createdBy: string | null;
  createdAt: string;
  status: string;
}

interface Props {
  initialEnquiries: CorporateEnquiryDTO[];
  initialStats: { totalCount: number; newCount: number };
  initialLoadError: string | null;
  initialContent: CorporateVastuPageContent;
  initialContentSource: "database" | "fallback";
  canManage: boolean;
  isOwner: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  NEW: "bg-amber-100 text-amber-900 border-amber-300",
  CONTACTED: "bg-sky-100 text-sky-900 border-sky-300",
  SITE_VISIT: "bg-indigo-100 text-indigo-900 border-indigo-300",
  PROPOSAL_SENT: "bg-purple-100 text-purple-900 border-purple-300",
  WON: "bg-emerald-100 text-emerald-900 border-emerald-300",
  CLOSED: "bg-slate-100 text-slate-700 border-slate-300",
};

const STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  SITE_VISIT: "Site visit",
  PROPOSAL_SENT: "Proposal sent",
  WON: "Won",
  CLOSED: "Closed",
};

export default function CorporateVastuAdminClient({
  initialEnquiries,
  initialStats,
  initialLoadError,
  initialContent,
  initialContentSource,
  canManage,
}: Props) {
  const [tab, setTab] = useState<"enquiries" | "content" | "future">("enquiries");

  // Enquiries state
  const [enquiries, setEnquiries] = useState<CorporateEnquiryDTO[]>(initialEnquiries);
  const [stats, setStats] = useState(initialStats);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(initialLoadError);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [industryFilter, setIndustryFilter] = useState("ALL");
  const [consultFilter, setConsultFilter] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Detail modal state
  const [selected, setSelected] = useState<CorporateEnquiryDTO | null>(null);
  const [editStatus, setEditStatus] = useState<CorporateEnquiryStatus>("NEW");
  const [editNotes, setEditNotes] = useState("");
  const [savingEnquiry, setSavingEnquiry] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Content state
  const [content, setContent] = useState<CorporateVastuPageContent>(initialContent);
  const [contentSource, setContentSource] = useState<"database" | "fallback">(initialContentSource);
  const [changeSummary, setChangeSummary] = useState("");
  const [savingContent, setSavingContent] = useState(false);
  const [contentMsg, setContentMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [revisions, setRevisions] = useState<RevisionDTO[]>([]);
  const [showRevisions, setShowRevisions] = useState(false);

  // Future section drafts
  const [newCaseStudy, setNewCaseStudy] = useState({ title: "", industry: "", summary: "" });
  const [newInsight, setNewInsight] = useState({ title: "", summary: "", url: "" });
  const [newBrochure, setNewBrochure] = useState({ title: "", url: "", description: "" });
  const [newTestimonial, setNewTestimonial] = useState({
    authorName: "",
    designation: "",
    company: "",
    quote: "",
    consentNote: "",
  });

  const buildFilterQuery = useCallback(() => {
    const p = new URLSearchParams();
    if (search.trim()) p.set("search", search.trim());
    if (statusFilter !== "ALL") p.set("status", statusFilter);
    if (industryFilter !== "ALL") p.set("industry", industryFilter);
    if (consultFilter !== "ALL") p.set("consultationRequired", consultFilter);
    if (startDate) p.set("startDate", startDate);
    if (endDate) p.set("endDate", endDate);
    return p.toString();
  }, [search, statusFilter, industryFilter, consultFilter, startDate, endDate]);

  const fetchEnquiries = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const qs = buildFilterQuery();
      const res = await fetch(`/api/admin/corporate-vastu/enquiries${qs ? `?${qs}` : ""}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setListError(data.message || "Failed to load enquiries.");
        return;
      }
      setEnquiries(data.enquiries || []);
      if (data.stats) setStats(data.stats);
    } catch {
      setListError("Network error while refreshing enquiries.");
    } finally {
      setLoadingList(false);
    }
  }, [buildFilterQuery]);

  const openDetail = (item: CorporateEnquiryDTO) => {
    setSelected(item);
    setEditStatus((item.status as CorporateEnquiryStatus) || "NEW");
    setEditNotes(item.privateNotes || "");
    setActionMsg(null);
  };

  const handleSaveEnquiry = async () => {
    if (!selected || !canManage) return;
    setSavingEnquiry(true);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/admin/corporate-vastu/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, privateNotes: editNotes }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionMsg(data.message || "Could not update enquiry.");
        return;
      }
      setSelected(data.enquiry);
      setActionMsg("Saved successfully.");
      await fetchEnquiries();
    } catch {
      setActionMsg("Network error saving enquiry.");
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async (item: CorporateEnquiryDTO) => {
    if (!canManage) return;
    if (!confirm(`Permanently delete enquiry ${item.referenceCode} from ${item.companyName}? This cannot be undone.`)) {
      return;
    }
    const res = await fetch(`/api/admin/corporate-vastu/enquiries/${item.id}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      alert(data?.message || "Failed to delete enquiry.");
      return;
    }
    if (selected?.id === item.id) setSelected(null);
    await fetchEnquiries();
  };

  const handleExportCsv = () => {
    const qs = buildFilterQuery();
    window.location.href = `/api/admin/corporate-vastu/enquiries/export${qs ? `?${qs}` : ""}`;
  };

  const handleSaveContent = async () => {
    if (!canManage) return;
    setSavingContent(true);
    setContentMsg(null);
    try {
      const res = await fetch("/api/admin/corporate-vastu/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          content,
          changeSummary: changeSummary.trim() || "Updated Corporate Vastu page content",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setContentMsg({ type: "err", text: data.message || "Failed to save content." });
        return;
      }
      setContent(data.content);
      setContentSource(data.source);
      setChangeSummary("");
      setContentMsg({ type: "ok", text: "Saved and recorded a new revision snapshot." });
    } catch {
      setContentMsg({ type: "err", text: "Network error saving content." });
    } finally {
      setSavingContent(false);
    }
  };

  const handleSeedAppendixA = async () => {
    if (!canManage) return;
    const res = await fetch("/api/admin/corporate-vastu/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "seed" }),
    });
    const data = await res.json();
    if (data.success && data.content) {
      setContent(data.content);
      setContentSource(data.source);
      setContentMsg({
        type: "ok",
        text: data.seeded ? "Appendix A seeded into Content Studio." : "Content Studio entry already exists.",
      });
    }
  };

  const loadRevisions = async () => {
    setShowRevisions(true);
    const res = await fetch("/api/admin/corporate-vastu/content?action=revisions");
    const data = await res.json().catch(() => null);
    if (data?.success && Array.isArray(data.revisions)) {
      setRevisions(data.revisions);
    }
  };

  const handleRestoreRevision = async (rev: RevisionDTO) => {
    if (!canManage) return;
    if (!confirm(`Restore Revision #${rev.revisionNumber} from ${new Date(rev.createdAt).toLocaleString()}?`)) {
      return;
    }
    const res = await fetch("/api/admin/corporate-vastu/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore_revision", revisionId: rev.id }),
    });
    const data = await res.json();
    if (data.success && data.content) {
      setContent(data.content);
      setContentSource(data.source);
      setShowRevisions(false);
      setContentMsg({ type: "ok", text: `Restored Revision #${rev.revisionNumber}.` });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#0B1B32] p-4 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8CEBC] pb-5">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526074] hover:text-[#0B1B32] mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin Home
            </Link>
            <h1 className="font-temple text-2xl sm:text-3xl font-bold text-[#0B1B32] flex items-center gap-2.5">
              <Building2 className="h-6 w-6 text-[#C5A059]" />
              <span>Corporate &amp; Industrial Vastu</span>
            </h1>
            <p className="text-xs text-[#526074] mt-1">
              Manage confidential corporate enquiries, statuses, CSV exports, and page content (reusing Content Studio revision history).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={CORPORATE_VASTU_ROUTE}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#0B1B32] bg-white px-3.5 py-2 text-xs font-bold text-[#0B1B32] hover:bg-[#0B1B32] hover:text-white transition-colors"
            >
              <span>View Live Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Summary stats + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-[#D8CEBC] bg-white p-1 text-xs font-bold">
            {(
              [
                { id: "enquiries", label: `Enquiries (${stats.totalCount})` },
                { id: "content", label: "Page Content" },
                { id: "future", label: "Future Sections (Empty)" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-md px-4 py-2 transition-colors cursor-pointer ${
                  tab === t.id ? "bg-[#0B1B32] text-[#FAF8F4]" : "text-[#526074] hover:text-[#0B1B32]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-1 font-bold text-amber-900">
              {stats.newCount} New
            </span>
            <span className="rounded-full bg-white border border-[#D8CEBC] px-3 py-1 font-semibold text-[#0B1B32]">
              {stats.totalCount} Total
            </span>
          </div>
        </div>

        {/* ================= ENQUIRIES TAB ================= */}
        {tab === "enquiries" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase text-[#526074] mb-1">Search</label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#526074] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Name, company, email, ref..."
                    className="w-full rounded border border-[#CFC5B4] pl-8 pr-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#526074] mb-1">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full rounded border border-[#CFC5B4] px-2 py-2 text-xs">
                  <option value="ALL">All Statuses</option>
                  {CORPORATE_ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#526074] mb-1">Industry</label>
                <select value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)} className="w-full rounded border border-[#CFC5B4] px-2 py-2 text-xs">
                  <option value="ALL">All Industries</option>
                  {[...CORPORATE_VASTU_INDUSTRIES, "Other"].map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#526074] mb-1">Consultation</label>
                <select value={consultFilter} onChange={(e) => setConsultFilter(e.target.value)} className="w-full rounded border border-[#CFC5B4] px-2 py-2 text-xs">
                  <option value="ALL">All Types</option>
                  {CORPORATE_CONSULTATION_TYPES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={fetchEnquiries}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded bg-[#0B1B32] text-white px-3 py-2 text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`} />
                  Filter
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-1 rounded border border-[#0B1B32] bg-white text-[#0B1B32] px-3 py-2 text-xs font-bold cursor-pointer hover:bg-[#FAF8F4]"
                  title="Export filtered CSV (audit-logged)"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </button>
              </div>
              <div className="sm:col-span-1 lg:col-span-3 flex gap-2 items-center text-xs">
                <label className="font-bold text-[#526074]">From</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded border border-[#CFC5B4] px-2 py-1 text-xs" />
                <label className="font-bold text-[#526074]">To</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded border border-[#CFC5B4] px-2 py-1 text-xs" />
              </div>
            </div>

            {listError && (
              <div className="rounded border border-red-300 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{listError}</span>
              </div>
            )}

            {/* Table */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0B1B32] text-[#FAF8F4] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Company / Contact</th>
                    <th className="px-4 py-3">Industry</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Received</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DC]">
                  {enquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#526074]">
                        No corporate Vastu enquiries match these filters.
                      </td>
                    </tr>
                  ) : (
                    enquiries.map((item) => {
                      const phoneDigits = item.contactNumber.replace(/\D/g, "");
                      return (
                        <tr key={item.id} className="hover:bg-[#FAF8F4]">
                          <td className="px-4 py-3 font-mono font-bold text-[#0B1B32] whitespace-nowrap">
                            {item.referenceCode}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#0B1B32]">{item.companyName}</div>
                            <div className="text-[#526074]">
                              {item.fullName} ({item.designation === "Other" ? item.designationOther : item.designation})
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#2A3B54]">
                            {item.industry === "Other" ? item.industryOther : item.industry}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">{item.consultationRequired}</td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[item.status] || STATUS_BADGE.NEW}`}>
                              {STATUS_LABEL[item.status] || item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-[#526074]">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => openDetail(item)}
                              className="rounded border border-[#0B1B32] px-2 py-1 text-[11px] font-bold hover:bg-[#0B1B32] hover:text-white cursor-pointer"
                            >
                              View
                            </button>
                            <a href={`tel:${item.contactNumber}`} className="inline-flex p-1 text-[#0B1B32] hover:text-[#7D5F24]" title="Call">
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                            <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="inline-flex p-1 text-emerald-700" title="WhatsApp">
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                            <a href={`mailto:${item.businessEmail}`} className="inline-flex p-1 text-sky-700" title="Email">
                              <Mail className="h-3.5 w-3.5" />
                            </a>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => handleDeleteEnquiry(item)}
                                className="inline-flex p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                                title="Delete enquiry"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= PAGE CONTENT TAB ================= */}
        {tab === "content" && (
          <div className="space-y-6">
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <div className="font-bold text-[#0B1B32]">
                  Source:{" "}
                  <span className={contentSource === "database" ? "text-emerald-700" : "text-amber-700"}>
                    {contentSource === "database" ? "Content Studio Database" : "Built-in Appendix A Defaults (Fallback)"}
                  </span>
                </div>
                <p className="text-[#526074]">
                  Reuses existing ContentEntry &amp; ContentRevision tables. If DB is unavailable, public page falls back to verbatim Appendix A.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {contentSource === "fallback" && canManage && (
                  <button
                    type="button"
                    onClick={handleSeedAppendixA}
                    className="rounded border border-[#C5A059] bg-[#FAF8F4] px-3 py-2 text-xs font-bold cursor-pointer"
                  >
                    Seed Appendix A
                  </button>
                )}
                <button
                  type="button"
                  onClick={loadRevisions}
                  className="inline-flex items-center gap-1.5 rounded border border-[#0B1B32] bg-white px-3 py-2 text-xs font-bold cursor-pointer"
                >
                  <History className="h-3.5 w-3.5" />
                  Revision History
                </button>
                <button
                  type="button"
                  onClick={() => setContent((c) => ({ ...c, published: !c.published }))}
                  disabled={!canManage}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-2 text-xs font-bold cursor-pointer ${
                    content.published
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-600 text-white"
                  }`}
                >
                  {content.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {content.published ? "Published" : "Unpublished"}
                </button>
              </div>
            </div>

            {contentMsg && (
              <div
                className={`rounded border p-3 text-xs flex items-center gap-2 ${
                  contentMsg.type === "ok"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                {contentMsg.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <span>{contentMsg.text}</span>
              </div>
            )}

            {/* Section Visibility */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
              <h2 className="font-temple text-lg font-bold">Section Visibility</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
                {Object.entries(content.sectionVisibility).map(([k, v]) => (
                  <label key={k} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={v}
                      disabled={!canManage}
                      onChange={(e) =>
                        setContent((prev) => ({
                          ...prev,
                          sectionVisibility: { ...prev.sectionVisibility, [k]: e.target.checked },
                        }))
                      }
                    />
                    <span className="capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Hero & Headings */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-4">
              <h2 className="font-temple text-lg font-bold">Hero &amp; Division Branding</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <label className="block">
                  <span className="font-bold block mb-1">Division Branding</span>
                  <input value={content.divisionBranding} onChange={(e) => setContent({ ...content, divisionBranding: e.target.value })} disabled={!canManage} className="w-full rounded border border-[#CFC5B4] px-3 py-2" />
                </label>
                <label className="block">
                  <span className="font-bold block mb-1">Hero Eyebrow</span>
                  <input value={content.hero.eyebrow} onChange={(e) => setContent({ ...content, hero: { ...content.hero, eyebrow: e.target.value } })} disabled={!canManage} className="w-full rounded border border-[#CFC5B4] px-3 py-2" />
                </label>
                <label className="block md:col-span-2">
                  <span className="font-bold block mb-1">Hero Headline</span>
                  <input
                    id="admin-cv-hero-headline"
                    value={content.hero.headline}
                    onChange={(e) => setContent({ ...content, hero: { ...content.hero, headline: e.target.value } })}
                    disabled={!canManage}
                    className="w-full rounded border border-[#CFC5B4] px-3 py-2"
                  />
                </label>
                <label className="block md:col-span-2">
                  <span className="font-bold block mb-1">Hero Subheadline</span>
                  <input value={content.hero.subheadline} onChange={(e) => setContent({ ...content, hero: { ...content.hero, subheadline: e.target.value } })} disabled={!canManage} className="w-full rounded border border-[#CFC5B4] px-3 py-2" />
                </label>
                <label className="block">
                  <span className="font-bold block mb-1">Hero Image URL</span>
                  <input value={content.hero.image.src} onChange={(e) => setContent({ ...content, hero: { ...content.hero, image: { ...content.hero.image, src: e.target.value } } })} disabled={!canManage} className="w-full rounded border border-[#CFC5B4] px-3 py-2" />
                </label>
                <label className="block">
                  <span className="font-bold block mb-1">Hero Image Alt Text</span>
                  <input value={content.hero.image.alt} onChange={(e) => setContent({ ...content, hero: { ...content.hero, image: { ...content.hero.image, alt: e.target.value } } })} disabled={!canManage} className="w-full rounded border border-[#CFC5B4] px-3 py-2" />
                </label>
              </div>
            </div>

            {/* Services */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-4">
              <h2 className="font-temple text-lg font-bold">Six Corporate Vastu Services</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {content.servicesSection.cards.map((card, idx) => (
                  <div key={idx} className="rounded border border-[#E2DACB] bg-[#FAF8F4] p-4 space-y-2">
                    <div className="font-bold text-[#7D5F24]">Service {card.number}</div>
                    <input
                      value={card.title}
                      disabled={!canManage}
                      onChange={(e) => {
                        const cards = [...content.servicesSection.cards];
                        cards[idx] = { ...card, title: e.target.value };
                        setContent({ ...content, servicesSection: { ...content.servicesSection, cards } });
                      }}
                      className="w-full rounded border border-[#CFC5B4] bg-white px-2.5 py-1.5 font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={card.description}
                      disabled={!canManage}
                      onChange={(e) => {
                        const cards = [...content.servicesSection.cards];
                        cards[idx] = { ...card, description: e.target.value };
                        setContent({ ...content, servicesSection: { ...content.servicesSection, cards } });
                      }}
                      className="w-full rounded border border-[#CFC5B4] bg-white px-2.5 py-1.5"
                    />
                    <textarea
                      rows={3}
                      value={card.bullets.join("\n")}
                      disabled={!canManage}
                      placeholder="One bullet per line"
                      onChange={(e) => {
                        const cards = [...content.servicesSection.cards];
                        cards[idx] = {
                          ...card,
                          bullets: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                        };
                        setContent({ ...content, servicesSection: { ...content.servicesSection, cards } });
                      }}
                      className="w-full rounded border border-[#CFC5B4] bg-white px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Industries & Process Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
                <h2 className="font-temple text-lg font-bold">Industries We Serve</h2>
                <textarea
                  rows={10}
                  disabled={!canManage}
                  value={content.industries.items.join("\n")}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      industries: {
                        ...content.industries,
                        items: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                  className="w-full rounded border border-[#CFC5B4] px-3 py-2"
                />
              </div>

              <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
                <h2 className="font-temple text-lg font-bold">Six-Step Consulting Process</h2>
                {content.process.steps.map((s, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2">
                    <input
                      value={s.title}
                      disabled={!canManage}
                      onChange={(e) => {
                        const steps = [...content.process.steps];
                        steps[idx] = { ...s, title: e.target.value };
                        setContent({ ...content, process: { ...content.process, steps } });
                      }}
                      className="rounded border border-[#CFC5B4] px-2 py-1 font-semibold"
                    />
                    <input
                      value={s.description}
                      disabled={!canManage}
                      onChange={(e) => {
                        const steps = [...content.process.steps];
                        steps[idx] = { ...s, description: e.target.value };
                        setContent({ ...content, process: { ...content.process, steps } });
                      }}
                      className="col-span-2 rounded border border-[#CFC5B4] px-2 py-1"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Save Bar */}
            {canManage && (
              <div className="rounded-lg border border-[#C5A059] bg-white p-4 flex flex-wrap items-center gap-3">
                <input
                  value={changeSummary}
                  onChange={(e) => setChangeSummary(e.target.value)}
                  placeholder="Optional revision note (e.g. Updated hero headline)"
                  className="flex-1 min-w-[200px] rounded border border-[#CFC5B4] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={handleSaveContent}
                  disabled={savingContent}
                  className="inline-flex items-center gap-2 rounded bg-[#0B1B32] text-[#FAF8F4] px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Save className="h-4 w-4 text-[#C5A059]" />
                  <span>{savingContent ? "Saving..." : "Save Changes & Create Revision"}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= FUTURE SECTIONS TAB (EMPTY BY DEFAULT) ================= */}
        {tab === "future" && (
          <div className="space-y-5 text-xs">
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
              All four sections below start <strong>completely empty</strong> and stay <strong>hidden on the public page</strong> until at least one entry is added and saved. Testimonials require a written consent note.
            </div>

            {/* Case Studies */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
              <h3 className="font-temple text-base font-bold">Case Studies ({content.futureSections.caseStudies.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input placeholder="Title" value={newCaseStudy.title} onChange={(e) => setNewCaseStudy({ ...newCaseStudy, title: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Industry" value={newCaseStudy.industry} onChange={(e) => setNewCaseStudy({ ...newCaseStudy, industry: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Summary" value={newCaseStudy.summary} onChange={(e) => setNewCaseStudy({ ...newCaseStudy, summary: e.target.value })} className="rounded border px-2 py-1.5" />
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    if (!newCaseStudy.title.trim() || !newCaseStudy.summary.trim()) return;
                    setContent({
                      ...content,
                      futureSections: {
                        ...content.futureSections,
                        caseStudies: [
                          ...content.futureSections.caseStudies,
                          { id: crypto.randomUUID(), ...newCaseStudy },
                        ],
                      },
                    });
                    setNewCaseStudy({ title: "", industry: "", summary: "" });
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#0B1B32] text-white px-3 py-1.5 font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Case Study
                </button>
              )}
            </div>

            {/* Research & Insights */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
              <h3 className="font-temple text-base font-bold">Research &amp; Insights ({content.futureSections.insights.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input placeholder="Title" value={newInsight.title} onChange={(e) => setNewInsight({ ...newInsight, title: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Summary" value={newInsight.summary} onChange={(e) => setNewInsight({ ...newInsight, summary: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Optional URL" value={newInsight.url} onChange={(e) => setNewInsight({ ...newInsight, url: e.target.value })} className="rounded border px-2 py-1.5" />
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    if (!newInsight.title.trim() || !newInsight.summary.trim()) return;
                    setContent({
                      ...content,
                      futureSections: {
                        ...content.futureSections,
                        insights: [...content.futureSections.insights, { id: crypto.randomUUID(), ...newInsight }],
                      },
                    });
                    setNewInsight({ title: "", summary: "", url: "" });
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#0B1B32] text-white px-3 py-1.5 font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Insight
                </button>
              )}
            </div>

            {/* Brochures (PDF) */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
              <h3 className="font-temple text-base font-bold">Brochure PDFs ({content.futureSections.brochures.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input placeholder="Title" value={newBrochure.title} onChange={(e) => setNewBrochure({ ...newBrochure, title: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="PDF URL" value={newBrochure.url} onChange={(e) => setNewBrochure({ ...newBrochure, url: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Short description" value={newBrochure.description} onChange={(e) => setNewBrochure({ ...newBrochure, description: e.target.value })} className="rounded border px-2 py-1.5" />
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    if (!newBrochure.title.trim() || !newBrochure.url.trim()) return;
                    setContent({
                      ...content,
                      futureSections: {
                        ...content.futureSections,
                        brochures: [...content.futureSections.brochures, { id: crypto.randomUUID(), ...newBrochure }],
                      },
                    });
                    setNewBrochure({ title: "", url: "", description: "" });
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#0B1B32] text-white px-3 py-1.5 font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Brochure
                </button>
              )}
            </div>

            {/* Client Testimonials (consent required) */}
            <div className="rounded-lg border border-[#D8CEBC] bg-white p-5 space-y-3">
              <h3 className="font-temple text-base font-bold">Client Testimonials — Consent Required ({content.futureSections.testimonials.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input placeholder="Author Name *" value={newTestimonial.authorName} onChange={(e) => setNewTestimonial({ ...newTestimonial, authorName: e.target.value })} className="rounded border px-2 py-1.5" />
                <input placeholder="Designation / Company" value={newTestimonial.company} onChange={(e) => setNewTestimonial({ ...newTestimonial, company: e.target.value })} className="rounded border px-2 py-1.5" />
                <textarea placeholder="Quote *" value={newTestimonial.quote} onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })} className="rounded border px-2 py-1.5 sm:col-span-2" rows={2} />
                <input placeholder="Written Consent Note * (e.g. Email dated YYYY-MM-DD)" value={newTestimonial.consentNote} onChange={(e) => setNewTestimonial({ ...newTestimonial, consentNote: e.target.value })} className="rounded border px-2 py-1.5 sm:col-span-2" />
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    if (!newTestimonial.authorName.trim() || !newTestimonial.quote.trim() || newTestimonial.consentNote.trim().length < 5) {
                      alert("Author, quote, and written consent note are all required.");
                      return;
                    }
                    setContent({
                      ...content,
                      futureSections: {
                        ...content.futureSections,
                        testimonials: [
                          ...content.futureSections.testimonials,
                          { id: crypto.randomUUID(), ...newTestimonial },
                        ],
                      },
                    });
                    setNewTestimonial({ authorName: "", designation: "", company: "", quote: "", consentNote: "" });
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#0B1B32] text-white px-3 py-1.5 font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Testimonial
                </button>
              )}
            </div>

            {canManage && (
              <button
                type="button"
                onClick={handleSaveContent}
                className="inline-flex items-center gap-2 rounded bg-[#0B1B32] text-white px-5 py-2.5 font-bold cursor-pointer"
              >
                <Save className="h-4 w-4 text-[#C5A059]" /> Save Future Sections
              </button>
            )}
          </div>
        )}
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#C5A059] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between border-b border-[#EFE9DC] pb-3">
              <div>
                <span className="font-mono text-[#7D5F24] font-bold">{selected.referenceCode}</span>
                <h2 className="font-temple text-xl font-bold text-[#0B1B32]">{selected.companyName}</h2>
                <p className="text-[#526074]">{selected.fullName} &bull; {selected.designation === "Other" ? selected.designationOther : selected.designation}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1 text-[#526074] hover:text-[#0B1B32] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><strong>Industry:</strong> {selected.industry === "Other" ? selected.industryOther : selected.industry}</div>
              <div><strong>City / State:</strong> {selected.cityState}</div>
              <div><strong>Business Email:</strong> {selected.businessEmail}</div>
              <div><strong>Contact Number:</strong> {selected.contactNumber}</div>
              <div><strong>Property Type:</strong> {selected.propertyType === "Other" ? selected.propertyTypeOther : selected.propertyType}</div>
              <div><strong>Approx. Area:</strong> {selected.approximateAreaSqFt ? `${selected.approximateAreaSqFt.toLocaleString("en-IN")} sq. ft.` : "Not specified"}</div>
              <div><strong>Consultation:</strong> {selected.consultationRequired}</div>
              <div><strong>Consent:</strong> {selected.consentVersion} ({new Date(selected.consentTimestamp).toLocaleString()})</div>
              <div><strong>Owner Email:</strong> {selected.ownerEmailStatus || "—"}</div>
              <div><strong>Client Ack Email:</strong> {selected.clientEmailStatus || "—"}</div>
            </div>

            <div className="rounded bg-[#FAF8F4] border border-[#E2DACB] p-3">
              <strong className="block mb-1">Project Details:</strong>
              <p className="whitespace-pre-wrap text-[#23334B]">{selected.projectDetails}</p>
            </div>

            <div className="space-y-2 border-t border-[#EFE9DC] pt-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold block mb-1">Status</span>
                  <select
                    value={editStatus}
                    disabled={!canManage}
                    onChange={(e) => setEditStatus(e.target.value as CorporateEnquiryStatus)}
                    className="w-full rounded border border-[#CFC5B4] px-2.5 py-2"
                  >
                    {CORPORATE_ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="font-bold block mb-1">Private Notes</span>
                <textarea
                  rows={3}
                  disabled={!canManage}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded border border-[#CFC5B4] px-2.5 py-2"
                />
              </label>
              {actionMsg && <p className="text-emerald-700 font-semibold">{actionMsg}</p>}
              {canManage && (
                <button
                  type="button"
                  onClick={handleSaveEnquiry}
                  disabled={savingEnquiry}
                  className="rounded bg-[#0B1B32] text-white px-4 py-2 font-bold cursor-pointer"
                >
                  {savingEnquiry ? "Saving..." : "Save Status & Notes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Revisions Modal */}
      {showRevisions && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-[#C5A059] max-w-xl w-full max-h-[80vh] overflow-y-auto p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="font-temple text-lg font-bold">Content Revision History</h2>
              <button type="button" onClick={() => setShowRevisions(false)} className="cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            {revisions.length === 0 ? (
              <p className="text-[#526074]">No saved revisions yet. Save content once to create the first snapshot.</p>
            ) : (
              revisions.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded border p-3 bg-[#FAF8F4]">
                  <div>
                    <div className="font-bold">Revision #{r.revisionNumber} ({r.status})</div>
                    <div className="text-[#526074]">{r.changeSummary || "Snapshot"} &bull; {r.createdBy}</div>
                    <div className="text-[11px] text-[#526074]">{new Date(r.createdAt).toLocaleString()}</div>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => handleRestoreRevision(r)}
                      className="inline-flex items-center gap-1 rounded border border-[#0B1B32] px-2.5 py-1.5 font-bold cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Restore
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
