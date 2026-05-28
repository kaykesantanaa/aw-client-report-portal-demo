// Direct, selectable-text PDF generation via jsPDF.
//
// This file intentionally does not capture the on-screen preview. The preview
// can stay responsive while the PDF is drawn from ReportData and the shared
// calculation helpers.

import { jsPDF } from "jspdf";
import {
  calculateSacs,
  calculateTcc,
  formatCurrency,
  formatPercent,
} from "@/lib/calculations";
import type { AccountLine, LiabilityLine, ReportData } from "@/types/report";

type Rgb = [number, number, number];
type FontStyle = "normal" | "bold";

const PAGE_WIDTH = 210;
const MARGIN = 16;
const RIGHT = PAGE_WIDTH - MARGIN;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const NAVY: Rgb = [15, 41, 66];
const SLATE: Rgb = [71, 85, 105];
const LIGHT_SLATE: Rgb = [148, 163, 184];
const BORDER: Rgb = [226, 232, 240];
const PANEL_BG: Rgb = [248, 250, 252];
const NOTE_RULE: Rgb = [203, 213, 225];
const WHITE: Rgb = [255, 255, 255];
const WHITE_MUTED: Rgb = [226, 232, 240];
const POSITIVE: Rgb = [21, 128, 61];
const NEGATIVE: Rgb = [185, 28, 28];
const BLUE: Rgb = [37, 99, 235];
const GREEN_FILL: Rgb = [240, 253, 244];
const RED_FILL: Rgb = [254, 242, 242];
const BLUE_FILL: Rgb = [239, 246, 255];

function setTextColor(doc: jsPDF, color: Rgb): void {
  doc.setTextColor(color[0], color[1], color[2]);
}

function setDrawColor(doc: jsPDF, color: Rgb): void {
  doc.setDrawColor(color[0], color[1], color[2]);
}

function setFillColor(doc: jsPDF, color: Rgb): void {
  doc.setFillColor(color[0], color[1], color[2]);
}

function setFont(
  doc: jsPDF,
  style: FontStyle,
  size: number,
  color: Rgb = NAVY
): void {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  setTextColor(doc, color);
}

function safeText(value: string | undefined): string {
  return value?.trim() || "-";
}

function clientNames(data: ReportData): string {
  const names = [data.meta.client1Name, data.meta.client2Name]
    .map((name) => name.trim())
    .filter(Boolean);
  return names.length ? names.join(" + ") : "-";
}

function wrapText(doc: jsPDF, text: string, maxWidth: number): string[] {
  return doc.splitTextToSize(text, maxWidth) as string[];
}

function fitFontSize(
  doc: jsPDF,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number
): number {
  for (let size = startSize; size >= minSize; size -= 0.5) {
    doc.setFontSize(size);
    if (doc.getTextWidth(text) <= maxWidth) return size;
  }
  return minSize;
}

function drawWrappedLines(
  doc: jsPDF,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  align: "left" | "right" = "left"
): void {
  lines.forEach((line, index) => {
    doc.text(line, x, y + index * lineHeight, { align });
  });
}

function drawHeader(doc: jsPDF, data: ReportData, title: string): number {
  let y = 18;

  setFont(doc, "bold", 10, SLATE);
  doc.text(title, MARGIN, y);

  y += 6;
  setDrawColor(doc, NAVY);
  doc.setLineWidth(0.8);
  doc.line(MARGIN, y, RIGHT, y);

  y += 10;
  setFont(doc, "bold", 21, NAVY);
  const clientNameLines = wrapText(doc, safeText(data.meta.clientName), CONTENT_WIDTH);
  drawWrappedLines(doc, clientNameLines, MARGIN, y, 7.5);
  y += clientNameLines.length * 7.5 + 2;

  setFont(doc, "normal", 10, SLATE);
  const details = `${clientNames(data)} | Report Date: ${safeText(
    data.meta.reportDate
  )}`;
  const detailLines = wrapText(doc, details, CONTENT_WIDTH);
  drawWrappedLines(doc, detailLines, MARGIN, y, 4.3);

  return y + detailLines.length * 4.3 + 8;
}

function drawSectionTitle(
  doc: jsPDF,
  title: string,
  y: number,
  color: Rgb = NAVY,
  lineColor: Rgb = BORDER
): number {
  setFont(doc, "bold", 11, color);
  doc.text(title.toUpperCase(), MARGIN, y);
  setDrawColor(doc, lineColor);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y + 2.5, RIGHT, y + 2.5);
  return y + 6.5;
}

