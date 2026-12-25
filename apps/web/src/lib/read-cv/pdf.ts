import { getDocument, GlobalWorkerOptions, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";
import { layoutPage } from "./page-layout";

const WORKER_URL = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();

const IMAGE_OPERATIONS = new Set<number>([OPS.paintImageXObject, OPS.paintInlineImageXObject]);

async function readPdf(data: ArrayBuffer) {
  const loadingTask = getDocument({ data });
  try {
    const pdf = await loadingTask.promise;
    let text = "";
    let imageCount = 0;
    let lineCount = 0;
    let wideGapLineCount = 0;
    let twoColumns = false;

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const [content, operations] = await Promise.all([page.getTextContent(), page.getOperatorList()]);
      const items = content.items.filter((item) => "str" in item);
      const layout = layoutPage(items, page.getViewport({ scale: 1 }).width);

      text += `${layout.text}\n\n`;
      lineCount += layout.lineCount;
      wideGapLineCount += layout.wideGapLineCount;
      twoColumns ||= layout.twoColumns;
      imageCount += operations.fnArray.filter((operation) => IMAGE_OPERATIONS.has(operation)).length;
    }

    return {
      text,
      pageCount: pdf.numPages,
      imageCount,
      layout: { twoColumns, wideGapRatio: lineCount ? wideGapLineCount / lineCount : 0 },
    };
  } finally {
    await loadingTask.destroy();
  }
}

/**
 * Downloads the worker before PDF.js asks for it. PDF.js remembers a failed worker download, so after
 * one connection problem every PDF would fail until the page is reloaded.
 */
export async function loadPdfReader() {
  const response = await fetch(WORKER_URL);
  if (!response.ok) throw new Error(`PDF worker download failed: HTTP ${response.status}`);
  await response.arrayBuffer(); // the browser cache now holds the complete file
  GlobalWorkerOptions.workerSrc = WORKER_URL;
  return readPdf;
}
