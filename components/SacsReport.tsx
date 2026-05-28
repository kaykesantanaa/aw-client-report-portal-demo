// SACS report page shown in the live on-screen preview.
// Its visual structure mirrors the exported PDF (see lib/pdf.ts drawSacsPage),
// but it is driven entirely by the live `data` prop so it stays dynamic.
// PDF export is generated directly from ReportData in lib/pdf — not from this.

import type { ReportData } from "@/types/report";
import { calculateSacs, formatCurrency } from "@/lib/calculations";

// Palette mirrors the PDF constants exactly so screen and export match.
const NAVY = "#0f2942";
const SLATE = "#475569";
const LIGHT_SLATE = "#94a3b8";
const BORDER = "#e2e8f0";
const NOTE_RULE = "#cbd5e1";
const PANEL_BG = "#f8fafc";
const POSITIVE = "#15803d";
const NEGATIVE = "#b91c1c";
const BLUE = "#2563eb";
const GREEN_FILL = "#f0fdf4";
const RED_FILL = "#fef2f2";
const BLUE_FILL = "#eff6ff";

interface SacsReportProps {
  data: ReportData;
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: 0.3,
          color: NAVY,
        }}
      >
        {title}
      </div>
      <div style={{ height: 1, backgroundColor: BORDER, marginTop: 3 }} />
    </div>
  );
}

function SnapshotCard({
  label,
  value,
  accent,
  fill,
}: {
  label: string;
  value: string;
  accent: string;
  fill: string;
}) {
  return (
    <div
      style={{
        flex: "1 1 0",
        minWidth: 0,
        backgroundColor: fill,
        border: `1px solid ${BORDER}`,
        borderRadius: 6,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ height: 4, backgroundColor: accent }} />
      <div
        style={{
          padding: "10px 12px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          flex: 1,
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 700, color: SLATE }}>
          {label}
        </span>
        <span
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: accent,
            marginTop: "auto",
            textAlign: "right",
            overflowWrap: "anywhere",
          }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div
      style={{
        flex: "0 0 22px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: LIGHT_SLATE,
        fontSize: 16,
        fontWeight: 700,
      }}
    >
      →
    </div>
  );
}

function ValueRow({
  label,
  value,
  color,
  emphasize,
  topRule,
}: {
  label: string;
  value: string;
  color?: string;
  emphasize?: boolean;
  topRule?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: 16,
        flexWrap: "wrap",
        paddingTop: topRule ? 10 : 9,
        paddingBottom: 9,
        borderTop: topRule ? `2px solid ${NAVY}` : "none",
        borderBottom: `1px solid ${BORDER}`,
      }}
    >
      <span
        style={{
          fontSize: emphasize ? 14 : 13.5,
          fontWeight: emphasize ? 700 : 400,
          color: SLATE,
          minWidth: 0,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: emphasize ? 20 : 14,
          fontWeight: 700,
          color: color ?? NAVY,
          marginLeft: "auto",
          textAlign: "right",
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function CalculationNotes({ text }: { text: string }) {
  return (
    <div
      style={{
        display: "flex",
        backgroundColor: PANEL_BG,
        border: `1px solid ${NOTE_RULE}`,
        borderRadius: 6,
        overflow: "hidden",
        marginTop: 24,
      }}
    >
      <div style={{ flex: "none", width: 4, backgroundColor: NAVY }} />
      <div style={{ padding: "12px 14px" }}>
        <div
          style={{ fontSize: 12.5, fontWeight: 800, color: NAVY, marginBottom: 5 }}
        >
          Calculation Notes
        </div>
        <div style={{ fontSize: 12, lineHeight: 1.5, color: SLATE }}>{text}</div>
      </div>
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

      {/* Cash-Flow Snapshot — four connected cards */}
      <SectionTitle title="Cash-Flow Snapshot" />
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          marginBottom: 26,
        }}
      >
        <SnapshotCard
          label="Monthly Inflow"
          value={formatCurrency(sacs.monthlyInflow)}
          accent={POSITIVE}
          fill={GREEN_FILL}
        />
        <Connector />
        <SnapshotCard
          label="Monthly Outflow"
          value={formatCurrency(sacs.monthlyOutflow)}
          accent={NEGATIVE}
          fill={RED_FILL}
        />
        <Connector />
        <SnapshotCard
          label="Monthly Excess"
          value={formatCurrency(excess)}
          accent={NAVY}
          fill={BLUE_FILL}
        />
        <Connector />
        <SnapshotCard
          label="Private Reserve"
          value={formatCurrency(sacs.privateReserveBalance)}
          accent={BLUE}
          fill={BLUE_FILL}
        />
      </div>

      {/* Monthly Cash Flow details */}
      <div style={{ marginBottom: 26 }}>
        <SectionTitle title="Monthly Cash Flow" />
        <ValueRow
          label="Monthly Inflow"
          value={formatCurrency(sacs.monthlyInflow)}
        />
        <ValueRow
          label="Monthly Outflow"
          value={formatCurrency(sacs.monthlyOutflow)}
        />
        <ValueRow
          label="Monthly Excess (Inflow − Outflow)"
          value={formatCurrency(excess)}
          color={excess >= 0 ? POSITIVE : NEGATIVE}
          emphasize
          topRule
        />
      </div>

      {/* Private Reserve details */}
      <div>
        <SectionTitle title="Private Reserve" />
        <ValueRow
          label="Private Reserve Balance"
          value={formatCurrency(sacs.privateReserveBalance)}
        />
        <ValueRow
          label="Private Reserve Target"
          value={formatCurrency(sacs.privateReserveTarget)}
        />
        <ValueRow
          label={reserveSurplus >= 0 ? "Surplus vs. Target" : "Shortfall vs. Target"}
          value={formatCurrency(reserveSurplus)}
          color={reserveSurplus >= 0 ? POSITIVE : NEGATIVE}
          emphasize
          topRule
        />
      </div>

      <CalculationNotes text="How cash flow is calculated: Monthly Excess equals Monthly Inflow minus Monthly Outflow. Private Reserve surplus or shortfall compares the current reserve balance against the target." />
    </div>
  );
}