function drawValueRow(
  doc: jsPDF,
  y: number,
  label: string,
  value: string,
  options: {
    emphasize?: boolean;
    valueColor?: Rgb;
    topRule?: boolean;
  } = {}
): number {
  const valueWidth = options.emphasize ? 66 : 56;
  const gap = 8;
  const labelWidth = CONTENT_WIDTH - valueWidth - gap;
  const labelSize = options.emphasize ? 10.5 : 10;
  const valueSize = options.emphasize ? 13 : 10.5;
  const labelLineHeight = options.emphasize ? 4.5 : 4.15;

  if (options.topRule) {
    setDrawColor(doc, NAVY);
    doc.setLineWidth(0.4);
    doc.line(MARGIN, y, RIGHT, y);
    y += 1.5;
  }

  setFont(doc, options.emphasize ? "bold" : "normal", labelSize, SLATE);
  const labelLines = wrapText(doc, label, labelWidth);
  const rowHeight = Math.max(6.8, labelLines.length * labelLineHeight + 2.4);
  drawWrappedLines(doc, labelLines, MARGIN, y + 4.6, labelLineHeight);

  setFont(doc, "bold", valueSize, options.valueColor ?? NAVY);
  const fittedSize = fitFontSize(doc, value, valueWidth, valueSize, 7);
  doc.setFontSize(fittedSize);
  doc.text(value, RIGHT, y + 4.6, { align: "right" });

  setDrawColor(doc, BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, y + rowHeight, RIGHT, y + rowHeight);

  return y + rowHeight;
}

function drawNote(
  doc: jsPDF,
  y: number,
  title: string,
  text: string,
  accent: Rgb = NAVY
): number {
  const padding = 5.5;
  const titleHeight = 4.2;
  const gap = 2.6;
  const fontSize = 9;
  const lineHeight = 4.4;
  // Measure wrapping at the same font the body is rendered with, so a line can
  // never come out wider than the box (no horizontal clipping).
  setFont(doc, "normal", fontSize, SLATE);
  const lines = wrapText(doc, text, CONTENT_WIDTH - padding * 2 - 3);
  const height =
    padding * 2 + titleHeight + gap + lines.length * lineHeight;

  setFillColor(doc, PANEL_BG);
  setDrawColor(doc, NOTE_RULE);
  doc.setLineWidth(0.25);
  doc.rect(MARGIN, y, CONTENT_WIDTH, height, "FD");

  setFillColor(doc, accent);
  doc.rect(MARGIN, y, 1.4, height, "F");

  setFont(doc, "bold", 9, NAVY);
  doc.text(title, MARGIN + padding + 1.5, y + padding + 3);

  setFont(doc, "normal", fontSize, SLATE);
  drawWrappedLines(
    doc,
    lines,
    MARGIN + padding + 1.5,
    y + padding + titleHeight + gap + 2.6,
    lineHeight
  );

  return y + height;
}

function drawArrow(doc: jsPDF, x1: number, y: number, x2: number): void {
  const headSize = 1.7;

  setDrawColor(doc, LIGHT_SLATE);
  doc.setLineWidth(0.35);
  doc.line(x1, y, x2 - headSize, y);

  setFillColor(doc, LIGHT_SLATE);
  doc.triangle(
    x2,
    y,
    x2 - headSize,
    y - headSize * 0.85,
    x2 - headSize,
    y + headSize * 0.85,
    "F"
  );
}

function drawFlowCard(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  label: string,
  value: string,
  accent: Rgb,
  fill: Rgb
): void {
  setFillColor(doc, fill);
  setDrawColor(doc, BORDER);
  doc.setLineWidth(0.25);
  doc.rect(x, y, width, height, "FD");

  setFillColor(doc, accent);
  doc.rect(x, y, width, 2.4, "F");

  setFont(doc, "bold", 8.2, SLATE);
  const labelLines = wrapText(doc, label, width - 8);
  drawWrappedLines(doc, labelLines, x + 4, y + 8.2, 3.5);

  setFont(doc, "bold", 11.5, accent);
  const fittedSize = fitFontSize(doc, value, width - 8, 11.5, 7);
  doc.setFontSize(fittedSize);
  doc.text(value, x + width - 4, y + height - 5.8, { align: "right" });
}

