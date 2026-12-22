import type { CvDocument } from "@/lib/analyzer";

/** "readerUnavailable" means the PDF or DOCX reader failed to download, not that the file is bad. */
export type CvReadErrorCode = "unsupportedType" | "readerUnavailable" | "unreadable";

/** The UI turns the code into a message in the user's language. */
export class CvReadError extends Error {
  constructor(
    readonly code: CvReadErrorCode,
    options?: ErrorOptions,
  ) {
    super(`Could not read the CV: ${code}`, options);
    this.name = "CvReadError";
  }
}

type FileContent = Omit<CvDocument, "file">;
type Reader = (data: ArrayBuffer) => FileContent | Promise<FileContent>;

// The PDF and DOCX readers are large, so each one loads only when it is needed.
const READER_LOADERS: Record<string, () => Promise<Reader>> = {
  pdf: async () => (await import("./pdf")).loadPdfReader(),
  docx: async () => (await import("./docx")).readDocx,
  txt: async () => (data) => ({ text: new TextDecoder().decode(data) }),
};

/** Runs a step and reports any failure under the given code. */
async function withErrorCode<T>(code: CvReadErrorCode, step: () => T | Promise<T>): Promise<T> {
  try {
    return await step();
  } catch (cause) {
    throw new CvReadError(code, { cause });
  }
}

const extensionOf = (fileName: string) => fileName.split(".").pop()?.toLowerCase() ?? "";

/** For the "accept" attribute of a file input. */
export const ACCEPTED_FILES = Object.keys(READER_LOADERS)
  .map((extension) => `.${extension}`)
  .join(",");

export const isSupportedCvFile = (fileName: string) => Object.hasOwn(READER_LOADERS, extensionOf(fileName));

/** Starts downloading the reader early. A failure is ignored here because readCvFile reports it. */
export function preloadCvReader(fileName: string) {
  if (isSupportedCvFile(fileName)) READER_LOADERS[extensionOf(fileName)]().catch(() => {});
}

/** Reads a CV in the browser. The file is never uploaded. */
export async function readCvFile(file: File): Promise<CvDocument> {
  const extension = extensionOf(file.name);
  if (!isSupportedCvFile(file.name)) throw new CvReadError("unsupportedType");

  const read = await withErrorCode("readerUnavailable", READER_LOADERS[extension]);
  const content = await withErrorCode("unreadable", async () => read(await file.arrayBuffer()));
  return { ...content, file: { name: file.name, size: file.size, extension } };
}

export const readPastedCv = (text: string): CvDocument => ({ text, file: null });
