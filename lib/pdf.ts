// Client-side PDF generation via html2canvas + jsPDF.
//
// The two report containers (SacsReport / TccReport) are rendered with plain
// inline hex-color styles specifically so html2canvas can capture them — it
// cannot parse the oklch() colors Tailwind v4 emits.
//
// We snapshot each container to a canvas, then place each on its own A4 page,
// scaled to fit the page width while preserving aspect ratio.

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export interface PdfPageSource {
  /** DOM id of the element to capture. */
  elementId: string;
}

/**
 * Class toggled on <html> while capturing. The CSS rules keyed on it disable
 * the preview's transform scaling so the report renders at its full, unscaled
 * width — capturing a CSS-scaled element is what causes html2canvas to overlap
 * text and drop spaces.
 */
const PDF_CAPTURE_CLASS = "report-pdf-capture";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MARGIN_MM = 10;

async function captureElement(elementId: string): Promise<HTMLCanvasElement> {
  const el = document.getElementById(elementId);
  if (!el) {
    throw new Error(`PDF capture failed: element #${elementId} not found.`);
  }
  return html2canvas(el, {
    scale: 2, // sharper text in the exported PDF
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
    // Belt-and-suspenders: guarantee the unscaled-capture CSS is active inside
    // html2canvas's cloned document, independent of the live DOM's timing.
    onclone: (clonedDoc) => {
      clonedDoc.documentElement.classList.add(PDF_CAPTURE_CLASS);
    },
  });
}

function addCanvasAsPage(
  doc: jsPDF,
  canvas: HTMLCanvasElement,
  isFirstPage: boolean
): void {
  if (!isFirstPage) doc.addPage();

  const usableWidth = A4_WIDTH_MM - MARGIN_MM * 2;
  const usableHeight = A4_HEIGHT_MM - MARGIN_MM * 2;

  // Scale the canvas to fit the usable page area, preserving aspect ratio.
  const ratio = Math.min(
    usableWidth / canvas.width,
    usableHeight / canvas.height
  );
  const renderWidth = canvas.width * ratio;
  const renderHeight = canvas.height * ratio;

  // Center horizontally; pin to the top margin vertically.
  const offsetX = (A4_WIDTH_MM - renderWidth) / 2;

  doc.addImage(
    canvas.toDataURL("image/png"),
    "PNG",
    offsetX,
    MARGIN_MM,
    renderWidth,
    renderHeight
  );
}

/**
 * Generate a multi-page PDF from the given report containers and trigger a
 * download. Page order follows the array order (SACS first, then TCC).
 */
export async function generateReportPdf(
  pages: PdfPageSource[],
  fileName: string
): Promise<void> {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  for (let i = 0; i < pages.length; i++) {
    const canvas = await captureElement(pages[i].elementId);
    addCanvasAsPage(doc, canvas, i === 0);
  }

  doc.save(fileName);
}