function drawSacsFlow(
  doc: jsPDF,
  y: number,
  data: ReportData,
  excess: number
): number {
  y = drawSectionTitle(doc, "Cash-Flow Snapshot", y);

  const cardHeight = 27;
  const arrowGap = 8;
  const cardWidth = (CONTENT_WIDTH - arrowGap * 3) / 4;
  const cards = [
    {
      label: "Monthly Inflow",
      value: formatCurrency(data.sacs.monthlyInflow),
      accent: POSITIVE,
      fill: GREEN_FILL,
    },
    {
      label: "Monthly Outflow",
      value: formatCurrency(data.sacs.monthlyOutflow),
      accent: NEGATIVE,
      fill: RED_FILL,
    },
    {
      label: "Monthly Excess",
      value: formatCurrency(excess),
      accent: NAVY,
      fill: BLUE_FILL,
    },
    {
      label: "Private Reserve",
      value: formatCurrency(data.sacs.privateReserveBalance),
      accent: BLUE,
      fill: BLUE_FILL,
    },
  ];

  cards.forEach((card, index) => {
    const x = MARGIN + index * (cardWidth + arrowGap);
    drawFlowCard(
      doc,
      x,
      y,
      cardWidth,
      cardHeight,
      card.label,
      card.value,
      card.accent,
      card.fill
    );

    if (index < cards.length - 1) {
      drawArrow(
        doc,
        x + cardWidth + 1.1,
        y + cardHeight / 2,
        x + cardWidth + arrowGap - 1.1
      );
    }
  });

  return y + cardHeight + 10;
}

function drawAccountSection(
  doc: jsPDF,
  y: number,
  title: string,
  lines: AccountLine[],
  total: number
): number {
  y = drawSectionTitle(doc, title, y);

  if (lines.length === 0) {
    y = drawValueRow(doc, y, "No accounts entered.", "", { valueColor: SLATE });
  } else {
    lines.forEach((line) => {
      y = drawValueRow(doc, y, safeText(line.label), formatCurrency(line.balance));
    });
  }

  return drawValueRow(doc, y, "Subtotal", formatCurrency(total), {
    emphasize: true,
    topRule: true,
  });
}

function drawTrustSection(
  doc: jsPDF,
  y: number,
  propertyAddress: string,
  value: number
): number {
  y = drawSectionTitle(doc, "Trust / Primary Home", y);
  return drawValueRow(doc, y, safeText(propertyAddress), formatCurrency(value), {
    emphasize: true,
    topRule: true,
  });
}

function drawGrandTotalBanner(doc: jsPDF, y: number, amount: string): number {
  const height = 27;
  const padding = 6.5;
  const valueWidth = 84;

  setFillColor(doc, NAVY);
  doc.rect(MARGIN, y, CONTENT_WIDTH, height, "F");
  setFillColor(doc, BLUE);
  doc.rect(MARGIN, y, 3, height, "F");

  setFont(doc, "bold", 10.8, WHITE);
  doc.text("GRAND TOTAL NET WORTH", MARGIN + padding + 2, y + 9);

  setFont(doc, "normal", 8.1, WHITE_MUTED);
  doc.text("Retirement + Non-Retirement + Trust/Home", MARGIN + padding + 2, y + 14.3);
  doc.text("Liabilities excluded", MARGIN + padding + 2, y + 18.4);

  setFont(doc, "bold", 21.5, WHITE);
  const fittedSize = fitFontSize(doc, amount, valueWidth, 21.5, 11);
  doc.setFontSize(fittedSize);
  doc.text(amount, RIGHT - padding, y + 16.2, { align: "right" });

  return y + height;
}

function drawLiabilitySection(
  doc: jsPDF,
  y: number,
  lines: LiabilityLine[],
  total: number
): number {
  y = drawSectionTitle(
    doc,
    "Liabilities shown separately - not subtracted",
    y,
    NEGATIVE,
    [254, 202, 202]
  );

  const rateX = RIGHT - 50;
  const balanceX = RIGHT;
  const labelWidth = CONTENT_WIDTH - 76;

  setFont(doc, "bold", 9, LIGHT_SLATE);
  doc.text("Liability", MARGIN, y);
  doc.text("Rate", rateX, y, { align: "right" });
  doc.text("Balance", balanceX, y, { align: "right" });
  y += 4;

  setDrawColor(doc, BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, y, RIGHT, y);

  if (lines.length === 0) {
    y = drawLiabilityRow(doc, y, "No liabilities entered.", "", "", labelWidth);
  } else {
    lines.forEach((line) => {
      y = drawLiabilityRow(
        doc,
        y,
        safeText(line.label),
        formatPercent(line.interestRate),
        formatCurrency(line.balance),
        labelWidth
      );
    });
  }

  setDrawColor(doc, NEGATIVE);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, y, RIGHT, y);
  y += 1.5;

  return drawLiabilityRow(
    doc,
    y,
    "Total Liabilities",
    "",
    formatCurrency(total),
    labelWidth,
    true
  );
}

