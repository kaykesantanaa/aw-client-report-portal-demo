// TCC report page shown in the live on-screen preview.
// Its visual structure mirrors the exported PDF (see lib/pdf.ts drawTccPage),
// but it is driven entirely by the live `data` prop so it stays dynamic.
//
// Business rules made visible here:
//  - Trust / Home value is shown separately and is NOT part of the
//    Non-Retirement total (but IS part of Grand Total Net Worth).
//  - Liabilities are shown separately and are NEVER subtracted from net worth.

import type { AccountLine, LiabilityLine, ReportData } from "@/types/report";
import {
  calculateTcc,
  formatCurrency,
  formatPercent,
} from "@/lib/calculations";

// Palette mirrors the PDF constants exactly so screen and export match.
const NAVY = "#0f2942";
const SLATE = "#475569";
const LIGHT_SLATE = "#94a3b8";
const BORDER = "#e2e8f0";
const NOTE_RULE = "#cbd5e1";
const PANEL_BG = "#f8fafc";
const NEGATIVE = "#b91c1c";
const NEGATIVE_RULE = "#fecaca";
const BLUE = "#2563eb";

interface TccReportProps {
  data: ReportData;
}

function SectionTitle({
  title,
  color = NAVY,
  lineColor = BORDER,
}: {
  title: string;
  color?: string;
  lineColor?: string;
}) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: 0.3,
          color,
        }}
      >
        {title}
      </div>
      <div style={{ height: 1, backgroundColor: lineColor, marginTop: 3 }} />
    </div>
  );
}

