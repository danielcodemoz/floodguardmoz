export type PdfTable = {
  columns: string[];
  rows: string[][];
};

export type PdfExportSection = {
  heading: string;
  /** Single emoji or short string shown next to the heading. */
  icon?: string;
  /** Bullet list rendering. */
  lines?: string[];
  /** Structured table rendering. */
  table?: PdfTable;
};

export type PdfImageCapture = {
  /** CSS selector for the DOM element to screenshot. */
  selector: string;
  caption?: string;
  /** Optional capped width for the embedded image (pt). Defaults to full content width. */
  maxWidth?: number;
};

import { DEFAULT_BRAND, formatBrandTitle } from "@/lib/brand-display";

export type PdfExportPayload = {
  appName?: string;
  pageTitle: string;
  subtitle?: string;
  sections: PdfExportSection[];
  /** Visual screenshots embedded near the top of the PDF (e.g. live map view). */
  imageCaptures?: PdfImageCapture[];
};

const BRAND: [number, number, number] = [2, 132, 199]; // sky-600
const HEADER_FILL: [number, number, number] = [241, 245, 249]; // slate-100
const ROW_ALT: [number, number, number] = [248, 250, 252]; // slate-50
const BORDER: [number, number, number] = [203, 213, 225]; // slate-300
const TEXT: [number, number, number] = [15, 23, 42]; // slate-900
const MUTED: [number, number, number] = [100, 116, 139]; // slate-500

type CapturedImage = {
  dataUrl: string;
  widthPx: number;
  heightPx: number;
  caption?: string;
};

async function captureImages(captures: PdfImageCapture[]): Promise<CapturedImage[]> {
  if (typeof window === "undefined" || !captures.length) return [];
  try {
    const mod = await import("html2canvas-pro");
    const html2canvas = (mod.default ?? mod) as (
      el: HTMLElement,
      opts?: Record<string, unknown>,
    ) => Promise<HTMLCanvasElement>;
    const out: CapturedImage[] = [];
    for (const cap of captures) {
      const el = document.querySelector(cap.selector) as HTMLElement | null;
      if (!el) continue;
      try {
        const canvas = await html2canvas(el, {
          useCORS: true,
          allowTaint: false,
          backgroundColor: "#ffffff",
          logging: false,
          scale: Math.min(2, window.devicePixelRatio || 1),
        });
        out.push({
          dataUrl: canvas.toDataURL("image/png"),
          widthPx: canvas.width,
          heightPx: canvas.height,
          caption: cap.caption,
        });
      } catch (err) {
        console.warn("html2canvas capture failed", cap.selector, err);
      }
    }
    return out;
  } catch (err) {
    console.warn("html2canvas-pro unavailable", err);
    return [];
  }
}

function safeFilename(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "floodguard-export"
  );
}

/**
 * jsPDF's default Helvetica only ships WinAnsi (Latin-1 + a few cp1252 extras).
 * Anything outside that range (★ ⚙ ◆ ≡ ■ …) prints as gibberish.
 * This function replaces common offenders with ASCII equivalents and drops the rest.
 */
const UNICODE_FALLBACKS: Record<string, string> = {
  "★": "*",
  "☆": "*",
  "■": "-",
  "□": "-",
  "◆": "+",
  "◇": "+",
  "●": "*",
  "○": "o",
  "≡": "=",
  "⚙": "T",
  "▶": ">",
  "►": ">",
  "→": "->",
  "←": "<-",
  "—": "-",
  "–": "-",
  "“": '"',
  "”": '"',
  "‘": "'",
  "’": "'",
};

function sanitizeForPdf(text: string): string {
  if (!text) return "";
  let out = "";
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code <= 0xff) {
      out += ch;
      continue;
    }
    if (UNICODE_FALLBACKS[ch]) {
      out += UNICODE_FALLBACKS[ch];
      continue;
    }
    // Drop other non-Latin-1 chars to avoid rendering garbage.
  }
  return out;
}