function drawLiabilityRow(
  doc: jsPDF,
  y: number,
  label: string,
  rate: string,
  balance: string,
  labelWidth: number,
  emphasize = false
): number {
  const rateX = RIGHT - 50;
  const balanceX = RIGHT;
  const balanceWidth = 42;
  const lineHeight = emphasize ? 4.5 : 4.15;

  setFont(doc, emphasize ? "bold" : "normal", emphasize ? 10.5 : 10, SLATE);
  const labelLines = wrapText(doc, label, labelWidth);
  const rowHeight = Math.max(6.8, labelLines.length * lineHeight + 2.4);
  drawWrappedLines(doc, labelLines, MARGIN, y + 4.6, lineHeight);

  setFont(doc, emphasize ? "bold" : "normal", 10, SLATE);
  if (rate) doc.text(rate, rateX, y + 4.6, { align: "right" });

  setFont(doc, "bold", emphasize ? 10.5 : 10, NEGATIVE);
  if (balance) {
    const fittedSize = fitFontSize(doc, balance, balanceWidth, emphasize ? 10.5 : 10, 7);
    doc.setFontSize(fittedSize);
    doc.text(balance, balanceX, y + 4.6, { align: "right" });
  }

  setDrawColor(doc, BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, y + rowHeight, RIGHT, y + rowHeight);

  return y + rowHeight;
}

function drawSacsPage(doc: jsPDF, data: ReportData): void {
  const c = calculateSacs(data.sacs);
  let y = drawHeader(
    doc,
    data,
    "AW Wealth · Simple Automated Cash Flow System (SACS)"
  );

  y = drawSacsFlow(doc, y, data, c.excess);

  y = drawSectionTitle(doc, "Monthly Cash Flow", y);
  y = drawValueRow(doc, y, "Monthly Inflow", formatCurrency(data.sacs.monthlyInflow));
  y = drawValueRow(
    doc,
    y,
    "Monthly Outflow",
    formatCurrency(data.sacs.monthlyOutflow)
  );
  y = drawValueRow(
    doc,
    y,
    "Monthly Excess (Inflow - Outflow)",
    formatCurrency(c.excess),
    {
      emphasize: true,
      valueColor: c.excess >= 0 ? POSITIVE : NEGATIVE,
      topRule: true,
    }
  );

  y += 10;
  y = drawSectionTitle(doc, "Private Reserve", y);
  y = drawValueRow(
    doc,
    y,
    "Private Reserve Balance",
    formatCurrency(data.sacs.privateReserveBalance)
  );
  y = drawValueRow(
    doc,
    y,
    "Private Reserve Target",
    formatCurrency(data.sacs.privateReserveTarget)
  );
  y = drawValueRow(
    doc,
    y,
    c.reserveSurplus >= 0 ? "Surplus vs. Target" : "Shortfall vs. Target",
    formatCurrency(c.reserveSurplus),
    {
      emphasize: true,
      valueColor: c.reserveSurplus >= 0 ? POSITIVE : NEGATIVE,
      topRule: true,
    }
  );

  y += 12;
  drawNote(
    doc,
    y,
    "Calculation Notes",
    "How cash flow is calculated: Monthly Excess equals Monthly Inflow minus Monthly Outflow. Private Reserve surplus or shortfall compares the current reserve balance against the target.",
    NAVY
  );
}

function drawTccPage(doc: jsPDF, data: ReportData): void {
  const c = calculateTcc(data.tcc);
  let y = drawHeader(doc, data, "AW Wealth · Total Client Chart (TCC)");

  y = drawAccountSection(
    doc,
    y,
    `${safeText(data.meta.client1Name)} - Retirement`,
    data.tcc.client1RetirementAccounts,
    c.client1RetirementTotal
  );

  y += 5;
  y = drawAccountSection(
    doc,
    y,
    `${safeText(data.meta.client2Name)} - Retirement`,
    data.tcc.client2RetirementAccounts,
    c.client2RetirementTotal
  );

  y += 5;
  y = drawAccountSection(
    doc,
    y,
    "Non-Retirement Accounts",
    data.tcc.nonRetirementAccounts,
    c.nonRetirementTotal
  );

  y += 5;
  y = drawTrustSection(doc, y, data.tcc.trust.propertyAddress, c.trustValue);

  y += 8;
  y = drawGrandTotalBanner(doc, y, formatCurrency(c.grandTotalNetWorth));

  y += 8;
  y = drawLiabilitySection(doc, y, data.tcc.liabilities, c.liabilitiesTotal);

  y += 9;
  drawNote(
    doc,
    y,
    "Calculation Notes",
    "How totals are treated: Trust / Primary Home is excluded from the Non-Retirement total but included in Grand Total Net Worth. Liabilities are shown separately and are never subtracted from net worth.",
    NAVY
  );
}

/**
 * Generate and download a two-page report PDF. Page 1 is SACS; page 2 is TCC.
 */
export function generateReportPdf(data: ReportData, fileName: string): void {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  doc.setProperties({
    title: "AW Client Report",
    subject: "SACS and TCC report",
    creator: "AW Client Report Portal Demo",
  });

  drawSacsPage(doc, data);
  doc.addPage();
  drawTccPage(doc, data);
  doc.save(fileName);
}
