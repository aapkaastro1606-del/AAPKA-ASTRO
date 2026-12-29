"use client";

import React, { useState } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Save, Layers, CheckCircle2, AlertCircle } from "lucide-react";
import { DEFAULT_HERO_SLIDES, HeroSlideData } from "@/config/heroSliderDefaults";

interface Props {
  initialSlides?: HeroSlideData[];
  canManage: boolean;
}

export const HeroSlidesEditor: React.FC<Props> = ({ initialSlides, canManage }) => {
  const [slides, setSlides] = useState<HeroSlideData[]>(() =>
    initialSlides && initialSlides.length > 0
      ? [...initialSlides].sort((a, b) => a.order - b.order)
      : DEFAULT_HERO_SLIDES.map((s) => ({ ...s }))
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editLang, setEditLang] = useState<"en" | "hi">("en");

  const updateField = <K extends keyof HeroSlideData>(
    id: string,
    field: K,
    value: HeroSlideData[K]
  ) => {
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setSlides(copy.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const handleSaveSlides = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_hero_slides",
          slides: slides.map((s, i) => ({ ...s, order: i + 1 })),
          changeSummary: "Updated two-slide homepage hero banner",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save hero slides.");
      }
      if (Array.isArray(data.heroSlides)) {
        setSlides(data.heroSlides);
      }
      setMsg({ type: "ok", text: "Homepage hero slides saved and revalidated." });
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save hero slides.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs space-y-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#7B2D26]" />
            <span>Homepage Two-Slide Hero Banner</span>
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Edit text, images, buttons, order, and visibility for both slides. Built-in defaults apply automatically if the database is unavailable.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-stone-300 overflow-hidden text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setEditLang("en")}
              className={`px-2.5 py-1 cursor-pointer ${editLang === "en" ? "bg-[#7B2D26] text-white" : "bg-stone-50 text-stone-700"}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setEditLang("hi")}
              className={`px-2.5 py-1 cursor-pointer ${editLang === "hi" ? "bg-[#7B2D26] text-white" : "bg-stone-50 text-stone-700"}`}
            >
              हिन्दी
            </button>
          </div>
          <button
            type="button"
            onClick={handleSaveSlides}
            disabled={saving || !canManage}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#7B2D26] text-white hover:bg-[#60231E] disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save Slides"}</span>
          </button>
        </div>
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-medium ${
            msg.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {msg.type === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`rounded-xl border p-4 space-y-3 ${
              slide.visible ? "border-stone-200 bg-stone-50/60" : "border-amber-200 bg-amber-50/40"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1B32] text-[#E5D3A8] text-xs font-bold">
                  {idx + 1}
                </span>
                <span className="text-xs font-bold text-stone-900">
                  {slide.kind === "corporate" ? "Corporate & Industrial Vastu Slide" : "Vedic Astrology Hero Slide"}
                </span>
                {!slide.visible && (
                  <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    Hidden
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveSlide(idx, -1)}
                  disabled={idx === 0 || !canManage}
                  aria-label={`Move slide ${idx + 1} up`}
                  className="p-1.5 rounded-md border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlide(idx, 1)}
                  disabled={idx === slides.length - 1 || !canManage}
                  aria-label={`Move slide ${idx + 1} down`}
                  className="p-1.5 rounded-md border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateField(slide.id, "visible", !slide.visible)}
                  disabled={!canManage}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 bg-white text-[11px] font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
                >
                  {slide.visible ? <Eye className="h-3.5 w-3.5 text-emerald-700" /> : <EyeOff className="h-3.5 w-3.5 text-stone-500" />}
                  <span>{slide.visible ? "Visible" : "Show"}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Eyebrow ({editLang === "hi" ? "हिन्दी" : "EN"})
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={editLang === "hi" ? slide.eyebrowHi : slide.eyebrow}
                  onChange={(e) =>
                    updateField(slide.id, editLang === "hi" ? "eyebrowHi" : "eyebrow", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Headline ({editLang === "hi" ? "हिन्दी" : "EN"})
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={editLang === "hi" ? slide.headlineHi : slide.headline}
                  onChange={(e) =>
                    updateField(slide.id, editLang === "hi" ? "headlineHi" : "headline", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-semibold text-stone-700 block mb-1">
                  Subline ({editLang === "hi" ? "हिन्दी" : "EN"})
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={editLang === "hi" ? slide.sublineHi : slide.subline}
                  onChange={(e) =>
                    updateField(slide.id, editLang === "hi" ? "sublineHi" : "subline", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Primary Button Label ({editLang === "hi" ? "हिन्दी" : "EN"})
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={editLang === "hi" ? slide.primaryCtaLabelHi : slide.primaryCtaLabel}
                  onChange={(e) =>
                    updateField(slide.id, editLang === "hi" ? "primaryCtaLabelHi" : "primaryCtaLabel", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Primary Button Link</label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={slide.primaryCtaHref}
                  onChange={(e) => updateField(slide.id, "primaryCtaHref", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Secondary Link Label ({editLang === "hi" ? "हिन्दी" : "EN"})
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={editLang === "hi" ? slide.secondaryCtaLabelHi : slide.secondaryCtaLabel}
                  onChange={(e) =>
                    updateField(slide.id, editLang === "hi" ? "secondaryCtaLabelHi" : "secondaryCtaLabel", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Secondary Link URL</label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={slide.secondaryCtaHref}
                  onChange={(e) => updateField(slide.id, "secondaryCtaHref", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Image URL</label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={slide.imageUrl}
                  onChange={(e) => updateField(slide.id, "imageUrl", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Image Alt Text</label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={slide.imageAlt}
                  onChange={(e) => updateField(slide.id, "imageAlt", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
