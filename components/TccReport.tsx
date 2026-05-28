// TCC report page shown in the live on-screen preview.
// PDF export is generated directly from ReportData in lib/pdf.
//
// Business rules made visible here:
//  - Trust / Home value is shown separately and is NOT part of the
//    Non-Retirement total (but IS part of Grand Total Net Worth).
//  - Liabilities are shown separately and are NEVER subtracted from net worth.

import type { AccountLine, ReportData } from "@/types/report";
import {
  calculateTcc,
  formatCurrency,
  formatPercent,
} from "@/lib/calculations";

const NAVY = "#0f2942";
const SLATE = "#475569";
const BORDER = "#e2e8f0";
const NEGATIVE = "#b91c1c";
const PANEL_BG = "#f8fafc";
const HEADER_BG = "#0f2942";

interface TccReportProps {
  data: ReportData;
}

function AccountTable({
  title,
  lines,
  total,
}: {
  title: string;
  lines: AccountLine[];
  total: number;
}) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: NAVY,
          marginBottom: 4,
          overflowWrap: "anywhere",
        }}
      >
        {title}
      </div>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          tableLayout: "fixed",
          fontSize: 13,
        }}
      >
        <colgroup>
          <col style={{ width: "58%" }} />
          <col style={{ width: "42%" }} />
        </colgroup>
        <tbody>
          {lines.length === 0 ? (
            <tr>
              <td
                colSpan={2}
                style={{ padding: "8px 0", color: SLATE, fontStyle: "italic" }}
              >
                No accounts entered.
              </td>
            </tr>
          ) : (
            lines.map((line) => (
              <tr key={line.id} style={{ borderBottom: `1px solid ${BORDER}` }}>
                <td
                  style={{
                    padding: "8px 12px 8px 0",
                    color: SLATE,
                    overflowWrap: "anywhere",
                  }}
                >
                  {line.label || "—"}
                </td>
                <td
                  style={{
                    padding: "8px 0",
                    textAlign: "right",
                    fontWeight: 600,
                    color: NAVY,
                    overflowWrap: "anywhere",
                  }}
                >
                  {formatCurrency(line.balance)}
                </td>
              </tr>
            ))
          )}
          <tr>
            <td
              style={{
                padding: "8px 0",
                fontWeight: 800,
                color: NAVY,
                borderTop: `2px solid ${NAVY}`,
                overflowWrap: "anywhere",
              }}
            >
              Subtotal
            </td>
            <td
              style={{
                padding: "8px 0",
                textAlign: "right",
                fontWeight: 800,
                color: NAVY,
                borderTop: `2px solid ${NAVY}`,
                overflowWrap: "anywhere",
              }}
            >
              {formatCurrency(total)}
            </td>
          </tr>
        </tbody>
      </table>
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

      {/* Two-column account layout */}
      <div style={{ display: "flex", gap: 32 }}>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <AccountTable
            title={`${meta.client1Name || "Client 1"} — Retirement`}
            lines={tcc.client1RetirementAccounts}
            total={c.client1RetirementTotal}
          />
          <AccountTable
            title={`${meta.client2Name || "Client 2"} — Retirement`}
            lines={tcc.client2RetirementAccounts}
            total={c.client2RetirementTotal}
          />
        </div>
        <div style={{ flex: "1 1 0", minWidth: 0 }}>
          <AccountTable
            title="Non-Retirement Accounts"
            lines={tcc.nonRetirementAccounts}
            total={c.nonRetirementTotal}
          />

          {/* Trust / Home — shown separately from non-retirement */}
          <div style={{ marginBottom: 22 }}>
            <div
              style={{ fontSize: 14, fontWeight: 800, color: NAVY, marginBottom: 4 }}
            >
              Trust / Primary Home
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 16,
                padding: "8px 0",
                borderTop: `2px solid ${NAVY}`,
                fontSize: 13,
              }}
            >
              <span
                style={{
                  flex: "1 1 auto",
                  minWidth: 0,
                  color: SLATE,
                  overflowWrap: "anywhere",
                }}
              >
                {tcc.trust.propertyAddress || "—"}
              </span>
              <span
                style={{
                  flex: "0 1 auto",
                  maxWidth: "48%",
                  fontWeight: 800,
                  color: NAVY,
                  textAlign: "right",
                  overflowWrap: "anywhere",
                }}
              >
                {formatCurrency(c.trustValue)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grand total net worth */}
      <div
        style={{
          backgroundColor: HEADER_BG,
          color: "#ffffff",
          borderRadius: 8,
          padding: "20px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginTop: 8,
          marginBottom: 22,
          borderLeft: "6px solid #2563eb",
        }}
      >
        <div style={{ flex: "1 1 260px", minWidth: 0 }}>
          <div style={{ fontSize: 13, opacity: 0.85, letterSpacing: 0.3 }}>
            GRAND TOTAL NET WORTH
          </div>
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
            Retirement + Non-Retirement + Trust/Home (liabilities excluded)
          </div>
        </div>
        <div
          style={{
            flex: "0 1 auto",
            maxWidth: "100%",
            marginLeft: "auto",
            fontSize: 30,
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
        <div
          style={{ fontSize: 14, fontWeight: 800, color: NAVY, marginBottom: 4 }}
        >
          Liabilities (shown separately — not subtracted from net worth)
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
            fontSize: 13,
          }}
        >
          <colgroup>
            <col style={{ width: "48%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "34%" }} />
          </colgroup>
          <thead>
            <tr style={{ color: SLATE, textAlign: "left" }}>
              <th style={{ padding: "6px 0", fontWeight: 700 }}>Liability</th>
              <th style={{ padding: "6px 0", fontWeight: 700, textAlign: "right" }}>
                Rate
              </th>
              <th style={{ padding: "6px 0", fontWeight: 700, textAlign: "right" }}>
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            {tcc.liabilities.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  style={{ padding: "8px 0", color: SLATE, fontStyle: "italic" }}
                >
                  No liabilities entered.
                </td>
              </tr>
            ) : (
              tcc.liabilities.map((l) => (
                <tr key={l.id} style={{ borderBottom: `1px solid ${BORDER}` }}>
                  <td
                    style={{
                      padding: "8px 12px 8px 0",
                      color: SLATE,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {l.label || "—"}
                  </td>
                  <td
                    style={{
                      padding: "8px 0",
                      textAlign: "right",
                      color: SLATE,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {formatPercent(l.interestRate)}
                  </td>
                  <td
                    style={{
                      padding: "8px 0",
                      textAlign: "right",
                      fontWeight: 600,
                      color: NEGATIVE,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {formatCurrency(l.balance)}
                  </td>
                </tr>
              ))
            )}
            <tr>
              <td
                style={{
                  padding: "8px 0",
                  fontWeight: 800,
                  color: NAVY,
                  borderTop: `2px solid ${NAVY}`,
                  overflowWrap: "anywhere",
                }}
              >
                Total Liabilities
              </td>
              <td style={{ borderTop: `2px solid ${NAVY}` }} />
              <td
                style={{
                  padding: "8px 0",
                  textAlign: "right",
                  fontWeight: 800,
                  color: NEGATIVE,
                  borderTop: `2px solid ${NAVY}`,
                  overflowWrap: "anywhere",
                }}
              >
                {formatCurrency(c.liabilitiesTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        style={{
          marginTop: 28,
          backgroundColor: PANEL_BG,
          border: `1px solid ${BORDER}`,
          borderRadius: 8,
          padding: 16,
          fontSize: 12,
          color: SLATE,
        }}
      >
        Net worth is presented on a gross-asset basis. Per AW methodology,
        liabilities and the trust/primary home are reported separately:
        liabilities are never netted against assets, and the trust/home value is
        excluded from the non-retirement subtotal while still contributing to
        total net worth.
      </div>
    </div>
  );
}
