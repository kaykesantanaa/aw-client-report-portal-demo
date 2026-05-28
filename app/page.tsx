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
      <header className="border-b border-slate-200 bg-[#0f2942] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-5">
          <h1 className="text-xl font-bold tracking-tight">
            AW Client Report Portal — Demo
          </h1>
          <p className="text-sm text-slate-300">
            Manual quarterly entry → automatic SACS / TCC calculations → report
            preview → downloadable PDF.
          </p>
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Editing surface */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Data Entry
            </h2>
            <ReportForm data={data} onChange={setData} />
          </div>

          {/* Live report previews */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
              Report Preview
            </h2>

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
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0f2942]">
                  Page 1 — SACS
                </div>
                <ReportPreview>
                  <SacsReport data={data} />
                </ReportPreview>
              </div>
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#0f2942]">
                  Page 2 — TCC
                </div>
                <ReportPreview>
                  <TccReport data={data} />
                </ReportPreview>
              </div>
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
 * Wraps a fixed-width report page and scales it down for screen preview only.
 * The PDF capture path temporarily disables this scaling before html2canvas
 * runs, so the printable report still renders at its full 760px width.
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
