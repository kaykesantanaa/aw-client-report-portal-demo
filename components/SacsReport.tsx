// SACS report page — the printable artifact for PDF page 1.
// Styled with INLINE HEX colors (not Tailwind utilities) so html2canvas can
// capture it without choking on Tailwind v4's oklch() colors.

import type { ReportData } from "@/types/report";
import { calculateSacs, formatCurrency } from "@/lib/calculations";

const NAVY = "#0f2942";
const SLATE = "#475569";
const BORDER = "#e2e8f0";
const POSITIVE = "#15803d";
const NEGATIVE = "#b91c1c";
const PANEL_BG = "#f8fafc";

interface SacsReportProps {
  data: ReportData;
}

function StatRow({
  label,
  value,
  color,
  emphasize,
}: {
  label: string;
  value: string;
  color?: string;
  emphasize?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: 16,
        flexWrap: "wrap",
        padding: emphasize ? "12px 14px" : "12px 0",
        marginTop: emphasize ? 6 : 0,
        backgroundColor: emphasize ? PANEL_BG : "transparent",
        borderRadius: emphasize ? 8 : 0,
        borderBottom: emphasize ? "none" : `1px solid ${BORDER}`,
      }}
    >
      <span
        style={{
          fontSize: 14,
          color: SLATE,
          fontWeight: emphasize ? 700 : 500,
          minWidth: 0,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: emphasize ? 22 : 16,
          fontWeight: 700,
          color: color ?? NAVY,
          marginLeft: "auto",
          maxWidth: "100%",
          textAlign: "right",
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </span>
    </div>
  );
}

export default function SacsReport({ data }: SacsReportProps) {
  const { meta, sacs } = data;
  const { excess, reserveSurplus } = calculateSacs(sacs);

  return (
    <div
      id="sacs-report"
      style={{
        width: 760,
        backgroundColor: "#ffffff",
        color: NAVY,
        fontFamily: "Arial, Helvetica, sans-serif",
        padding: 48,
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: `3px solid ${NAVY}`,
          paddingBottom: 16,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            fontSize: 12,
            letterSpacing: 0.5,
            color: SLATE,
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          AW Wealth · Simple Automated Cash Flow System (SACS)
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
          {meta.clientName || "—"}
        </div>
        <div style={{ fontSize: 13, color: SLATE, marginTop: 4 }}>
          {meta.client1Name}
          {meta.client2Name ? ` & ${meta.client2Name}` : ""} · Report Date:{" "}
          {meta.reportDate || "—"}
        </div>
      </div>

      {/* Cash flow */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: 0.3,
            color: NAVY,
            marginBottom: 6,
          }}
        >
          Monthly Cash Flow
        </div>
        <StatRow
          label="Monthly Inflow"
          value={formatCurrency(sacs.monthlyInflow)}
        />
        <StatRow
          label="Monthly Outflow"
          value={formatCurrency(sacs.monthlyOutflow)}
        />
        <StatRow
          label="Monthly Excess (Inflow − Outflow)"
          value={formatCurrency(excess)}
          color={excess >= 0 ? POSITIVE : NEGATIVE}
          emphasize
        />
      </div>

      {/* Private reserve */}
      <div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: 0.3,
            color: NAVY,
            marginBottom: 6,
          }}
        >
          Private Reserve
        </div>
        <StatRow
          label="Private Reserve Balance"
          value={formatCurrency(sacs.privateReserveBalance)}
        />
        <StatRow
          label="Private Reserve Target"
          value={formatCurrency(sacs.privateReserveTarget)}
        />
        <StatRow
          label={reserveSurplus >= 0 ? "Surplus vs. Target" : "Shortfall vs. Target"}
          value={formatCurrency(reserveSurplus)}
          color={reserveSurplus >= 0 ? POSITIVE : NEGATIVE}
          emphasize
        />
      </div>

      {/* Footnote panel */}
      <div
        style={{
          marginTop: 32,
          backgroundColor: PANEL_BG,
          border: `1px solid ${BORDER}`,
          borderRadius: 8,
          padding: 16,
          fontSize: 12,
          color: SLATE,
        }}
      >
        This Simple Automated Cash Flow System (SACS) reflects manually entered
        quarterly figures. Excess cash flow represents funds available after
        covering monthly outflows and is a primary driver of savings capacity.
      </div>
    </div>
  );
}