export async function downloadPagePdf(payload: PdfExportPayload): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - margin * 2;
  let y = margin;

  const appName = payload.appName ?? formatBrandTitle(DEFAULT_BRAND);
  const generated = new Date().toLocaleString();

  function ensureSpace(needed: number) {
    if (y + needed > pageH - margin) {
      doc.addPage();
      drawPageHeader();
      y = margin + 36;
    }
  }

  function setFill(rgb: [number, number, number]) {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  }
  function setText(rgb: [number, number, number]) {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }
  function setDraw(rgb: [number, number, number]) {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  }

  function drawPageHeader() {
    setFill(BRAND);
    doc.rect(0, 0, pageW, 24, "F");
    setText([255, 255, 255]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(appName, margin, 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(generated, pageW - margin, 16, { align: "right" });
    setText(TEXT);
  }

  function writeWrapped(
    text: string,
    size: number,
    bold: boolean,
    color: [number, number, number],
    indent = 0,
  ) {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    setText(color);
    const safe = sanitizeForPdf(text);
    const lines = doc.splitTextToSize(safe, contentW - indent) as string[];
    for (const line of lines) {
      ensureSpace(size * 1.35);
      doc.text(line, margin + indent, y + size);
      y += size * 1.35;
    }
  }

  function drawSectionHeading(section: PdfExportSection, isFirst: boolean) {
    if (!isFirst) y += 8;
    ensureSpace(36);
    setFill(BRAND);
    doc.rect(margin, y + 2, 3, 16, "F");
    setText(TEXT);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    const safeIcon = section.icon ? sanitizeForPdf(section.icon) : "";
    const safeHeading = sanitizeForPdf(section.heading);
    const headingText = safeIcon ? `${safeIcon}  ${safeHeading}` : safeHeading;
    doc.text(headingText, margin + 12, y + 14);
    y += 24;
  }

  function drawTable(table: PdfTable) {
    const { columns, rows } = table;
    if (!columns.length) return;
    const colCount = columns.length;
    const cellPadX = 6;
    const cellPadY = 6;
    const headerH = 22;

    // Equal column widths (could be smarter, but predictable is fine here)
    const colW = contentW / colCount;
    const rowFontSize = 9;
    const headerFontSize = 9;
    const lineH = rowFontSize * 1.3;

    // Header row
    ensureSpace(headerH + 4);
    setFill(HEADER_FILL);
    setDraw(BORDER);
    doc.rect(margin, y, contentW, headerH, "FD");
    setText(TEXT);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(headerFontSize);
    columns.forEach((col, i) => {
      const x = margin + colW * i + cellPadX;
      doc.text(sanitizeForPdf(col), x, y + headerH - cellPadY);
    });
    y += headerH;

    // Rows
    doc.setFont("helvetica", "normal");
    doc.setFontSize(rowFontSize);
    rows.forEach((row, rIdx) => {
      // measure tallest cell so the row height fits all wrapped content
      const wrappedCells = row.map((cell) =>
        doc.splitTextToSize(sanitizeForPdf(cell ?? ""), colW - cellPadX * 2) as string[],
      );
      const cellLines = wrappedCells.reduce((m, w) => Math.max(m, w.length), 1);
      const rowH = cellPadY * 2 + lineH * cellLines;
      ensureSpace(rowH);

      if (rIdx % 2 === 1) {
        setFill(ROW_ALT);
        doc.rect(margin, y, contentW, rowH, "F");
      }
      setDraw(BORDER);
      doc.rect(margin, y, contentW, rowH, "S");

      setText(TEXT);
      wrappedCells.forEach((lines, cIdx) => {
        const x = margin + colW * cIdx + cellPadX;
        lines.forEach((line, lIdx) => {
          doc.text(line, x, y + cellPadY + rowFontSize + lIdx * lineH);
        });
      });
      y += rowH;
    });
    y += 8;
  }

  function embedImage(
    img: { dataUrl: string; widthPx: number; heightPx: number; caption?: string },
    maxW: number,
  ) {
    const ratio = img.widthPx > 0 ? img.heightPx / img.widthPx : 0.6;
    const drawW = Math.min(maxW, img.widthPx * 0.75);
    const drawH = drawW * ratio;
    ensureSpace(drawH + (img.caption ? 18 : 0) + 12);
    try {
      doc.addImage(img.dataUrl, "PNG", margin, y, drawW, drawH, undefined, "FAST");
    } catch (err) {
      console.warn("pdf addImage failed", err);
    }
    y += drawH + 4;
    if (img.caption) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      setText(MUTED);
      doc.text(sanitizeForPdf(img.caption), margin, y + 10);
      y += 16;
    }
    y += 8;
  }

  function drawList(lines: string[]) {
    if (!lines.length) {
      writeWrapped("—", 10, false, MUTED, 14);
      return;
    }
    for (const line of lines) {
      ensureSpace(16);
      const startY = y;
      writeWrapped(line, 10, false, TEXT, 16);
      // bullet dot vertically centered on the first line of this item
      setFill(BRAND);
      doc.circle(margin + 8, startY + 6, 1.5, "F");
      y += 4; // gap between items
    }
  }

  // ----- Render -----
  drawPageHeader();
  y = margin + 36;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  setText(TEXT);
  doc.text(sanitizeForPdf(payload.pageTitle), margin, y);
  y += 22;

  if (payload.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    setText(MUTED);
    const subs = doc.splitTextToSize(sanitizeForPdf(payload.subtitle), contentW) as string[];
    subs.forEach((line) => {
      doc.text(line, margin, y);
      y += 14;
    });
  }
  y += 6;

  // Section divider
  setDraw(BORDER);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  y += 20;

  if (payload.imageCaptures?.length) {
    const captured = await captureImages(payload.imageCaptures);
    for (const img of captured) {
      embedImage(img, contentW);
    }
  }

  payload.sections.forEach((section, idx) => {
    drawSectionHeading(section, idx === 0);
    if (section.table) {
      drawTable(section.table);
    } else {
      drawList(section.lines ?? []);
    }
  });

  // Footer with page numbers
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    setText(MUTED);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Page ${i} / ${total}`, pageW - margin, pageH - 16, { align: "right" });
    doc.text(appName, margin, pageH - 16);
  }

  doc.save(`${safeFilename(payload.pageTitle)}.pdf`);
}
