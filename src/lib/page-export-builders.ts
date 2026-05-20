import type { PdfExportPayload, PdfExportSection, PdfImageCapture } from "@/lib/pdf-export";

export function buildExportPayload(
  pageTitle: string,
  sections: PdfExportSection[],
  subtitle?: string,
  imageCaptures?: PdfImageCapture[],
): PdfExportPayload {
  return { pageTitle, subtitle, sections, imageCaptures };
}
