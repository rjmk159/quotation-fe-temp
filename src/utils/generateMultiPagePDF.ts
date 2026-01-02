// utils/generateMultiPagePDF.ts

// A4 MULTI-PAGE PDF GENERATOR WITH:
// - Company header on every page (from #pdf-company-header)
// - Content from #pdf-content
// - Table header repeat (best-effort) from first <thead>
// - Diagonal watermark: "VABA PREFAB SYSTEMS"
// - Footer: "Page X of Y"
// - REM-based fonts preserved via html2canvas

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const SCALE = 2;

interface GeneratePDFOptions {
  headerId?: string; // Element containing company header (LetterHead)
  contentId?: string; // Element containing main content
  tableSelector?: string; // Selector for tables (default "table")
  filename?: string; // PDF file name
  watermarkText?: string; // Watermark text
}

export async function generateMultiPagePDF({
  headerId = "pdf-company-header",
  contentId = "pdf-content",
  tableSelector = "table",
  filename = "Quotation.pdf",
//   watermarkText = "VABA PREFAB SYSTEMS",
}: GeneratePDFOptions = {}) {
  const headerEl = document.getElementById(headerId);
  const contentEl = document.getElementById(contentId);

  if (!headerEl || !contentEl) {
    console.error(
      "generateMultiPagePDF: Missing header or content element. " +
        `headerId=${headerId}, contentId=${contentId}`
    );
    return;
  }

  // -----------------------------
  // 1. Capture header as canvas
  // -----------------------------
  const headerCanvas = await html2canvas(headerEl, {
    scale: SCALE,
    backgroundColor: null,
    useCORS: true,
  });

  const headerImg = headerCanvas.toDataURL("image/png");
  const headerHeightMM =
    (headerCanvas.height * A4_WIDTH_MM) / headerCanvas.width;

  // -----------------------------
  // 2. Capture content as big canvas
  // -----------------------------
  const contentCanvas = await html2canvas(contentEl, {
    scale: SCALE,
    backgroundColor: "#ffffff",
    useCORS: true,
  });

  const contentWidthPx = contentCanvas.width;
  const contentHeightPx = contentCanvas.height;
  const contentImg = contentCanvas.toDataURL("image/png");

  // Convert pixel height to mm with width mapped to A4 width
  const pxToMm = A4_WIDTH_MM / contentWidthPx;
  const contentHeightMM = contentHeightPx * pxToMm;

  // -----------------------------
  // 3. Prepare PDF
  // -----------------------------
  const pdf = new jsPDF("p", "mm", "a4");

  const marginTopMM = 5;
  const footerHeightMM = 10;
  const usableHeightMM =
    A4_HEIGHT_MM - headerHeightMM - marginTopMM - footerHeightMM;

  // How many pages needed?
  const totalPages = Math.max(1, Math.ceil(contentHeightMM / usableHeightMM));

  // Height of content per page in pixels
  const pageContentHeightPx = usableHeightMM / pxToMm;

  // -----------------------------
  // 4. Capture first table header (best-effort)
  // -----------------------------
  let tableHeaderImg: string | null = null;
  let tableHeaderHeightMM = 0;

  const table = contentEl.querySelector(tableSelector);
  if (table) {
    const thead = table.querySelector("thead") as HTMLElement | null;
    if (thead) {
      const theadCanvas = await html2canvas(thead, {
        scale: SCALE,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      tableHeaderImg = theadCanvas.toDataURL("image/png");
      tableHeaderHeightMM =
        (theadCanvas.height * A4_WIDTH_MM) / theadCanvas.width;
    }
  }

  // -----------------------------
  // 5. Loop pages, slice content
  // -----------------------------
  for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
    if (pageIndex > 0) {
      pdf.addPage();
    }

    // HEADER (company letterhead) on every page
    // pdf.addImage(headerImg, "PNG", 0, 0, A4_WIDTH_MM, headerHeightMM);

    // WATERMARK
    // addWatermark(pdf, watermarkText);

    // Slice a region of content canvas for this page
    const startPx = pageIndex * pageContentHeightPx;
    const sliceHeightPx = Math.min(
      pageContentHeightPx,
      contentHeightPx - startPx
    );

    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = contentWidthPx;
    pageCanvas.height = sliceHeightPx;

    const ctx = pageCanvas.getContext("2d");
    if (!ctx) continue;

    ctx.drawImage(
      contentCanvas,
      0,
      startPx,
      contentWidthPx,
      sliceHeightPx,
      0,
      0,
      contentWidthPx,
      sliceHeightPx
    );

    const pageImg = pageCanvas.toDataURL("image/png");
    const pageHeightMM = sliceHeightPx * pxToMm;

    const contentYMM = headerHeightMM + marginTopMM;
    pdf.addImage(pageImg, "PNG", 0, contentYMM, A4_WIDTH_MM, pageHeightMM);

    // TABLE HEADER (best effort): overlay at top of content for each page
    if (tableHeaderImg) {
      pdf.addImage(
        tableHeaderImg,
        "PNG",
        0,
        contentYMM,
        A4_WIDTH_MM,
        tableHeaderHeightMM
      );
    }

    // FOOTER (Page X of Y)
    addFooter(pdf, pageIndex + 1, totalPages);
  }

  pdf.save(filename);
}

// -----------------------------
// Helper: Watermark
// -----------------------------
function addWatermark(pdf: jsPDF, text: string) {
  pdf.saveGraphicsState();
  pdf.setTextColor(220, 220, 220);
  pdf.setFontSize(42);
  pdf.setFont("helvetica", "bold");

  const x = A4_WIDTH_MM / 2;
  const y = A4_HEIGHT_MM / 2;

  (pdf as any).text(text, x, y, {
    align: "center",
    angle: 45,
  });

  pdf.restoreGraphicsState();
}

// -----------------------------
// Helper: Footer ("Page X of Y")
// -----------------------------
function addFooter(pdf: jsPDF, pageNumber: number, totalPages: number) {
  const footerText = `Page ${pageNumber} of ${totalPages}`;
  pdf.setFontSize(10);
  pdf.setTextColor(100);

  const textWidth =
    (pdf.getStringUnitWidth(footerText) * pdf.getFontSize()) /
    pdf.internal.scaleFactor;

  const x = (A4_WIDTH_MM - textWidth) / 2;
  const y = A4_HEIGHT_MM - 5;

  pdf.text(footerText, x, y);
}
