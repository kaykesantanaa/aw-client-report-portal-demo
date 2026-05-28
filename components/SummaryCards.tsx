"use client";

// Live calculated totals shown above the form. Pure presentation — every
// number comes from lib/calculations. Tailwind is fine here (not PDF-captured).

import type { ReportData } from "@/types/report";
import { calculateSacs, calculateTcc, formatCurrency } from "@/lib/calculations";

interface SummaryCardsProps {
  data: ReportData;
}

// Accent palette mirrors the report/PDF colors.
const NAVY = "#0f2942";
const GREEN = "#15803d";
const BLUE = "#2563eb";
const RED = "#b91c1c";

function Card({
  label,
  value,
  sub,
  accent,
  valueColor,
  dark = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent: string;
  /** Value text color for light cards; ignored on the dark card (always white). */
  valueColor?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl p-4 pl-5 ${
        dark
          ? "bg-[#0f2942] shadow-md ring-1 ring-[#0f2942]"
          : "border border-slate-300 bg-white shadow-sm"
      }`}
    >
      {/* Left accent bar */}
      <div
        className="absolute inset-y-0 left-0 w-1.5"
        style={{ backgroundColor: accent }}
        aria-hidden
      />
      <div
        className={`text-xs font-semibold uppercase tracking-wide ${
          dark ? "text-slate-100" : "text-slate-800"
        }`}
      >
        {label}
      </div>
      <div
        className="mt-1 text-2xl font-bold tabular-nums"
        style={{ color: dark ? "#ffffff" : valueColor ?? accent }}
      >
        {value}
      </div>
      {sub ? (
        <div
          className={`mt-1 text-xs font-medium ${
            dark ? "text-slate-200" : "text-slate-700"
          }`}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
}

export default function SummaryCards({ data }: SummaryCardsProps) {
  const sacs = calculateSacs(data.sacs);
  const tcc = calculateTcc(data.tcc);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card
        label="Monthly Excess"
        value={formatCurrency(sacs.excess)}
        sub="Inflow − Outflow"
        accent={GREEN}
        // Sign-aware: green when positive/zero, red when negative.
        valueColor={sacs.excess < 0 ? RED : GREEN}
      />
      <Card
        label="Grand Total Net Worth"
        value={formatCurrency(tcc.grandTotalNetWorth)}
        sub="Incl. trust/home"
        accent={BLUE}
        dark
      />
      <Card
        label="Total Retirement"
        value={formatCurrency(
          tcc.client1RetirementTotal + tcc.client2RetirementTotal
        )}
        sub="Client 1 + Client 2"
        accent={BLUE}
        valueColor={NAVY}
      />
      <Card
        label="Total Liabilities"
        value={formatCurrency(tcc.liabilitiesTotal)}
        sub="Not subtracted from net worth"
        accent={RED}
        valueColor={RED}
      />
    </div>
  );
}
