"use client";

// AW Client Report Portal — Demo
// Single-page workflow: edit quarterly data on the left, see live calculated
// SACS/TCC report previews on the right, then export a two-page PDF.
//
// State lives here and is mirrored to localStorage for demo persistence.

import { useEffect, useRef, useState } from "react";
import type { ReportData } from "@/types/report";
import { createSampleData } from "@/lib/sample-data";
import ReportForm from "@/components/ReportForm";
import SummaryCards from "@/components/SummaryCards";
import SacsReport from "@/components/SacsReport";
import TccReport from "@/components/TccReport";
import ReportActions from "@/components/ReportActions";

const STORAGE_KEY = "aw-report-portal-demo:v1";
const REPORT_PAGE_WIDTH = 760;

type PreviewMode = "all" | "sacs" | "tcc";

function emptyData(): ReportData {
  return {
    meta: { clientName: "", reportDate: "", client1Name: "", client2Name: "" },
    sacs: {
      monthlyInflow: 0,
      monthlyOutflow: 0,
      privateReserveBalance: 0,
      privateReserveTarget: 0,
    },
    tcc: {
      client1RetirementAccounts: [],
      client2RetirementAccounts: [],
      nonRetirementAccounts: [],
      trust: { propertyAddress: "", value: 0 },
      liabilities: [],
    },
  };
}

export default function Home() {
  // Start from sample data; hydrate from localStorage after mount to avoid
  // SSR/client markup mismatches.
  const [data, setData] = useState<ReportData>(() => createSampleData());
  const [previewMode, setPreviewMode] = useState<PreviewMode>("all");
  const hydrated = useRef(false);

  useEffect(() => {
    // Hydrate from localStorage once, after mount. The server (and first
    // client render) intentionally use sample data; reconciling here avoids an
    // SSR/client markup mismatch. This is an external-store read, so the
    // synchronous setState is intentional.
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setData(JSON.parse(saved) as ReportData);
    } catch {
      // Ignore corrupt/unavailable storage — fall back to sample data.
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Persistence is best-effort in the demo.
    }
  }, [data]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top bar */}
      <header className="border-b border-[#1b3a5b] bg-gradient-to-r from-[#0b1f33] to-[#163a5f] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {/* Monogram mark */}
            <div className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white/10 text-sm font-bold tracking-tight text-white ring-1 ring-white/15">
              AW
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                AW Client Report Portal{" "}
                <span className="font-medium text-slate-300">— Demo</span>
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Manual quarterly entry → automatic SACS / TCC calculations →
                report preview → downloadable PDF.
              </p>
            </div>
          </div>
          <span className="inline-flex flex-none items-center gap-1.5 self-start rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-white/15 sm:self-center">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
            2-hour technical assessment demo
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        {/* Live totals */}
        <div className="mb-6">
          <SummaryCards data={data} />
        </div>

        {/* Actions */}
        <div className="mb-6">
          <ReportActions
            data={data}
            onLoadSample={() => setData(createSampleData())}
            onClear={() => setData(emptyData())}
          />
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            previewMode === "all"
              ? "lg:grid-cols-2"
              : "lg:grid-cols-[1fr_1.7fr]"
          }`}
        >
          {/* Editing surface */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Data Entry
            </h2>
            <ReportForm data={data} onChange={setData} mode={previewMode} />
          </div>

          {/* Live report previews */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Report Preview
              </h2>
              <PreviewModeSelector mode={previewMode} onChange={setPreviewMode} />
            </div>

            {/* Business-rule reminder (on-screen; also printed in each report) */}
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <span className="font-semibold">How totals are treated:</span>{" "}
              Trust / Primary Home is excluded from the Non-Retirement total but{" "}
              <span className="font-semibold">included</span> in Grand Total Net
              Worth. Liabilities are shown separately and are{" "}
              <span className="font-semibold">never subtracted</span> from net
              worth.
            </div>

            <div className="space-y-6">
              {previewMode !== "tcc" ? (
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0f2942]">
                    Page 1 — SACS
                  </div>
                  <ReportPreview>
                    <SacsReport data={data} />
                  </ReportPreview>
                </div>
              ) : null}
              {previewMode !== "sacs" ? (
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0f2942]">
                    Page 2 — TCC
                  </div>
                  <ReportPreview>
                    <TccReport data={data} />
                  </ReportPreview>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <footer className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-400">
          Demo only · Fictional sample data · No data leaves your browser.
        </footer>
      </main>
    </div>
  );
}

/**
 * Small segmented control to switch which report(s) the preview shows.
 * Purely a screen-only view setting — it does not touch the data or the PDF.
 */
function PreviewModeSelector({
  mode,
  onChange,
}: {
  mode: PreviewMode;
  onChange: (mode: PreviewMode) => void;
}) {
  const options: { value: PreviewMode; label: string }[] = [
    { value: "all", label: "All" },
    { value: "sacs", label: "SACS" },
    { value: "tcc", label: "TCC" },
  ];

  return (
    <div
      role="group"
      aria-label="Report preview mode"
      className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold shadow-sm"
    >
      {options.map((option) => {
        const active = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              active
                ? "bg-[#0f2942] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Wraps a fixed-width report page and scales it down for screen preview only.
 * PDF generation is now drawn directly from ReportData, so this screen-only
 * scaling does not affect the exported document.
 */
function ReportPreview({ children }: { children: React.ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({ scale: 1, height: 0 });

  useEffect(() => {
    function updatePreviewSize() {
      const frame = frameRef.current;
      const page = pageRef.current;
      if (!frame || !page) return;

      const availableWidth = frame.clientWidth;
      if (!availableWidth) return;

      const scale = Math.min(1, availableWidth / REPORT_PAGE_WIDTH);
      const height = Math.ceil(page.offsetHeight * scale);
      const roundedScale = Number(scale.toFixed(4));

      setMetrics((current) =>
        current.scale === roundedScale && current.height === height
          ? current
          : { scale: roundedScale, height }
      );
    }

    updatePreviewSize();

    const resizeObserver = new ResizeObserver(updatePreviewSize);
    if (frameRef.current) resizeObserver.observe(frameRef.current);
    if (pageRef.current) resizeObserver.observe(pageRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div
      ref={frameRef}
      className="report-preview-frame overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm"
    >
      <div
        className="report-preview-sizer mx-auto"
        style={{
          width: REPORT_PAGE_WIDTH * metrics.scale,
          height: metrics.height || "auto",
        }}
      >
        <div
          ref={pageRef}
          className="report-preview-page"
          style={{
            width: REPORT_PAGE_WIDTH,
            transform: `scale(${metrics.scale})`,
            transformOrigin: "top left",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
