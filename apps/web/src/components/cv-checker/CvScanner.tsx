import { useState } from "react";
import { analyzeCv } from "@/lib/analyzer";
import { prefersReducedMotion } from "@/lib/motion";
import { CvReadError, readCvFile, readPastedCv } from "@/lib/read-cv";
import type { Scan } from "@/lib/scan-session";
import type { Messages } from "@/messages";
import { CvForm, type CvSubmission, type ScanErrorCode } from "./CvForm";

type ScanState = { status: "idle" } | { status: "scanning" } | { status: "error"; code: ScanErrorCode };

/** Long enough to see that something happened; most files are read faster than this. */
const MIN_SCAN_MS = 700;

function minimumScanTime(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : MIN_SCAN_MS));
}

async function scanCv({ cv, jobAd }: CvSubmission): Promise<Scan> {
  const [document] = await Promise.all([
    typeof cv === "string" ? readPastedCv(cv) : readCvFile(cv),
    minimumScanTime(),
  ]);
  return { result: analyzeCv(document, jobAd), jobAd };
}

type CvScannerProps = {
  messages: Messages["form"];
  jobAdRequired?: boolean;
  /** Gets null as soon as the last scan no longer belongs to the form: another CV, a new scan or an error. */
  onScan: (scan: Scan | null) => void;
};

/** The form for the CV and the job ad, which reads and checks them in the browser. */
export function CvScanner({ messages, jobAdRequired, onScan }: CvScannerProps) {
  const [state, setState] = useState<ScanState>({ status: "idle" });

  function change(next: ScanState) {
    setState(next);
    onScan(null);
  }

  async function handleSubmit(submission: CvSubmission) {
    change({ status: "scanning" });
    try {
      const scan = await scanCv(submission);
      setState({ status: "idle" });
      onScan(scan);
    } catch (error) {
      const isKnown = error instanceof CvReadError;
      if (!isKnown) console.error(error);
      setState({ status: "error", code: isKnown ? error.code : "unexpected" });
    }
  }

  return (
    <CvForm
      messages={messages}
      jobAdRequired={jobAdRequired}
      isScanning={state.status === "scanning"}
      error={state.status === "error" ? state.code : null}
      // The old result belongs to another CV
      onCvChange={() => change({ status: "idle" })}
      onError={(code) => change({ status: "error", code })}
      onSubmit={handleSubmit}
    />
  );
}
