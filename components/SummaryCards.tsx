"use client";

// Live calculated totals shown above the form. Pure presentation — every
// number comes from lib/calculations. Tailwind is fine here (not PDF-captured).

import type { ReportData } from "@/types/report";
import { calculateSacs, calculateTcc, formatCurrency } from "@/lib/calculations";

interface SummaryCardsProps {
  data: ReportData;
}

function Card({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "neutral" | "positive" | "negative" | "accent";
}) {
  const toneClasses: Record<string, string> = {
    neutral: "text-slate-900",
    positive: "text-green-700",
    negative: "text-red-700",
    accent: "text-white",
  };
  const cardBg =
    tone === "accent"
      ? "border-[#0f2942] bg-[#0f2942] shadow-md shadow-slate-300/60"
      : "bg-white border-slate-200";
  const labelColor = tone === "accent" ? "text-white/80" : "text-slate-500";
  const subColor = tone === "accent" ? "text-white/70" : "text-slate-400";

  return (
    <div className={`rounded-xl border ${cardBg} p-4 shadow-sm`}>
      <div className={`text-xs font-semibold uppercase tracking-wide ${labelColor}`}>
        {label}
      </div>
      <div className={`mt-1 text-2xl font-bold tabular-nums ${toneClasses[tone]}`}>
        {value}
      </div>
      {sub ? <div className={`mt-0.5 text-xs ${subColor}`}>{sub}</div> : null}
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
        tone={sacs.excess >= 0 ? "positive" : "negative"}
      />
      <Card
        label="Grand Total Net Worth"
        value={formatCurrency(tcc.grandTotalNetWorth)}
        sub="Incl. trust/home"
        tone="accent"
      />
      <Card
        label="Total Retirement"
        value={formatCurrency(
          tcc.client1RetirementTotal + tcc.client2RetirementTotal
        )}
        sub="Client 1 + Client 2"
      />
      <Card
        label="Total Liabilities"
        value={formatCurrency(tcc.liabilitiesTotal)}
        sub="Not subtracted from net worth"
        tone={tcc.liabilitiesTotal > 0 ? "negative" : "neutral"}
      />
    </div>
  );
}
