"use client";

// Action bar: generate the two-page PDF, reload sample data, and clear.
// PDF work is delegated to lib/pdf; this component only manages button state.

import { useState } from "react";
import { generateReportPdf } from "@/lib/pdf";
import type { ReportData } from "@/types/report";

const PDF_CAPTURE_CLASS = "report-pdf-capture";

interface ReportActionsProps {
  data: ReportData;
  onLoadSample: () => void;
  onClear: () => void;
}

function waitForLayoutFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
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
      document.documentElement.classList.add(PDF_CAPTURE_CLASS);
      await waitForLayoutFrame();
      await generateReportPdf(
        [{ elementId: "sacs-report" }, { elementId: "tcc-report" }],
        `${safeName}-Report.pdf`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF generation failed.");
    } finally {
      document.documentElement.classList.remove(PDF_CAPTURE_CLASS);
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleDownload}
        disabled={generating}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1b3a5b] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {generating ? "Generating PDF…" : "Download PDF Report"}
      </button>
      <button
        type="button"
        onClick={onLoadSample}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        Load Sample Data
      </button>
      <button
        type="button"
        onClick={onClear}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        Clear
      </button>
      {error ? (
        <span className="text-sm font-medium text-red-600">{error}</span>
      ) : null}
    </div>
  );
}