function ValueRow({
  label,
  value,
  valueColor = NAVY,
  emphasize,
  topRule,
}: {
  label: string;
  value: string;
  valueColor?: string;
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
        paddingTop: topRule ? 9 : 8,
        paddingBottom: 8,
        borderTop: topRule ? `2px solid ${NAVY}` : "none",
        borderBottom: `1px solid ${BORDER}`,
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: emphasize ? 800 : 400,
          color: emphasize ? NAVY : SLATE,
          minWidth: 0,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: emphasize ? 15 : 13,
          fontWeight: emphasize ? 800 : 600,
          color: valueColor,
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

function AccountSection({
  title,
  lines,
  total,
}: {
  title: string;
  lines: AccountLine[];
  total: number;
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      <SectionTitle title={title} />
      {lines.length === 0 ? (
        <ValueRow label="No accounts entered." value="" valueColor={SLATE} />
      ) : (
        lines.map((line) => (
          <ValueRow
            key={line.id}
            label={line.label || "—"}
            value={formatCurrency(line.balance)}
          />
        ))
      )}
      <ValueRow label="Subtotal" value={formatCurrency(total)} emphasize topRule />
    </div>
  );
}

function LiabilityRow({
  label,
  rate,
  balance,
  emphasize,
  topRule,
}: {
  label: string;
  rate: string;
  balance: string;
  emphasize?: boolean;
  topRule?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        paddingTop: topRule ? 9 : 8,
        paddingBottom: 8,
        borderTop: topRule ? `2px solid ${NEGATIVE}` : "none",
        borderBottom: `1px solid ${BORDER}`,
      }}
    >
      <span
        style={{
          flex: "1 1 auto",
          minWidth: 0,
          fontSize: 13,
          fontWeight: emphasize ? 800 : 400,
          color: emphasize ? NAVY : SLATE,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </span>
      <span
        style={{
          flex: "0 0 70px",
          textAlign: "right",
          fontSize: 13,
          color: SLATE,
        }}
      >
        {rate}
      </span>
      <span
        style={{
          flex: "0 0 110px",
          textAlign: "right",
          fontSize: emphasize ? 15 : 13,
          fontWeight: emphasize ? 800 : 600,
          color: NEGATIVE,
          overflowWrap: "anywhere",
        }}
      >
        {balance}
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

export default function TccReport({ data }: TccReportProps) {
  const { meta, tcc } = data;
  const c = calculateTcc(tcc);

  return (
    <div
      id="tcc-report"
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
          marginBottom: 24,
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
          AW Wealth · Total Client Chart (TCC)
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

      {/* Asset accounts — stacked, matching the PDF order */}
      <AccountSection
        title={`${meta.client1Name || "Client 1"} — Retirement`}
        lines={tcc.client1RetirementAccounts}
        total={c.client1RetirementTotal}
      />
      <AccountSection
        title={`${meta.client2Name || "Client 2"} — Retirement`}
        lines={tcc.client2RetirementAccounts}
        total={c.client2RetirementTotal}
      />
      <AccountSection
        title="Non-Retirement Accounts"
        lines={tcc.nonRetirementAccounts}
        total={c.nonRetirementTotal}
      />

      {/* Trust / Primary Home — shown separately from non-retirement */}
      <div style={{ marginBottom: 18 }}>
        <SectionTitle title="Trust / Primary Home" />
        <ValueRow
          label={tcc.trust.propertyAddress || "—"}
          value={formatCurrency(c.trustValue)}
          emphasize
          topRule
        />
      </div>

      {/* Grand Total Net Worth — high-contrast navy block */}
      <div
        style={{
          backgroundColor: NAVY,
          color: "#ffffff",
          borderRadius: 6,
          borderLeft: `6px solid ${BLUE}`,
          padding: "16px 22px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 22,
        }}
      >
        <div style={{ flex: "1 1 240px", minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.3 }}>
            GRAND TOTAL NET WORTH
          </div>
          <div style={{ fontSize: 11, opacity: 0.82, marginTop: 3 }}>
            Retirement + Non-Retirement + Trust/Home
          </div>
          <div style={{ fontSize: 11, opacity: 0.82, marginTop: 1 }}>
            Liabilities excluded
          </div>
        </div>
        <div
          style={{
            flex: "0 1 auto",
            marginLeft: "auto",
            fontSize: 28,
            fontWeight: 800,
            lineHeight: 1.05,
            textAlign: "right",
            overflowWrap: "anywhere",
          }}
        >
          {formatCurrency(c.grandTotalNetWorth)}
        </div>
      </div>

      {/* Liabilities — separate, never subtracted */}
      <div>
        <SectionTitle
          title="Liabilities shown separately — not subtracted"
          color={NEGATIVE}
          lineColor={NEGATIVE_RULE}
        />
        <div
          style={{
            display: "flex",
            gap: 12,
            paddingBottom: 4,
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
          <span
            style={{ flex: "1 1 auto", fontSize: 11, fontWeight: 700, color: LIGHT_SLATE }}
          >
            Liability
          </span>
          <span
            style={{
              flex: "0 0 70px",
              textAlign: "right",
              fontSize: 11,
              fontWeight: 700,
              color: LIGHT_SLATE,
            }}
          >
            Rate
          </span>
          <span
            style={{
              flex: "0 0 110px",
              textAlign: "right",
              fontSize: 11,
              fontWeight: 700,
              color: LIGHT_SLATE,
            }}
          >
            Balance
          </span>
        </div>
        {tcc.liabilities.length === 0 ? (
          <LiabilityRow label="No liabilities entered." rate="" balance="" />
        ) : (
          tcc.liabilities.map((l: LiabilityLine) => (
            <LiabilityRow
              key={l.id}
              label={l.label || "—"}
              rate={formatPercent(l.interestRate)}
              balance={formatCurrency(l.balance)}
            />
          ))
        )}
        <LiabilityRow
          label="Total Liabilities"
          rate=""
          balance={formatCurrency(c.liabilitiesTotal)}
          emphasize
          topRule
        />
      </div>

      <CalculationNotes text="How totals are treated: Trust / Primary Home is excluded from the Non-Retirement total but included in Grand Total Net Worth. Liabilities are shown separately and are never subtracted from net worth." />
    </div>
  );
}
