"use client";

// Action bar: generate the two-page PDF, reload sample data, and clear.
// PDF work is delegated to lib/pdf; this component only manages button state.

import { useState } from "react";
import { generateReportPdf } from "@/lib/pdf";
import type { ReportData } from "@/types/report";

interface ReportActionsProps {
  data: ReportData;
  onLoadSample: () => void;
  onClear: () => void;
}

export default function ReportActions({
  data,
  onLoadSample,
  onClear,
}: ReportActionsProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    setGenerating(true);
    try {
      const safeName =
        (data.meta.clientName || "AW-Client-Report")
          .replace(/[^a-z0-9]+/gi, "-")
          .replace(/^-+|-+$/g, "") || "AW-Client-Report";
      generateReportPdf(data, `${safeName}-Report.pdf`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Primary action */}
      <button
        type="button"
        onClick={handleDownload}
        disabled={generating}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1b3a5b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2942] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {!generating ? (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 3v12" />
            <path d="m7 11 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
        ) : null}
        {generating ? "Generating PDF…" : "Download PDF Report"}
      </button>

      {/* Secondary action */}
      <button
        type="button"
        onClick={onLoadSample}
        className="rounded-lg border border-[#0f2942] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f2942] transition-colors hover:bg-slate-100"
      >
        Load Sample Data
      </button>

      {/* Tertiary / destructive-light action */}
      <button
        type="button"
        onClick={onClear}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
      >
        Clear
      </button>
      {error ? (
        <span className="text-sm font-medium text-red-600">{error}</span>
      ) : null}
    </div>
  );
}
