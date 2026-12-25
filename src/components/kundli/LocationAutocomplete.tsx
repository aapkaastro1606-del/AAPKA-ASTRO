"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import { LocationResult } from "@/lib/services/locationService";
import { MapPin, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";

interface LocationAutocompleteProps {
  id?: string;
  value: string;
  onSelect: (location: LocationResult) => void;
  onClear?: () => void;
  onSearchError?: (error: string | null) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
  language?: "en" | "hi";
  /** Show IANA timezone ID (e.g. Asia/Kolkata) instead of today's numeric UTC offset */
  preferIanaLabel?: boolean;
  /** External validation error message */
  errorText?: string | null;
  /** Whether a dropdown item is currently confirmed/selected */
  isSelectionConfirmed?: boolean;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  id,
  value,
  onSelect,
  onClear,
  onSearchError,
  placeholder = "Search any city, town, or village worldwide...",
  label = "Place of Birth",
  required = true,
  className = "",
  language = "en",
  preferIanaLabel = false,
  errorText = null,
  isSelectionConfirmed,
}) => {
  const isHi = language === "hi";
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-listbox`;

  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationResult | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sync external value changes
  useEffect(() => {
    setQuery(value);
    if (!value) {
      setSelectedLocation(null);
    }
  }, [value]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    setActiveIndex(-1);
    setSearchError(null);
    onSearchError?.(null);

    // If user edits text away from the selected item, clear confirmed selection
    if (selectedLocation && newQuery !== selectedLocation.displayName) {
      setSelectedLocation(null);
      onClear?.();
    } else if (!selectedLocation) {
      onClear?.();
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    if (abortRef.current) {
      abortRef.current.abort();
    }

    if (newQuery.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      setWarningMessage(null);
      return;
    }

    setIsOpen(true);
    setIsLoading(true);
    debounceTimer.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch(
          `/api/location/search?q=${encodeURIComponent(newQuery)}&limit=8`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          const msg = isHi
            ? "स्थान खोज सेवा अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें।"
            : "Place search service is currently unavailable. Please try again shortly.";
          setResults([]);
          setSearchError(msg);
          onSearchError?.(msg);
          return;
        }
        const data = await res.json();
        if (data.success === false) {
          const msg = isHi
            ? "स्थान खोजने में समस्या आई। कृपया पुनः प्रयास करें।"
            : data.error || "Could not search places. Please try again.";
          setResults([]);
          setSearchError(msg);
          onSearchError?.(msg);
          return;
        }
        setResults(data.locations || []);
        setWarningMessage(data.warning || null);
        setSearchError(null);
        onSearchError?.(null);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        const msg = isHi
          ? "स्थान खोज सेवा से संपर्क नहीं हो पाया। कृपया इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।"
          : "Could not reach the place search service. Please check your connection and retry.";
        setResults([]);
        setSearchError(msg);
        onSearchError?.(msg);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  const handleSelect = (loc: LocationResult) => {
    setSelectedLocation(loc);
    setQuery(loc.displayName);
    setIsOpen(false);
    setActiveIndex(-1);
    setSearchError(null);
    onSearchError?.(null);
    onSelect(loc);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp") && results.length > 0) {
      setIsOpen(true);
      setActiveIndex(0);
      e.preventDefault();
      return;
    }

    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && activeIndex < results.length) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const confirmed = isSelectionConfirmed !== undefined ? isSelectionConfirmed : Boolean(selectedLocation);
  const effectiveError = errorText || searchError;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-bold uppercase tracking-wider text-[#3B2A1E] mb-1.5 flex flex-wrap items-center justify-between gap-1"
        >
          <span>{label}</span>
          {selectedLocation && confirmed && (
            <span className="text-[10px] font-normal text-[#2A4720] font-mono inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-[#6B8E5A]" />
              {selectedLocation.latitude.toFixed(2)}°, {selectedLocation.longitude.toFixed(2)}° (
              {preferIanaLabel
                ? selectedLocation.timezoneId
                : `UTC ${selectedLocation.timezone >= 0 ? `+${selectedLocation.timezone}` : selectedLocation.timezone}`}
              )
            </span>
          )}
        </label>
      )}

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#6E5545]">
          <MapPin className="h-4 w-4" />
        </div>

        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            isOpen && activeIndex >= 0 && results[activeIndex]
              ? `${listboxId}-opt-${activeIndex}`
              : undefined
          }
          aria-invalid={Boolean(effectiveError)}
          required={required}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length >= 2 && results.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          autoComplete="off"
          className={`w-full rounded-xl border bg-[#FBF3E7] pl-10 pr-10 py-2.5 text-xs sm:text-sm text-[#3B2A1E] focus:outline-none focus:ring-2 transition-all font-medium ${
            effectiveError
              ? "border-red-500 focus:border-red-600 focus:ring-red-200"
              : "border-[#E8D8C3] focus:border-[#7B2D26] focus:ring-[#7B2D26]/20"
          }`}
        />

        {isLoading && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#C1662F]">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        )}
      </div>

      {effectiveError && (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-red-700 flex items-start gap-1">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{effectiveError}</span>
        </p>
      )}

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-[#E8D8C3] bg-[#FFFDF9] p-1 shadow-xl"
        >
          {warningMessage && (
            <div className="m-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-800 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span>{warningMessage}</span>
            </div>
          )}

          {searchError ? (
            <div className="p-3 text-center text-xs text-red-700 font-medium">
              {searchError}
            </div>
          ) : results.length > 0 ? (
            results.map((loc, idx) => {
              const isMatch = selectedLocation?.id === loc.id;
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={loc.id}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isMatch || isHighlighted}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(loc)}
                  className={`flex w-full items-start justify-between rounded-lg p-2.5 text-left text-xs transition-colors focus:outline-none ${
                    isHighlighted || isMatch
                      ? "bg-[#7B2D26] text-white"
                      : "text-[#3B2A1E] hover:bg-[#FBF3E7] hover:text-[#7B2D26]"
                  }`}
                >
                  <div className="flex-1 pr-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 font-bold">
                      <span>{loc.name}</span>
                      {loc.state && (
                        <span className="text-[10px] font-normal opacity-80">({loc.state})</span>
                      )}
                      <span
                        className={`text-[10px] font-semibold ${
                          isHighlighted || isMatch ? "text-[#FFE29A]" : "text-[#C1662F]"
                        }`}
                      >
                        • {loc.country}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] truncate mt-0.5 ${
                        isHighlighted || isMatch ? "text-amber-100" : "text-[#6E5545]"
                      }`}
                    >
                      {loc.displayName}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-mono opacity-85">
                      {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                    </div>
                    <div
                      className={`text-[10px] font-mono ${
                        isHighlighted || isMatch ? "text-[#FFE29A]" : "text-[#C1662F]"
                      }`}
                    >
                      {preferIanaLabel
                        ? loc.timezoneId
                        : `UTC ${loc.timezone >= 0 ? `+${loc.timezone}` : loc.timezone}`}
                    </div>
                  </div>
                </button>
              );
            })
          ) : isLoading ? (
            <div className="p-3 text-center text-xs text-[#6E5545] flex items-center justify-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C1662F]" />
              <span>
                {isHi ? "विश्वभर में स्थान खोजा जा रहा है..." : "Resolving coordinates worldwide..."}
              </span>
            </div>
          ) : query.trim().length >= 2 ? (
            <div className="p-3 text-center text-xs text-[#6E5545]">
              <div className="font-semibold text-[#7B2D26] mb-1">
                {isHi ? "कोई सटीक स्थान नहीं मिला" : "No exact location match found"}
              </div>
              <p className="text-[11px]">
                {isHi
                  ? "कृपया वर्तनी जाँचें या निकटवर्ती जिला / राज्य का नाम लिखें।"
                  : "Please check the spelling or type your district / province name."}
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
