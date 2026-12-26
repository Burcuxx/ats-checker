"use client";

import { useState } from "react";
import { Report } from "@/components/report/Report";
import { trackScan } from "@/lib/analytics/google-analytics";
import { analyzeCv, type AnalysisResult } from "@/lib/analyzer";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import { CvReadError, readCvFile, readPastedCv } from "@/lib/read-cv";
import type { Messages } from "@/messages";
import { reportMessages } from "@/messages/report";
import { CvForm, type CvSubmission, type ScanErrorCode } from "./CvForm";

/** One value, so an error and a result can never be shown at the same time. */
type ScanState =
  | { status: "idle" }
  | { status: "scanning" }
  | { status: "error"; code: ScanErrorCode }
  | { status: "done"; result: AnalysisResult };

/** Long enough to see that something happened; most files are read faster than this. */
const MIN_SCAN_MS = 700;

function minimumScanTime(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : MIN_SCAN_MS));
}

async function scanCv({ cv, jobAd }: CvSubmission): Promise<ScanState> {
  try {
    const [document] = await Promise.all([
      typeof cv === "string" ? readPastedCv(cv) : readCvFile(cv),
      minimumScanTime(),
    ]);
    return { status: "done", result: analyzeCv(document, jobAd) };
  } catch (error) {
    if (error instanceof CvReadError) return { status: "error", code: error.code };
    console.error(error);
    return { status: "error", code: "unexpected" };
  }
}

export function CvChecker({ formMessages }: { formMessages: Messages["form"] }) {
  const [state, setState] = useState<ScanState>({ status: "idle" });

  async function handleSubmit(submission: CvSubmission) {
    setState({ status: "scanning" });
    const next = await scanCv(submission);
    setState(next);
    if (next.status === "done") trackScan(next.result);
  }

  return (
    <>
      <div className={cn(state.status === "done" && "print:hidden")}>
        <CvForm
          messages={formMessages}
          isScanning={state.status === "scanning"}
          error={state.status === "error" ? state.code : null}
          // The old result belongs to another CV
          onCvChange={() => setState({ status: "idle" })}
          onError={(code) => setState({ status: "error", code })}
          onSubmit={handleSubmit}
        />
      </div>
      {state.status === "done" && <Report result={state.result} messages={reportMessages} />}
    </>
  );
}
